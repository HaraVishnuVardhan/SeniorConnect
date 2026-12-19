import Conversation from '../models/Conversation.js';
import Connection from '../models/Connection.js';
import User from '../models/User.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { publicUser } from '../utils/userView.js';

const participantKey = (first, second) => [first.toString(), second.toString()].sort().join(':');

const emitToUser = (req, userId, event, payload) => req.app.get('io')?.to(`user:${userId}`).emit(event, payload);

export const listConnections = asyncHandler(async (req, res) => {
  const connections = await Connection.find({
    $or: [{ requester: req.user._id }, { recipient: req.user._id }],
  })
    .populate('requester', 'name department batchYear profile')
    .populate('recipient', 'name department batchYear profile')
    .sort({ updatedAt: -1 });

  res.json({
    connections: connections.map((connection) => {
      const incoming = connection.recipient._id.toString() === req.user._id.toString();
      const person = incoming ? connection.requester : connection.recipient;
      return {
        id: connection._id,
        status: connection.status,
        direction: incoming ? 'incoming' : 'outgoing',
        person: publicUser(person),
        createdAt: connection.createdAt,
        updatedAt: connection.updatedAt,
      };
    }),
  });
});

export const requestConnection = asyncHandler(async (req, res) => {
  const recipient = await User.findById(req.params.userId);
  if (!recipient) return res.status(404).json({ message: 'Student not found.' });
  if (recipient._id.toString() === req.user._id.toString()) return res.status(400).json({ message: 'You cannot connect with yourself.' });
  if (recipient.contactPreferences.allowConnectionRequests === false) {
    return res.status(403).json({ message: 'This student is not accepting connection requests right now.' });
  }
  const key = participantKey(req.user._id, recipient._id);
  const existing = await Connection.findOne({ participantKey: key });
  if (existing) {
    const message = existing.status === 'accepted'
      ? 'You are already connected.'
      : existing.status === 'pending'
        ? 'A connection request already exists between you.'
        : 'You cannot send a request to this student.';
    return res.status(409).json({ message, connection: existing });
  }

  const connection = await Connection.create({ requester: req.user._id, recipient: recipient._id, participantKey: key });
  const payload = { id: connection._id, status: connection.status, from: publicUser(req.user) };
  emitToUser(req, recipient._id, 'connection:request', payload);
  res.status(201).json({ connection: { id: connection._id, status: connection.status, direction: 'outgoing', person: publicUser(recipient) } });
});

export const respondToConnection = asyncHandler(async (req, res) => {
  const action = String(req.body.action || '');
  if (!['accept', 'decline', 'block'].includes(action)) {
    return res.status(400).json({ message: 'Action must be accept, decline, or block.' });
  }
  const connection = await Connection.findById(req.params.connectionId).populate('requester', 'name department batchYear profile');
  if (!connection) return res.status(404).json({ message: 'Connection request not found.' });
  if (connection.recipient.toString() !== req.user._id.toString()) {
    return res.status(403).json({ message: 'Only the recipient can respond to this request.' });
  }
  if (connection.status !== 'pending') return res.status(409).json({ message: 'This request has already been resolved.' });

  connection.status = action === 'accept' ? 'accepted' : action === 'decline' ? 'declined' : 'blocked';
  connection.respondedAt = new Date();
  await connection.save();

  if (connection.status === 'accepted') {
    const key = participantKey(req.user._id, connection.requester._id);
    await Conversation.findOneAndUpdate(
      { participantKey: key },
      { $setOnInsert: { participantKey: key, participants: [req.user._id, connection.requester._id] } },
      { upsert: true, new: true },
    );
  }
  emitToUser(req, connection.requester._id, 'connection:updated', { id: connection._id, status: connection.status, by: publicUser(req.user) });
  res.json({ connection: { id: connection._id, status: connection.status, direction: 'incoming', person: publicUser(connection.requester) } });
});
