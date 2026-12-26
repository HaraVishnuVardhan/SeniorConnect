const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    rollNo: { type: String, required: true, unique: true, trim: true, uppercase: true, maxlength: 30 },
    name: { type: String, required: true, trim: true, maxlength: 100 },
    passwordHash: { type: String, required: true },
    batchYear: { type: Number, required: true, min: 2000, max: 2100 }
  },
  { timestamps: true }
);

module.exports = mongoose.models.User || mongoose.model("User", userSchema);
