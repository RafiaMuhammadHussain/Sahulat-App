const mongoose = require("mongoose");
const Booking = require("../models/Booking");
const Provider = require("../models/Provider");
const { STATUS_FLOW } = require("../config/constants");
const nextTrackingNumber = require("../utils/trackingNumber");
const { createNotification } = require("./notificationController");
const { emitToUser } = require("../socket/socket");

const POPULATE = [
  { path: "customer", select: "name phone area" },
  { path: "provider", populate: { path: "user", select: "name" } },
];

function escapeRegex(text) {
  return String(text).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

// Only customers can create bookings (checked in the route)
function createBooking(req, res) {
  const { providerId, address, scheduledFor, notes } = req.body;

  if (!providerId || !address || !scheduledFor) {
    return res.status(400).json({ message: "Provider, address and date are required" });
  }
  if (!mongoose.isValidObjectId(providerId)) {
    return res.status(400).json({ message: "Invalid provider" });
  }
  const when = new Date(scheduledFor);
  if (isNaN(when.getTime()) || when.getTime() < Date.now()) {
    return res.status(400).json({ message: "Choose a valid future date and time" });
  }

  Provider.findById(providerId)
    .then(function (provider) {
      if (!provider || provider.status !== "verified") {
        return res.status(400).json({ message: "This provider is not available" });
      }

      return nextTrackingNumber()
        .then(function (trackingNumber) {
          return Booking.create({
            trackingNumber: trackingNumber,
            customer: req.user._id,
            provider: provider._id,
            category: provider.category,
            area: provider.area,
            address: address,
            scheduledFor: when,
            notes: notes || "",
            price: provider.price,
            history: [{ status: "Requested", changedBy: req.user._id, note: "Booking created" }],
          });
        })
        .then(function (booking) {
          const io = req.app.get("io");
          createNotification(
            io,
            provider.user,
            "New job request",
            req.user.name + " requested " + provider.serviceTitle + " (" + booking.trackingNumber + ")",
            booking._id
          );
          emitToUser(io, provider.user, "booking:new", { bookingId: booking._id });
          res.status(201).json({ booking: booking });
        });
    })
    .catch(function (error) {
      res.status(500).json({ message: error.message });
    });
}

// Customer: own bookings. Provider: own jobs. Admin: everything.
function getBookings(req, res) {
  const filter = {};
  let ready = Promise.resolve(true);

  if (req.user.role === "customer") {
    filter.customer = req.user._id;
  } else if (req.user.role === "provider") {
    ready = Provider.findOne({ user: req.user._id }).then(function (provider) {
      if (!provider) return false;
      filter.provider = provider._id;
      return true;
    });
  }

  ready
    .then(function (ok) {
      if (!ok) {
        return res.json({ bookings: [] });
      }
      if (req.query.status) filter.status = String(req.query.status);
      if (req.query.category) filter.category = String(req.query.category);
      if (req.query.area) filter.area = String(req.query.area);
      if (req.query.search) {
        filter.trackingNumber = new RegExp(escapeRegex(req.query.search), "i");
      }

      return Booking.find(filter)
        .populate(POPULATE)
        .sort({ createdAt: -1 })
        .then(function (bookings) {
          res.json({ bookings: bookings });
        });
    })
    .catch(function (error) {
      res.status(500).json({ message: error.message });
    });
}

// Ownership check: customer who booked, provider who owns it, or admin
function canSee(user, booking) {
  if (user.role === "admin") return true;
  if (String(booking.customer._id) === String(user._id)) return true;
  return booking.provider.user && String(booking.provider.user._id) === String(user._id);
}

function getBooking(req, res) {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ message: "Invalid booking id" });
  }

  Booking.findById(req.params.id)
    .populate(POPULATE)
    .then(function (booking) {
      if (!booking || !canSee(req.user, booking)) {
        return res.status(404).json({ message: "Booking not found" });
      }
      res.json({ booking: booking });
    })
    .catch(function (error) {
      res.status(500).json({ message: error.message });
    });
}

function updateStatus(req, res) {
  const { status, note } = req.body;

  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ message: "Invalid booking id" });
  }

  Booking.findById(req.params.id)
    .populate("provider")
    .then(function (booking) {
      if (!booking) {
        return res.status(404).json({ message: "Booking not found" });
      }

      const isCustomer = String(booking.customer) === String(req.user._id);
      const isProvider =
        req.user.role === "provider" && String(booking.provider.user) === String(req.user._id);

      // Ownership: only the customer or the provider of this booking
      if (!isCustomer && !isProvider) {
        return res.status(403).json({ message: "This is not your booking" });
      }
      // Customers may only cancel
      if (isCustomer && status !== "Cancelled") {
        return res.status(403).json({ message: "Customers can only cancel a booking" });
      }

      const allowed = STATUS_FLOW[booking.status] || [];
      if (allowed.indexOf(status) === -1) {
        return res.status(400).json({ message: "Cannot change from " + booking.status + " to " + status });
      }
      if (status === "Cancelled" && booking.paymentStatus === "Paid") {
        return res.status(400).json({ message: "A paid booking cannot be cancelled" });
      }

      booking.status = status;
      // History is only ever added to. No route edits or deletes it.
      booking.history.push({ status: status, changedBy: req.user._id, note: note || "" });

      return booking
        .save()
        .then(function () {
          const io = req.app.get("io");
          const providerUserId = booking.provider.user;
          const otherPerson = isCustomer ? providerUserId : booking.customer;

          createNotification(
            io,
            otherPerson,
            "Booking " + status,
            booking.trackingNumber + " is now: " + status,
            booking._id
          );
          // Live update for both sides
          const payload = { bookingId: booking._id, status: status };
          emitToUser(io, booking.customer, "booking:updated", payload);
          emitToUser(io, providerUserId, "booking:updated", payload);

          if (status === "Completed") {
            return Provider.findByIdAndUpdate(booking.provider._id, { $inc: { completedJobs: 1 } });
          }
        })
        .then(function () {
          res.json({ booking: booking });
        });
    })
    .catch(function (error) {
      res.status(500).json({ message: error.message });
    });
}

// Public page: limited info only (no names, no address, no price)
function trackPublic(req, res) {
  Booking.findOne({ trackingNumber: String(req.params.trackingNumber).toUpperCase() })
    .then(function (booking) {
      if (!booking) {
        return res.status(404).json({ message: "Tracking number not found" });
      }
      res.json({
        tracking: {
          trackingNumber: booking.trackingNumber,
          status: booking.status,
          category: booking.category,
          area: booking.area,
          scheduledFor: booking.scheduledFor,
          history: booking.history.map(function (item) {
            return { status: item.status, at: item.at };
          }),
        },
      });
    })
    .catch(function (error) {
      res.status(500).json({ message: error.message });
    });
}

module.exports = { createBooking, getBookings, getBooking, updateStatus, trackPublic };
