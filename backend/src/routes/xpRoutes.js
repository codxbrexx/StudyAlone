const express = require("express");
const router = express.Router();
const {
  getXpSummary,
  getBadges,
  toggleStreakShield,
  getFrameOfTheDayController,
  getFrames,
  equipFrame,
} = require("../controllers/xpController");
const { protect } = require("../middleware/authMiddleware");

router.get("/me", protect, getXpSummary);
router.get("/badges", protect, getBadges);
router.post("/streak-shield", protect, toggleStreakShield);
router.get("/frame-of-day", protect, getFrameOfTheDayController);
router.get("/frames", protect, getFrames);
router.post("/frame/equip", protect, equipFrame);

module.exports = router;
