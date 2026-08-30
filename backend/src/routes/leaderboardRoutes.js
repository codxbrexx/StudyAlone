const express = require("express");
const router = express.Router();
const { getLeaderboard, getUserRank, sendGift } = require("../controllers/leaderboardController");
const { protect, optionalAuth } = require("../middleware/authMiddleware");

// GET /api/leaderboard?scope=global&period=daily&date=2026-08-30
router.get("/", optionalAuth, getLeaderboard);

// GET /api/leaderboard/user
router.get("/user", protect, getUserRank);

// POST /api/leaderboard/gift
router.post("/gift", protect, sendGift);

module.exports = router;
