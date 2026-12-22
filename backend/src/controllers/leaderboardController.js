const leaderboardService = require("../services/leaderboardService");

/**
 * GET /api/leaderboard/hubs
 * Returns per-stream collective focus stats for the Campus Study Hubs feature.
 */
const getHubStats = async (req, res) => {
  try {
    const data = await leaderboardService.getHubStats();
    res.status(200).json({ success: true, data });
  } catch (error) {
    console.error("Error fetching hub stats:", error);
    res.status(500).json({ success: false, message: error.message || "Failed to fetch hub stats" });
  }
};

/**
 * GET /api/leaderboard
 * Query params: scope (global | friends), period (daily | weekly | monthly), date (YYYY-MM-DD)
 */
const getLeaderboard = async (req, res) => {
  try {
    const { scope = "global", date } = req.query;
    const period = ["daily", "weekly", "monthly"].includes(req.query.period)
      ? req.query.period
      : "daily";
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit, 10) || 50));
    const dateAnchor = date ? new Date(date) : new Date();
    if (Number.isNaN(dateAnchor.getTime())) {
      return res.status(400).json({ success: false, message: "Invalid date" });
    }
    const currentUserId = req.user?._id;

    const data = await leaderboardService.getLeaderboard({
      scope,
      period,
      dateAnchor,
      limit,
      currentUserId,
    });

    res.status(200).json({
      success: true,
      data,
    });
  } catch (error) {
    console.error("Error fetching leaderboard:", error);
    res.status(500).json({
      success: false,
      message: error.message || "Failed to fetch leaderboard",
    });
  }
};

/**
 * POST /api/leaderboard/gift
 * Send a gift to a user
 */
const sendGift = async (req, res) => {
  try {
    const senderId = req.user._id;
    const { receiverId, giftId } = req.body;

    if (!receiverId) {
      return res.status(400).json({
        success: false,
        message: "receiverId is required",
      });
    }

    const result = await leaderboardService.sendGift({
      senderId,
      receiverId,
      giftId,
    });

    res.status(200).json({
      success: true,
      data: result,
      message: "Gift sent successfully!",
    });
  } catch (error) {
    console.error("Error sending gift:", error);
    res.status(400).json({
      success: false,
      message: error.message || "Failed to send gift",
    });
  }
};

/**
 * GET /api/leaderboard/user
 */
const getUserRank = async (req, res) => {
  try {
    const currentUserId = req.user._id;

    const [dailyData, weeklyData, monthlyData] = await Promise.all([
      leaderboardService.getLeaderboard({ scope: "global", period: "daily", currentUserId }),
      leaderboardService.getLeaderboard({ scope: "global", period: "weekly", currentUserId }),
      leaderboardService.getLeaderboard({ scope: "global", period: "monthly", currentUserId }),
    ]);

    res.status(200).json({
      success: true,
      data: {
        daily: dailyData.userRank,
        weekly: weeklyData.userRank,
        monthly: monthlyData.userRank,
      },
    });
  } catch (error) {
    console.error("Error fetching user rank:", error);
    res.status(500).json({
      success: false,
      message: error.message || "Failed to fetch user rank",
    });
  }
};

/**
 * GET /api/leaderboard/profile/:userId
 */
const getProfile = async (req, res) => {
  try {
    const { userId } = req.params;
    const currentUserId = req.user?._id;

    const profile = await leaderboardService.getUserProfile(userId, currentUserId);
    if (!profile) {
      return res.status(404).json({
        success: false,
        message: "User profile not found",
      });
    }
    res.status(200).json({
      success: true,
      data: profile,
    });
  } catch (error) {
    console.error("Error fetching profile:", error);
    res.status(500).json({
      success: false,
      message: error.message || "Failed to fetch user profile",
    });
  }
};

/**
 * POST /api/leaderboard/friend/:userId
 */
const toggleFriend = async (req, res) => {
  try {
    const { userId } = req.params;
    const currentUserId = req.user?._id;

    const result = await leaderboardService.toggleFriend({ currentUserId, targetUserId: userId });
    res.status(200).json({
      success: true,
      data: result,
      message: result.isFriend ? "Added to friends!" : "Removed from friends",
    });
  } catch (error) {
    console.error("Error toggling friend:", error);
    res.status(400).json({
      success: false,
      message: error.message || "Failed to toggle friend status",
    });
  }
};

module.exports = {
  getLeaderboard,
  sendGift,
  getUserRank,
  getProfile,
  toggleFriend,
  getHubStats,
};
