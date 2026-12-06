const mongoose = require("mongoose");
const Booking = require("../models/Booking");
const Payment = require("../models/Payment");
const User = require("../models/User");
const { createNotification } = require("./notificationController");

// Pay with the Idempotency-Key header. Same key twice = no second charge.
function payBooking(req, res) {
  const key = req.headers["idempotency-key"];
  const bookingId = req.params.bookingId;

  if (!key) {
    return res.status(400).json({ message: "Idempotency-Key header is required" });
  }
  if (!mongoose.isValidObjectId(bookingId)) {
    return res.status(400).json({ message: "Invalid booking id" });
  }

  Payment.findOne({ idempotencyKey: key })
    .then(function (existing) {
      // Retry with the same key: return the old payment, charge nothing
      if (existing) {
        if (String(existing.booking) !== String(bookingId)) {
          return res.status(400).json({ message: "This key was used for another booking" });
        }
        return res.json({ payment: existing, duplicate: true });
      }

      // Step 1: lock the booking by flipping Unpaid -> Paid in one atomic step
      return Booking.findOneAndUpdate(
        {
          _id: bookingId,
          customer: req.user._id,
          paymentStatus: "Unpaid",
          status: { $ne: "Cancelled" },
        },
        { paymentStatus: "Paid" },
        { new: true }
      )
        .populate("provider")
        .then(function (booking) {
          if (!booking) {
            // Maybe it was already paid with a different key
            return Payment.findOne({ booking: bookingId, customer: req.user._id }).then(function (paid) {
              if (paid) {
                return res.json({ payment: paid, duplicate: true });
              }
              return res.status(400).json({ message: "Booking not found, cancelled or already paid" });
            });
          }

          // Step 2: take money only if the balance is enough (atomic check)
          return User.findOneAndUpdate(
            { _id: req.user._id, walletBalance: { $gte: booking.price } },
            { $inc: { walletBalance: -booking.price } },
            { new: true }
          ).then(function (customer) {
            if (!customer) {
              // Not enough money: undo the lock
              return Booking.findByIdAndUpdate(booking._id, { paymentStatus: "Unpaid" }).then(function () {
                res.status(400).json({ message: "Insufficient wallet balance. Top up your wallet first." });
              });
            }

            // Step 3: credit the provider and save the payment record
            return User.findByIdAndUpdate(booking.provider.user, {
              $inc: { walletBalance: booking.price },
            })
              .then(function () {
                return Payment.create({
                  booking: booking._id,
                  customer: req.user._id,
                  amount: booking.price,
                  idempotencyKey: key,
                  receiptNumber: booking.trackingNumber.replace("SH-", "RC-"),
                });
              })
              .then(function (payment) {
                createNotification(
                  req.app.get("io"),
                  booking.provider.user,
                  "Payment received",
                  "Rs. " + booking.price + " received for " + booking.trackingNumber,
                  booking._id
                );
                res.status(201).json({
                  payment: payment,
                  walletBalance: customer.walletBalance,
                  duplicate: false,
                });
              });
          });
        });
    })
    .catch(function (error) {
      res.status(500).json({ message: error.message });
    });
}

function getReceipt(req, res) {
  if (!mongoose.isValidObjectId(req.params.bookingId)) {
    return res.status(400).json({ message: "Invalid booking id" });
  }

  Payment.findOne({ booking: req.params.bookingId })
    .populate("customer", "name email")
    .populate({
      path: "booking",
      populate: { path: "provider", populate: { path: "user", select: "name" } },
    })
    .then(function (payment) {
      if (!payment) {
        return res.status(404).json({ message: "No receipt for this booking" });
      }
      const isOwner = String(payment.customer._id) === String(req.user._id);
      const isProvider =
        payment.booking.provider.user && String(payment.booking.provider.user._id) === String(req.user._id);
      if (!isOwner && !isProvider && req.user.role !== "admin") {
        return res.status(403).json({ message: "Not allowed" });
      }
      res.json({ payment: payment });
    })
    .catch(function (error) {
      res.status(500).json({ message: error.message });
    });
}

function getWallet(req, res) {
  Payment.find({ customer: req.user._id })
    .populate("booking", "trackingNumber category")
    .sort({ createdAt: -1 })
    .limit(20)
    .then(function (payments) {
      res.json({ walletBalance: req.user.walletBalance, payments: payments });
    })
    .catch(function (error) {
      res.status(500).json({ message: error.message });
    });
}

// Simulated top-up so the demo never runs out of money
function topUp(req, res) {
  const amount = Number(req.body.amount);

  if (!amount || amount <= 0 || amount > 50000) {
    return res.status(400).json({ message: "Enter an amount between 1 and 50000" });
  }

  User.findByIdAndUpdate(req.user._id, { $inc: { walletBalance: amount } }, { new: true })
    .then(function (user) {
      res.json({ walletBalance: user.walletBalance });
    })
    .catch(function (error) {
      res.status(500).json({ message: error.message });
    });
}

module.exports = { payBooking, getReceipt, getWallet, topUp };
