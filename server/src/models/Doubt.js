import mongoose from 'mongoose';

const doubtSchema = new mongoose.Schema(
  {
    author: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    title: { type: String, required: true, trim: true, maxlength: 180 },
    body: { type: String, required: true, trim: true, maxlength: 6000 },
    tags: { type: [String], default: [] },
    course: { type: String, trim: true, default: '' },
    branchScope: { type: String, enum: ['EEE', 'ELC', 'Both'], default: 'Both' },
    attachments: [{ name: String, url: String }],
    upvotes: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    acceptedAnswer: { type: mongoose.Schema.Types.ObjectId, ref: 'Answer', default: null },
    answerCount: { type: Number, default: 0 },
  },
  { timestamps: true },
);

doubtSchema.index({ title: 'text', body: 'text', tags: 'text' });
export default mongoose.model('Doubt', doubtSchema);
