const Counter = require("../models/Counter");

// Returns a promise with a number like SH-2026-0001
function nextTrackingNumber() {
  return Counter.findOneAndUpdate(
    { name: "booking" },
    { $inc: { seq: 1 } },
    { new: true, upsert: true }
  ).then(function (counter) {
    const padded = String(counter.seq).padStart(4, "0");
    return "SH-" + new Date().getFullYear() + "-" + padded;
  });
}

module.exports = nextTrackingNumber;
