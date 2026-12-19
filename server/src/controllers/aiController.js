import Doubt from '../models/Doubt.js';
import Resource from '../models/Resource.js';
import { asyncHandler } from '../utils/asyncHandler.js';

// This deliberately returns only public, approved platform context. A real LLM can be
// connected behind this endpoint without ever sending direct messages or private files.
export const assistContext = asyncHandler(async (req, res) => {
  const query = String(req.body.query || '').trim().slice(0, 240);
  if (query.length < 5) return res.status(400).json({ message: 'Enter a more specific question for AI assistance.' });
  const [doubts, resources] = await Promise.all([
    Doubt.find({ $text: { $search: query } }).select('title body tags course').limit(3),
    Resource.find({ moderationStatus: 'approved', $text: { $search: query } }).select('title subject type description externalUrl file').limit(3),
  ]);
  res.json({
    label: 'AI-ready context only',
    notice: 'Use this as a study aid. Verify concepts with a faculty member or trusted source before relying on it.',
    relatedDoubts: doubts,
    relatedResources: resources,
  });
});
