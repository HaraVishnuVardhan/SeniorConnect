import Conversation from '../models/Conversation.js';
import Message from '../models/Message.js';
import User from '../models/User.js';
import { acceptedConnection } from '../utils/connectionAccess.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { publicUser } from '../utils/userView.js';

const participantKey = (first, second) => [first.toString(), second.toString()].sort().join(':');

const accessibleConversation = async (userId, otherUserId) => {
  const connection = await acceptedConnection(userId, otherUserId);
  if (!connection) return null;
  const key = participantKey(userId, otherUserId);
  return Conversation.findOneAndUpdate(
    { participantKey: key },
    { $setOnInsert: { participantKey: key, participants: [userId, otherUserId] } },
    { upsert: true, new: true },
  );
};

export const conversations = asyncHandler(async (req, res) => {
  const rows = await Conversation.find({ participants: req.user._id }).sort({ lastMessageAt: -1 }).limit(100);
  const otherIds = rows.map((row) => row.participants.find((id) => id.toString() !== req.user._id.toString())).filter(Boolean);
  const people = await User.find({ _id: { $in: otherIds } });
  const peopleById = new Map(people.map((person) => [person._id.toString(), person]));
  res.json({
    conversations: rows.map((row) => {
      const otherId = row.participants.find((id) => id.toString() !== req.user._id.toString());
      return { id: row._id, person: publicUser(peopleById.get(otherId?.toString())), lastMessageText: row.lastMessageText, lastMessageAt: row.lastMessageAt };
    }),
  });
});

export const thread = asyncHandler(async (req, res) => {
  const other = await User.findById(req.params.userId);
  if (!other) return res.status(404).json({ message: 'Student not found.' });
  const conversation = await accessibleConversation(req.user._id, other._id);
  if (!conversation) return res.status(403).json({ message: 'Accept a connection request before starting a personal chat.' });
  const messages = await Message.find({ conversation: conversation._id }).populate('sender', 'name department batchYear profile.avatarUrl').sort({ createdAt: 1 }).limit(200);
  await Message.updateMany({ conversation: conversation._id, sender: { $ne: req.user._id }, readBy: { $ne: req.user._id } }, { $addToSet: { readBy: req.user._id } });
  res.json({ conversation: { id: conversation._id, person: publicUser(other) }, messages });
});

export const sendMessage = asyncHandler(async (req, res) => {
  const body = String(req.body.body || '').trim();
  if (!body || body.length > 4000) return res.status(400).json({ message: 'Messages must be between 1 and 4,000 characters.' });
  const other = await User.findById(req.params.userId);
  if (!other) return res.status(404).json({ message: 'Student not found.' });
  const conversation = await accessibleConversation(req.user._id, other._id);
  if (!conversation) return res.status(403).json({ message: 'Accept a connection request before sending a personal message.' });
  const message = await Message.create({ conversation: conversation._id, sender: req.user._id, body, readBy: [req.user._id] });
  conversation.lastMessageText = body.slice(0, 140);
  conversation.lastMessageAt = message.createdAt;
  await conversation.save();
  const response = await message.populate('sender', 'name department batchYear profile.avatarUrl');
  req.app.get('io')?.to(`user:${other._id}`).emit('message:new', { conversationId: conversation._id, message: response });
  res.status(201).json({ message: response });
});
