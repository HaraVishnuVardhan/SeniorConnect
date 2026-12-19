import { z } from 'zod';
import Connection from '../models/Connection.js';
import Doubt from '../models/Doubt.js';
import Resource from '../models/Resource.js';
import User from '../models/User.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { publicUser } from '../utils/userView.js';

const profileSchema = z.object({
  email: z.string().email().optional().or(z.literal('')),
  profile: z.object({
    bio: z.string().max(360).optional(),
    skills: z.array(z.string().trim().min(1).max(32)).max(16).optional(),
    interests: z.array(z.string().trim().min(1).max(32)).max(16).optional(),
    avatarUrl: z.string().url().or(z.literal('')).optional(),
    linkedin: z.string().url().or(z.literal('')).optional(),
    github: z.string().url().or(z.literal('')).optional(),
    availableToHelp: z.boolean().optional(),
    directoryVisible: z.boolean().optional(),
  }).optional(),
  contactPreferences: z.object({ allowConnectionRequests: z.boolean().optional() }).optional(),
});

const getRelationship = (connection, currentUserId) => {
  if (!connection) return 'none';
  if (connection.status === 'accepted') return 'accepted';
  if (connection.status === 'blocked') return 'blocked';
  return connection.requester.toString() === currentUserId.toString() ? 'pending_sent' : 'pending_received';
};

export const updateMe = asyncHandler(async (req, res) => {
  const payload = profileSchema.parse(req.body);
  if (payload.email !== undefined) req.user.email = payload.email || undefined;
  if (payload.profile) Object.assign(req.user.profile, payload.profile);
  if (payload.contactPreferences) Object.assign(req.user.contactPreferences, payload.contactPreferences);
  await req.user.save();
  res.json({ user: publicUser(req.user, { self: true }) });
});

export const directory = asyncHandler(async (req, res) => {
  const department = String(req.query.department || 'Both');
  const search = String(req.query.search || '').trim().slice(0, 60);
  const query = {
    _id: { $ne: req.user._id },
    'profile.directoryVisible': { $ne: false },
    ...(department === 'EEE' || department === 'ELC' ? { department } : {}),
  };
  if (search) {
    const escaped = search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    query.$or = [{ name: new RegExp(escaped, 'i') }, { 'profile.skills': new RegExp(escaped, 'i') }, { 'profile.interests': new RegExp(escaped, 'i') }];
  }
  const users = await User.find(query).sort({ batchYear: 1, name: 1 }).limit(250);
  const relationships = await Connection.find({
    $or: [{ requester: req.user._id }, { recipient: req.user._id }],
  });
  const byPerson = new Map();
  for (const relationship of relationships) {
    const personId = relationship.requester.toString() === req.user._id.toString() ? relationship.recipient.toString() : relationship.requester.toString();
    byPerson.set(personId, relationship);
  }
  const groups = { seniors: [], peers: [], juniors: [] };
  users.forEach((user) => {
    const group = user.batchYear < req.user.batchYear ? 'seniors' : user.batchYear > req.user.batchYear ? 'juniors' : 'peers';
    const connection = byPerson.get(user._id.toString());
    if (connection?.status === 'blocked') return;
    groups[group].push({
      ...publicUser(user),
      relationship: getRelationship(connection, req.user._id),
      connectionId: connection?._id?.toString() || null,
    });
  });
  res.json({ currentBatchYear: req.user.batchYear, groups, totals: Object.fromEntries(Object.entries(groups).map(([key, value]) => [key, value.length])) });
});

export const userProfile = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.userId);
  if (!user || (user.profile.directoryVisible === false && user._id.toString() !== req.user._id.toString())) {
    return res.status(404).json({ message: 'Student not found.' });
  }
  const connection = await Connection.findOne({
    $or: [
      { requester: req.user._id, recipient: user._id },
      { requester: user._id, recipient: req.user._id },
    ],
  });
  if (connection?.status === 'blocked') return res.status(404).json({ message: 'Student not found.' });
  res.json({ user: publicUser(user, { self: user._id.toString() === req.user._id.toString() }), relationship: getRelationship(connection, req.user._id) });
});

export const dashboard = asyncHandler(async (req, res) => {
  const [pendingRequests, recentDoubts, recentResources, people] = await Promise.all([
    Connection.countDocuments({ recipient: req.user._id, status: 'pending' }),
    Doubt.find({}).populate('author', 'name department batchYear profile.avatarUrl').sort({ createdAt: -1 }).limit(4),
    Resource.find({ moderationStatus: 'approved' }).populate('uploader', 'name department batchYear').sort({ createdAt: -1 }).limit(4),
    User.find({ _id: { $ne: req.user._id }, batchYear: { $lt: req.user.batchYear }, 'profile.directoryVisible': { $ne: false }, 'profile.availableToHelp': { $ne: false } }).sort({ batchYear: -1 }).limit(4),
  ]);
  const candidateIds = people.map((person) => person._id);
  const blocks = candidateIds.length
    ? await Connection.find({
      status: 'blocked',
      $or: [
        { requester: req.user._id, recipient: { $in: candidateIds } },
        { recipient: req.user._id, requester: { $in: candidateIds } },
      ],
    })
    : [];
  const blockedIds = new Set(blocks.map((connection) => (
    connection.requester.toString() === req.user._id.toString()
      ? connection.recipient.toString()
      : connection.requester.toString()
  )));
  res.json({
    pendingRequests,
    recentDoubts,
    recentResources,
    peopleWhoCanHelp: people.filter((person) => !blockedIds.has(person._id.toString())).map(publicUser),
  });
});
