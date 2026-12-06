const mongoose = require("mongoose");
const Booking = require("../models/Booking");
const Provider = require("../models/Provider");

function createReview(req, res) {
  const rating = Number(req.body.rating);

  if (!mongoose.isValidObjectId(req.params.bookingId)) {
    return res.status(400).json({ message: "Invalid booking id" });
  }
  if (!(rating >= 1 && rating <= 5)) {
    return res.status(400).json({ message: "Rating must be between 1 and 5" });
  }

  Booking.findOne({ _id: req.params.bookingId, customer: req.user._id })
    .then(function (booking) {
      if (!booking) {
        return res.status(404).json({ message: "Booking not found" });
      }
      if (booking.status !== "Completed") {
        return res.status(400).json({ message: "You can review only completed bookings" });
      }
      if (booking.rating) {
        return res.status(400).json({ message: "Already reviewed" });
      }

      booking.rating = rating;
      booking.reviewText = req.body.reviewText || "";

      return booking
        .save()
        .then(function () {
          // Recalculate the provider's average from all ratings
          return Booking.aggregate([
            { $match: { provider: booking.provider, rating: { $exists: true } } },
            { $group: { _id: null, avg: { $avg: "$rating" }, count: { $sum: 1 } } },
          ]);
        })
        .then(function (result) {
          return Provider.findByIdAndUpdate(booking.provider, {
            ratingAverage: Math.round(result[0].avg * 10) / 10,
            ratingCount: result[0].count,
          });
        })
        .then(function () {
          res.status(201).json({ message: "Thank you for your review" });
        });
    })
    .catch(function (error) {
      res.status(500).json({ message: error.message });
    });
}

function getProviderReviews(req, res) {
  if (!mongoose.isValidObjectId(req.params.providerId)) {
    return res.status(400).json({ message: "Invalid provider id" });
  }

  Booking.find({ provider: req.params.providerId, rating: { $exists: true } })
    .populate("customer", "name")
    .select("rating reviewText customer updatedAt")
    .sort({ updatedAt: -1 })
    .limit(20)
    .then(function (reviews) {
      res.json({ reviews: reviews });
    })
    .catch(function (error) {
      res.status(500).json({ message: error.message });
    });
}

module.exports = { createReview, getProviderReviews };
