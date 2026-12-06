const express = require("express");
const protect = require("../middleware/auth");
const allowRoles = require("../middleware/role");
const { getStats } = require("../controllers/adminController");

const router = express.Router();

router.get("/stats", protect, allowRoles("admin"), getStats);

module.exports = router;
