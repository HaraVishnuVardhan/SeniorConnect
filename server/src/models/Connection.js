import mongoose from 'mongoose';

const connectionSchema = new mongoose.Schema(
  {
    participantKey: { type: String, required: true, unique: true, immutable: true },
    requester: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    recipient: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    status: { type: String, enum: ['pending', 'accepted', 'declined', 'blocked'], default: 'pending' },
    respondedAt: { type: Date, default: null },
  },
  { timestamps: true },
);

connectionSchema.pre('validate', function setParticipantKey() {
  if (!this.participantKey && this.requester && this.recipient) {
    this.participantKey = [this.requester.toString(), this.recipient.toString()].sort().join(':');
  }
});

export default mongoose.model('Connection', connectionSchema);
