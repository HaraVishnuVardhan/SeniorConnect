const mongoose = require("mongoose");

const doubtSchema = new mongoose.Schema(
  {
    questionText: { type: String, required: true, trim: true, maxlength: 3000 },
    subject: { type: String, trim: true, maxlength: 100, default: "General" },
    status: { type: String, enum: ["open", "answered", "resolved"], default: "open" },
    isPublic: { type: Boolean, default: true },
    askedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    taggedSenior: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null, index: true }
  },
  { timestamps: true }
);

doubtSchema.index({ isPublic: 1, status: 1, createdAt: -1 });

module.exports = mongoose.models.Doubt || mongoose.model("Doubt", doubtSchema);
