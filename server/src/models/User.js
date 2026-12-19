import mongoose from 'mongoose';

const userSchema = new mongoose.Schema(
  {
    roster: { type: mongoose.Schema.Types.ObjectId, ref: 'RosterEntry', required: true, unique: true },
    rollNumber: { type: String, required: true, unique: true, uppercase: true, immutable: true },
    name: { type: String, required: true, trim: true, maxlength: 80 },
    department: { type: String, required: true, enum: ['EEE', 'ELC'], immutable: true },
    batchYear: { type: Number, required: true, immutable: true },
    email: { type: String, trim: true, lowercase: true, sparse: true, unique: true },
    role: { type: String, enum: ['student', 'admin'], default: 'student' },
    profile: {
      bio: { type: String, trim: true, maxlength: 360, default: '' },
      skills: { type: [String], default: [] },
      interests: { type: [String], default: [] },
      avatarUrl: { type: String, trim: true, default: '' },
      linkedin: { type: String, trim: true, default: '' },
      github: { type: String, trim: true, default: '' },
      availableToHelp: { type: Boolean, default: true },
      directoryVisible: { type: Boolean, default: true },
    },
    contactPreferences: { allowConnectionRequests: { type: Boolean, default: true } },
  },
  { timestamps: true },
);

export default mongoose.model('User', userSchema);
