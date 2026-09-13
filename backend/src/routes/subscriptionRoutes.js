const express = require("express");
const router = express.Router();
const {
  getSubscriptionStatus,
  getEntitlements,
  upgradeSubscription,
  cancelSubscription,
} = require("../controllers/subscriptionController");
const { protect } = require("../middleware/authMiddleware");

router.get("/me", protect, getSubscriptionStatus);
router.get("/entitlements", protect, getEntitlements);
router.post("/upgrade", protect, upgradeSubscription);
router.post("/cancel", protect, cancelSubscription);

module.exports = router;

