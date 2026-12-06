const express = require("express");
const protect = require("../middleware/auth");
const allowRoles = require("../middleware/role");
const { payBooking, getReceipt, getWallet, topUp } = require("../controllers/paymentController");

const router = express.Router();

router.get("/wallet", protect, getWallet);
router.post("/topup", protect, allowRoles("customer"), topUp);
router.post("/pay/:bookingId", protect, allowRoles("customer"), payBooking);
router.get("/receipt/:bookingId", protect, getReceipt);

module.exports = router;
