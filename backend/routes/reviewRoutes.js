const express = require("express");
const protect = require("../middleware/auth");
const allowRoles = require("../middleware/role");
const { createReview, getProviderReviews } = require("../controllers/reviewController");

const router = express.Router();

router.get("/provider/:providerId", protect, getProviderReviews);
router.post("/:bookingId", protect, allowRoles("customer"), createReview);

module.exports = router;
