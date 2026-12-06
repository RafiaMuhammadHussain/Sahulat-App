const mongoose = require("mongoose");

const providerSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, unique: true },
    category: {
      type: String,
      required: true,
      enum: ["Home Services", "Health", "Bills", "Tutoring"],
    },
    serviceTitle: { type: String, required: true },
    description: { type: String, default: "" },
    price: { type: Number, required: true },
    area: { type: String, required: true },
    // Uploaded documents (file paths)
    documents: [{ type: String }],
    status: {
      type: String,
      enum: ["pending", "verified", "rejected"],
      default: "pending",
    },
    rejectionReason: { type: String, default: "" },
    completedJobs: { type: Number, default: 0 },
    ratingAverage: { type: Number, default: 0 },
    ratingCount: { type: Number, default: 0 },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Provider", providerSchema);
