const mongoose = require("mongoose");

const answerSchema = new mongoose.Schema(
  {
    answerText: { type: String, required: true, trim: true, maxlength: 5000 },
    answeredBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    doubt: { type: mongoose.Schema.Types.ObjectId, ref: "Doubt", required: true, index: true }
  },
  { timestamps: true }
);

answerSchema.index({ doubt: 1, createdAt: 1 });

module.exports = mongoose.models.Answer || mongoose.model("Answer", answerSchema);
