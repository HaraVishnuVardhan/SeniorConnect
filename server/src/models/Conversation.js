import mongoose from 'mongoose';

const conversationSchema = new mongoose.Schema(
  {
    participantKey: { type: String, required: true, unique: true },
    participants: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }],
    lastMessageText: { type: String, default: '' },
    lastMessageAt: { type: Date, default: Date.now },
  },
  { timestamps: true },
);

export default mongoose.model('Conversation', conversationSchema);
