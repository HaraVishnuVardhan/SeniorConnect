import mongoose from 'mongoose';

const resourceSchema = new mongoose.Schema(
  {
    uploader: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    title: { type: String, required: true, trim: true, maxlength: 160 },
    description: { type: String, trim: true, maxlength: 1200, default: '' },
    type: { type: String, enum: ['PYQ', 'Notes', 'Textbook', 'Lab', 'Project', 'Other'], required: true },
    subject: { type: String, required: true, trim: true, maxlength: 100 },
    semester: { type: Number, min: 1, max: 8 },
    branchScope: { type: String, enum: ['EEE', 'ELC', 'Both'], default: 'Both' },
    batchYear: { type: Number, min: 2020, max: 2100 },
    tags: { type: [String], default: [] },
    file: { url: String, filename: String, mimeType: String, size: Number },
    externalUrl: { type: String, trim: true, default: '' },
    saves: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    moderationStatus: { type: String, enum: ['approved', 'pending', 'removed'], default: 'pending' },
  },
  { timestamps: true },
);

resourceSchema.index({ title: 'text', description: 'text', subject: 'text', tags: 'text' });
export default mongoose.model('Resource', resourceSchema);
