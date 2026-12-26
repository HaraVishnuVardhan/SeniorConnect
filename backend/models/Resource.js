const mongoose = require("mongoose");

const resourceSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 255 },
    description: { type: String, trim: true, maxlength: 3000, default: "" },
    resourceType: { type: String, required: true, trim: true, maxlength: 50 },
    url: { type: String, required: true, trim: true, maxlength: 2000 },
    minimumBatchYear: { type: Number, min: 2000, max: 2100, default: null },
    uploadedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true }
  },
  { timestamps: true }
);

resourceSchema.index({ createdAt: -1 });

module.exports = mongoose.models.Resource || mongoose.model("Resource", resourceSchema);
