const mongoose = require("mongoose");

// Each status change is saved here. It is only ever added, never edited.
const historySchema = new mongoose.Schema(
  {
    status: { type: String, required: true },
    changedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    note: { type: String, default: "" },
    at: { type: Date, default: Date.now },
  },
  { _id: false }
);

const bookingSchema = new mongoose.Schema(
  {
    trackingNumber: { type: String, unique: true }, // SH-2026-0001
    customer: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    provider: { type: mongoose.Schema.Types.ObjectId, ref: "Provider", required: true },
    category: { type: String, required: true },
    area: { type: String, required: true },
    address: { type: String, required: true },
    scheduledFor: { type: Date, required: true },
    notes: { type: String, default: "" },
    price: { type: Number, required: true },
    status: {
      type: String,
      enum: ["Requested", "Accepted", "On the way", "In Progress", "Completed", "Cancelled"],
      default: "Requested",
    },
    paymentStatus: { type: String, enum: ["Unpaid", "Paid"], default: "Unpaid" },
    rating: { type: Number, min: 1, max: 5 },
    reviewText: { type: String, default: "" },
    history: [historySchema],
  },
  { timestamps: true }
);

module.exports = mongoose.model("Booking", bookingSchema);
