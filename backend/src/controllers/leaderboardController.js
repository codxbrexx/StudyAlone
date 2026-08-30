const leaderboardService = require("../services/leaderboardService");

/**
 * GET /api/leaderboard
 * Query params: scope (global | friends), period (daily | weekly | monthly), date (YYYY-MM-DD)
 */
const getLeaderboard = async (req, res) => {
  try {
    const { scope = "global", period = "daily", date, limit = 50 } = req.query;
    const currentUserId = req.user?._id;

    const data = await leaderboardService.getLeaderboard({
      scope,
      period,
      dateAnchor: date ? new Date(date) : new Date(),
      limit: parseInt(limit, 10) || 50,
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
    const { receiverId } = req.body;

    if (!receiverId) {
      return res.status(400).json({
        success: false,
        message: "receiverId is required",
      });
    }

    const result = await leaderboardService.sendGift({
      senderId,
      receiverId,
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

module.exports = {
  getLeaderboard,
  sendGift,
  getUserRank,
};
