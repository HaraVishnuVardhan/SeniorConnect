import mongoose from 'mongoose';

const rosterEntrySchema = new mongoose.Schema(
  {
    rollNumber: { type: String, required: true, unique: true, uppercase: true, trim: true },
    fullName: { type: String, required: true, trim: true, maxlength: 80 },
    department: { type: String, required: true, enum: ['EEE', 'ELC'] },
    batchYear: { type: Number, required: true, min: 2020, max: 2100 },
    passwordHash: { type: String, required: true, select: false },
    claimedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    active: { type: Boolean, default: true },
  },
  { timestamps: true },
);

export default mongoose.model('RosterEntry', rosterEntrySchema);
