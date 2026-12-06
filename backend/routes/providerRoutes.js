const express = require("express");
const protect = require("../middleware/auth");
const allowRoles = require("../middleware/role");
const upload = require("../middleware/upload");
const {
  applyAsProvider,
  getMyProfile,
  listProviders,
  getProvider,
  adminList,
  verifyProvider,
  rejectProvider,
} = require("../controllers/providerController");

const router = express.Router();

// Fixed paths first, then the /:id paths
router.get("/me", protect, allowRoles("provider"), getMyProfile);
router.post("/apply", protect, allowRoles("provider"), upload.array("documents", 5), applyAsProvider);
router.get("/admin/all", protect, allowRoles("admin"), adminList);
router.patch("/:id/verify", protect, allowRoles("admin"), verifyProvider);
router.patch("/:id/reject", protect, allowRoles("admin"), rejectProvider);
router.get("/", protect, listProviders);
router.get("/:id", protect, getProvider);

module.exports = router;
