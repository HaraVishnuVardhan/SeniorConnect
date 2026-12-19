import bcrypt from 'bcryptjs';
import { z } from 'zod';
import RosterEntry from '../models/RosterEntry.js';
import User from '../models/User.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { normalizeRollNumber } from '../utils/rollNumber.js';
import { signToken } from '../utils/token.js';
import { publicUser } from '../utils/userView.js';

const credentialsSchema = z.object({
  rollNumber: z.string().min(8).max(40),
  password: z.string().min(8).max(128),
});

const registrationSchema = credentialsSchema.extend({
  email: z.string().email().optional().or(z.literal('')),
  bio: z.string().max(360).optional(),
});

const authResponse = (res, user) =>
  res.status(200).json({ token: signToken(user), user: publicUser(user, { self: true }) });

export const register = asyncHandler(async (req, res) => {
  const payload = registrationSchema.parse(req.body);
  const rollNumber = normalizeRollNumber(payload.rollNumber);
  const roster = await RosterEntry.findOne({ rollNumber }).select('+passwordHash');

  if (!roster || !roster.active) {
    return res.status(403).json({ message: 'This college ID is not on the active official roster.' });
  }
  if (roster.claimedBy) return res.status(409).json({ message: 'This college ID is already registered.' });
  if (!(await bcrypt.compare(payload.password, roster.passwordHash))) {
    return res.status(401).json({ message: 'College ID or password is incorrect.' });
  }

  const user = await User.create({
    roster: roster._id,
    rollNumber: roster.rollNumber,
    name: roster.fullName,
    department: roster.department,
    batchYear: roster.batchYear,
    email: payload.email || undefined,
    profile: { bio: payload.bio || '' },
  });

  const claim = await RosterEntry.updateOne(
    { _id: roster._id, claimedBy: null },
    { $set: { claimedBy: user._id } },
  );
  if (!claim.modifiedCount) {
    await User.deleteOne({ _id: user._id });
    return res.status(409).json({ message: 'This college ID was registered in another session. Please sign in.' });
  }

  return res.status(201).json({ token: signToken(user), user: publicUser(user, { self: true }) });
});

export const login = asyncHandler(async (req, res) => {
  const payload = credentialsSchema.parse(req.body);
  const rollNumber = normalizeRollNumber(payload.rollNumber);
  const roster = await RosterEntry.findOne({ rollNumber }).select('+passwordHash');
  if (!roster || !roster.active || !roster.claimedBy) {
    return res.status(401).json({ message: 'College ID or password is incorrect. Register first if this is your first visit.' });
  }
  if (!(await bcrypt.compare(payload.password, roster.passwordHash))) {
    return res.status(401).json({ message: 'College ID or password is incorrect.' });
  }
  const user = await User.findById(roster.claimedBy);
  if (!user) return res.status(401).json({ message: 'This account is unavailable. Please contact an administrator.' });
  return authResponse(res, user);
});

export const me = asyncHandler(async (req, res) => res.json({ user: publicUser(req.user, { self: true }) }));
