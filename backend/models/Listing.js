const mongoose = require("mongoose");

const listingSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 160 },
    description: { type: String, required: true, trim: true, maxlength: 3000 },
    price: { type: Number, required: true, min: 0, max: 10000000 },
    category: { type: String, required: true, trim: true, maxlength: 60 },
    itemCondition: { type: String, required: true, trim: true, maxlength: 40, default: "Good" },
    imageUrl: { type: String, trim: true, maxlength: 2000, default: "" },
    contactInfo: { type: String, required: true, trim: true, maxlength: 255 },
    status: { type: String, enum: ["active", "sold"], default: "active" },
    seller: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true }
  },
  { timestamps: true }
);

listingSchema.index({ status: 1, createdAt: -1 });

module.exports = mongoose.models.Listing || mongoose.model("Listing", listingSchema);
