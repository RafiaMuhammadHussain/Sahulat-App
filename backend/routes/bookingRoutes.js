const express = require("express");
const protect = require("../middleware/auth");
const allowRoles = require("../middleware/role");
const {
  createBooking,
  getBookings,
  getBooking,
  updateStatus,
  trackPublic,
} = require("../controllers/bookingController");

const router = express.Router();

router.get("/track/:trackingNumber", trackPublic); // public, no login
router.post("/", protect, allowRoles("customer"), createBooking);
router.get("/", protect, getBookings);
router.get("/:id", protect, getBooking);
router.patch("/:id/status", protect, allowRoles("customer", "provider"), updateStatus);

module.exports = router;
