const express = require("express");
const router = express.Router();
const {
  getLeaderboard,
  getUserRank,
  sendGift,
  getProfile,
  toggleFriend,
  getHubStats,
} = require("../controllers/leaderboardController");
const { protect, optionalAuth } = require("../middleware/authMiddleware");

// GET /api/leaderboard?scope=global&period=daily&date=2026-08-30
router.get("/", optionalAuth, getLeaderboard);

// GET /api/leaderboard/user
router.get("/user", protect, getUserRank);

// POST /api/leaderboard/gift
router.post("/gift", protect, sendGift);

// GET /api/leaderboard/profile/:userId
router.get("/profile/:userId", optionalAuth, getProfile);

// POST /api/leaderboard/friend/:userId
router.post("/friend/:userId", protect, toggleFriend);

// GET /api/leaderboard/hubs — Campus Study Hubs collective stats
router.get("/hubs", optionalAuth, getHubStats);

module.exports = router;
