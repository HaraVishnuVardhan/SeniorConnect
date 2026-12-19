import bcrypt from 'bcryptjs';
import { z } from 'zod';
import Resource from '../models/Resource.js';
import RosterEntry from '../models/RosterEntry.js';
import User from '../models/User.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { parseRollNumber } from '../utils/rollNumber.js';

const rosterRowSchema = z.object({
  rollNumber: z.string().min(8).max(40),
  fullName: z.string().min(2).max(80),
  initialPassword: z.string().min(8).max(128),
  active: z.boolean().optional(),
});

export const importRoster = asyncHandler(async (req, res) => {
  const rows = z.array(rosterRowSchema).min(1).max(1000).parse(req.body.rows);
  const operations = await Promise.all(
    rows.map(async (row) => {
      const parsed = parseRollNumber(row.rollNumber);
      if (!parsed) throw Object.assign(new Error(`Invalid college ID: ${row.rollNumber}`), { statusCode: 400 });
      return {
        updateOne: {
          filter: { rollNumber: parsed.rollNumber },
          update: {
            $set: {
              fullName: row.fullName.trim(),
              department: parsed.department,
              batchYear: parsed.batchYear,
              active: row.active ?? true,
            },
            $setOnInsert: { passwordHash: await bcrypt.hash(row.initialPassword, 12) },
          },
          upsert: true,
        },
      };
    }),
  );
  const result = await RosterEntry.bulkWrite(operations, { ordered: false });
  res.status(201).json({
    message: 'Roster imported. Passwords are never returned.',
    matched: result.matchedCount,
    added: result.upsertedCount,
    changed: result.modifiedCount,
  });
});

export const roster = asyncHandler(async (req, res) => {
  const search = String(req.query.search || '').slice(0, 60);
  const filter = search ? { $or: [{ rollNumber: new RegExp(search, 'i') }, { fullName: new RegExp(search, 'i') }] } : {};
  const rows = await RosterEntry.find(filter).select('-passwordHash').populate('claimedBy', 'name department batchYear').sort({ batchYear: -1, rollNumber: 1 }).limit(200);
  res.json({ rows });
});

export const makeAdmin = asyncHandler(async (req, res) => {
  const target = await User.findById(req.params.userId);
  if (!target) return res.status(404).json({ message: 'Student not found.' });
  target.role = 'admin';
  await target.save();
  res.json({ message: 'Administrator role granted.' });
});

const moderationSchema = z.object({ status: z.enum(['approved', 'pending', 'removed']) });

export const moderationQueue = asyncHandler(async (req, res) => {
  const status = ['approved', 'pending', 'removed'].includes(req.query.status) ? req.query.status : 'pending';
  const resources = await Resource.find({ moderationStatus: status })
    .populate('uploader', 'name department batchYear')
    .sort({ createdAt: 1 })
    .limit(200);
  res.json({ resources });
});

export const setResourceModeration = asyncHandler(async (req, res) => {
  const { status } = moderationSchema.parse(req.body);
  const resource = await Resource.findById(req.params.resourceId);
  if (!resource) return res.status(404).json({ message: 'Resource not found.' });
  resource.moderationStatus = status;
  await resource.save();
  res.json({ message: `Resource marked ${status}.`, resource });
});
