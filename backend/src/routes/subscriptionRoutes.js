const express = require("express");
const router = express.Router();
const {
  getSubscriptionStatus,
  getEntitlements,
  upgradeSubscription,
} = require("../controllers/subscriptionController");
const { protect } = require("../middleware/authMiddleware");

router.get("/me", protect, getSubscriptionStatus);
router.get("/entitlements", protect, getEntitlements);
router.post("/upgrade", protect, upgradeSubscription);

module.exports = router;

