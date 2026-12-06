const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true, minlength: 6 },
    phone: { type: String, default: "" },
    area: { type: String, default: "" },
    role: {
      type: String,
      enum: ["customer", "provider", "admin"],
      default: "customer",
    },
    // Wallet balance lives on the user (simulated money)
    walletBalance: { type: Number, default: 5000 },
  },
  { timestamps: true }
);

module.exports = mongoose.model("User", userSchema);
