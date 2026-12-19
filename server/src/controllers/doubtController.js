import { z } from 'zod';
import Answer from '../models/Answer.js';
import Doubt from '../models/Doubt.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const doubtSchema = z.object({
  title: z.string().trim().min(8).max(180),
  body: z.string().trim().min(12).max(6000),
  tags: z.array(z.string().trim().min(1).max(32)).max(8).optional(),
  course: z.string().trim().max(100).optional(),
  branchScope: z.enum(['EEE', 'ELC', 'Both']).optional(),
});

const answerSchema = z.object({ body: z.string().trim().min(2).max(6000) });

const userIdIn = (ids, userId) => ids.some((id) => id.toString() === userId.toString());

export const listDoubts = asyncHandler(async (req, res) => {
  const search = String(req.query.search || '').trim().slice(0, 80);
  const filter = {};
  if (req.query.unanswered === 'true') filter.answerCount = 0;
  if (req.query.branchScope === 'EEE' || req.query.branchScope === 'ELC') filter.branchScope = { $in: [req.query.branchScope, 'Both'] };
  if (search) filter.$text = { $search: search };
  const sort = req.query.sort === 'popular' ? { upvotes: -1, createdAt: -1 } : { createdAt: -1 };
  const rows = await Doubt.find(filter).populate('author', 'name department batchYear profile.avatarUrl').sort(sort).limit(100);
  res.json({
    doubts: rows.map((doubt) => ({
      ...doubt.toObject(),
      upvoteCount: doubt.upvotes.length,
      hasUpvoted: userIdIn(doubt.upvotes, req.user._id),
    })),
  });
});

export const createDoubt = asyncHandler(async (req, res) => {
  const payload = doubtSchema.parse(req.body);
  const doubt = await Doubt.create({ ...payload, author: req.user._id });
  await doubt.populate('author', 'name department batchYear profile.avatarUrl');
  res.status(201).json({ doubt });
});

export const doubtDetail = asyncHandler(async (req, res) => {
  const doubt = await Doubt.findById(req.params.doubtId).populate('author', 'name department batchYear profile.avatarUrl');
  if (!doubt) return res.status(404).json({ message: 'Doubt not found.' });
  const answers = await Answer.find({ doubt: doubt._id }).populate('author', 'name department batchYear profile.avatarUrl').sort({ createdAt: 1 });
  res.json({
    doubt: { ...doubt.toObject(), upvoteCount: doubt.upvotes.length, hasUpvoted: userIdIn(doubt.upvotes, req.user._id) },
    answers: answers.map((answer) => ({ ...answer.toObject(), upvoteCount: answer.upvotes.length, hasUpvoted: userIdIn(answer.upvotes, req.user._id) })),
  });
});

export const voteDoubt = asyncHandler(async (req, res) => {
  const doubt = await Doubt.findById(req.params.doubtId);
  if (!doubt) return res.status(404).json({ message: 'Doubt not found.' });
  const voted = userIdIn(doubt.upvotes, req.user._id);
  await Doubt.updateOne({ _id: doubt._id }, voted ? { $pull: { upvotes: req.user._id } } : { $addToSet: { upvotes: req.user._id } });
  res.json({ upvoted: !voted, upvoteCount: doubt.upvotes.length + (voted ? -1 : 1) });
});

export const createAnswer = asyncHandler(async (req, res) => {
  const payload = answerSchema.parse(req.body);
  const doubt = await Doubt.findById(req.params.doubtId);
  if (!doubt) return res.status(404).json({ message: 'Doubt not found.' });
  const answer = await Answer.create({ doubt: doubt._id, author: req.user._id, body: payload.body });
  await Doubt.updateOne({ _id: doubt._id }, { $inc: { answerCount: 1 } });
  await answer.populate('author', 'name department batchYear profile.avatarUrl');
  res.status(201).json({ answer });
});

export const voteAnswer = asyncHandler(async (req, res) => {
  const answer = await Answer.findById(req.params.answerId);
  if (!answer) return res.status(404).json({ message: 'Answer not found.' });
  const voted = userIdIn(answer.upvotes, req.user._id);
  await Answer.updateOne({ _id: answer._id }, voted ? { $pull: { upvotes: req.user._id } } : { $addToSet: { upvotes: req.user._id } });
  res.json({ upvoted: !voted, upvoteCount: answer.upvotes.length + (voted ? -1 : 1) });
});

export const acceptAnswer = asyncHandler(async (req, res) => {
  const [doubt, answer] = await Promise.all([Doubt.findById(req.params.doubtId), Answer.findById(req.params.answerId)]);
  if (!doubt || !answer || answer.doubt.toString() !== doubt._id.toString()) return res.status(404).json({ message: 'Answer not found for this doubt.' });
  if (doubt.author.toString() !== req.user._id.toString()) return res.status(403).json({ message: 'Only the student who asked can accept an answer.' });
  doubt.acceptedAnswer = answer._id;
  await doubt.save();
  res.json({ acceptedAnswerId: answer._id });
});
