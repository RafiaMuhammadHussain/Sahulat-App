const mongoose = require("mongoose");

// Keeps a running number so tracking numbers never repeat
const counterSchema = new mongoose.Schema({
  name: { type: String, required: true, unique: true },
  seq: { type: Number, default: 0 },
});

module.exports = mongoose.model("Counter", counterSchema);
