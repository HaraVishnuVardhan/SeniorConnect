import { z } from 'zod';
import Resource from '../models/Resource.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const resourceSchema = z.object({
  title: z.string().trim().min(3).max(160),
  description: z.string().trim().max(1200).optional(),
  type: z.enum(['PYQ', 'Notes', 'Textbook', 'Lab', 'Project', 'Other']),
  subject: z.string().trim().min(2).max(100),
  semester: z.coerce.number().int().min(1).max(8).optional(),
  branchScope: z.enum(['EEE', 'ELC', 'Both']).optional(),
  batchYear: z.coerce.number().int().min(2020).max(2100).optional(),
  tags: z.array(z.string().trim().min(1).max(32)).max(8).optional(),
  externalUrl: z.string().url().optional().or(z.literal('')),
});

export const listResources = asyncHandler(async (req, res) => {
  const filter = { moderationStatus: 'approved' };
  if (req.query.type) filter.type = req.query.type;
  if (req.query.subject) filter.subject = new RegExp(String(req.query.subject).slice(0, 60), 'i');
  if (req.query.semester) filter.semester = Number(req.query.semester);
  if (req.query.branchScope === 'EEE' || req.query.branchScope === 'ELC') filter.branchScope = { $in: [req.query.branchScope, 'Both'] };
  const rows = await Resource.find(filter).populate('uploader', 'name department batchYear profile.avatarUrl').sort({ createdAt: -1 }).limit(100);
  res.json({ resources: rows.map((resource) => ({ ...resource.toObject(), saveCount: resource.saves.length, hasSaved: resource.saves.some((id) => id.toString() === req.user._id.toString()) })) });
});

export const createResource = asyncHandler(async (req, res) => {
  const raw = { ...req.body };
  if (typeof raw.tags === 'string') raw.tags = raw.tags.split(',').map((tag) => tag.trim()).filter(Boolean);
  const payload = resourceSchema.parse(raw);
  if (!req.file && !payload.externalUrl) return res.status(400).json({ message: 'Attach a permitted file or provide an external URL.' });
  const resource = await Resource.create({
    ...payload,
    uploader: req.user._id,
    moderationStatus: 'pending',
    externalUrl: payload.externalUrl || '',
    file: req.file ? { url: `/uploads/${req.file.filename}`, filename: req.file.originalname, mimeType: req.file.mimetype, size: req.file.size } : undefined,
  });
  await resource.populate('uploader', 'name department batchYear profile.avatarUrl');
  res.status(201).json({ resource });
});

export const saveResource = asyncHandler(async (req, res) => {
  const resource = await Resource.findOne({ _id: req.params.resourceId, moderationStatus: 'approved' });
  if (!resource) return res.status(404).json({ message: 'Resource not found.' });
  const saved = resource.saves.some((id) => id.toString() === req.user._id.toString());
  await Resource.updateOne({ _id: resource._id }, saved ? { $pull: { saves: req.user._id } } : { $addToSet: { saves: req.user._id } });
  res.json({ saved: !saved, saveCount: resource.saves.length + (saved ? -1 : 1) });
});
