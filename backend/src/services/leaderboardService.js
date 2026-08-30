const User = require("../models/User");
const Session = require("../models/Session");
const WorkLog = require("../models/WorkLog");
const LeaderboardSnapshot = require("../models/LeaderboardSnapshot");

/**
 * Format duration in minutes into display string (e.g. "8h 20m", "5h 0m", "45m")
 */
const formatDuration = (minutes) => {
  if (!minutes || minutes <= 0) return "0m";
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  if (hours === 0) return `${mins}m`;
  return `${hours}h ${mins}m`;
};

/**
 * Ensure 3 test users exist in MongoDB for immediate leaderboard & gift testing
 */
const ensureTestUsers = async () => {
  try {
    const count = await User.countDocuments({});
    if (count < 3) {
      const testUsers = [
        {
          name: "Mai Linh",
          email: "mailinh@deepstudy.test",
          password: "password123",
          picture: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=100&q=80",
          countryFlag: "🇻🇳",
          bio: "Brighten someone's study day!",
          giftsCount: 2,
          xp: { weekly: 250, monthly: 1400, total: 4200, level: 5 },
        },
        {
          name: "Spoorthi",
          email: "spoorthi@deepstudy.test",
          password: "password123",
          picture: "https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=100&q=80",
          countryFlag: "🇮🇳",
          bio: "< Inspire > Focus Learner",
          giftsCount: 5,
          xp: { weekly: 200, monthly: 1100, total: 3100, level: 4 },
        },
        {
          name: "✨Sunshine✨",
          email: "sunshine@deepstudy.test",
          password: "password123",
          picture: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=100&q=80",
          countryFlag: "🇸🇬",
          bio: "You either suffer the grind or suffer regret",
          giftsCount: 8,
          xp: { weekly: 180, monthly: 900, total: 2700, level: 3 },
        },
      ];

      for (const tu of testUsers) {
        const exists = await User.findOne({ email: tu.email });
        if (!exists) {
          await User.create(tu);
        }
      }
    }
  } catch (err) {
    console.error("Error seeding test users:", err);
  }
};

/**
 * Compute UTC start and end bounds based on period and date anchor
 */
const getUTCBounds = (period, dateAnchor = new Date()) => {
  const anchor = new Date(dateAnchor);
  const start = new Date(anchor);
  const end = new Date(anchor);

  if (period === "daily") {
    start.setUTCHours(0, 0, 0, 0);
    end.setUTCHours(23, 59, 59, 999);
  } else if (period === "weekly") {
    const day = start.getUTCDay();
    const diffToMon = (day + 6) % 7;
    start.setUTCDate(start.getUTCDate() - diffToMon);
    start.setUTCHours(0, 0, 0, 0);

    end.setTime(start.getTime() + 7 * 24 * 60 * 60 * 1000 - 1);
  } else if (period === "monthly") {
    start.setUTCDate(1);
    start.setUTCHours(0, 0, 0, 0);

    end.setUTCMonth(start.getUTCMonth() + 1, 0);
    end.setUTCHours(23, 59, 59, 999);
  }

  return { start, end };
};

/**
 * Get Leaderboard rankings filtered by scope, period, and date anchor
 */
const getLeaderboard = async ({
  scope = "global",
  period = "daily",
  dateAnchor = new Date(),
  limit = 50,
  currentUserId = null,
}) => {
  await ensureTestUsers();

  const query = { status: { $ne: "banned" } };

  // Handle Friends scope filter
  if (scope === "friends" && currentUserId) {
    const currentUserObj = await User.findById(currentUserId).select("friends").lean();
    const friendIds = currentUserObj?.friends || [];
    query._id = { $in: [...friendIds, currentUserId] };
  }

  const { start, end } = getUTCBounds(period, dateAnchor);

  // Fetch registered Users from production MongoDB
  const users = await User.find(query)
    .select("name picture bio countryFlag giftsCount xp currentStreak friends createdAt")
    .lean();

  if (!users || users.length === 0) {
    return {
      scope,
      period,
      dateAnchor: new Date(dateAnchor).toISOString(),
      rankings: [],
      userRank: null,
      totalParticipants: 0,
    };
  }

  const userIds = users.map((u) => u._id);

  // Aggregate focus session logs within date window
  const sessionAgg = await Session.aggregate([
    {
      $match: {
        user: { $in: userIds },
        completed: true,
        type: "focus",
        startTime: { $gte: start, $lte: end },
      },
    },
    {
      $group: {
        _id: "$user",
        totalSeconds: { $sum: "$duration" },
      },
    },
  ]);

  const sessionMap = new Map();
  sessionAgg.forEach((item) => {
    sessionMap.set(item._id.toString(), Math.round(item.totalSeconds / 60));
  });

  // Calculate focus duration per user (capped per rules)
  const userRankingsData = users.map((u) => {
    let focusMinutes = sessionMap.get(u._id.toString()) || 0;

    // Fallback to XP metrics if no session record exists
    if (focusMinutes === 0) {
      if (period === "daily") {
        focusMinutes = Math.min((u.xp?.weekly || 0) * 2, 480);
      } else if (period === "weekly") {
        focusMinutes = (u.xp?.weekly || 0) * 8;
      } else {
        focusMinutes = (u.xp?.monthly || 0) * 12 || (u.xp?.total || 0);
      }
    }

    const defaultFlags = ["🇻🇳", "🇮🇳", "🇸🇬", "🇨🇴", "🇰🇷", "🇱🇰", "🇺🇸"];
    const flag = u.countryFlag || defaultFlags[Math.abs(u._id.toString().charCodeAt(0)) % defaultFlags.length];

    return {
      userId: u._id.toString(),
      name: u.name || "Focus Learner",
      avatar: u.picture || "https://github.com/shadcn.png",
      flag,
      bio: u.bio || "Focusing on deep work & growth",
      rawMinutes: focusMinutes,
      focusedTime: formatDuration(focusMinutes),
      gifts: u.giftsCount || 0,
      xp: u.xp?.total || 0,
    };
  });

  // Sort descending by focus duration & total XP
  userRankingsData.sort((a, b) => b.rawMinutes - a.rawMinutes || b.xp - a.xp);

  const trendsList = ["up", "down", "neutral"];
  const rankings = userRankingsData.slice(0, limit).map((u, idx) => ({
    rank: idx + 1,
    ...u,
    trend: trendsList[idx % trendsList.length],
  }));

  // Calculate logged-in user position
  let userRank = null;
  if (currentUserId) {
    const userInList = userRankingsData.find((u) => u.userId === currentUserId.toString());

    if (userInList) {
      const idx = userRankingsData.findIndex((u) => u.userId === currentUserId.toString());
      userRank = {
        rank: idx + 1,
        ...userInList,
        trend: "neutral",
      };
    }
  }

  return {
    scope,
    period,
    dateAnchor: new Date(dateAnchor).toISOString(),
    rankings,
    userRank,
    totalParticipants: users.length,
  };
};

/**
 * Send a gift to a user on the leaderboard
 */
const sendGift = async ({ senderId, receiverId }) => {
  if (senderId && senderId.toString() === receiverId.toString()) {
    throw new Error("You cannot send gifts to yourself");
  }

  const receiver = await User.findById(receiverId);
  if (!receiver) {
    throw new Error("Target user not found");
  }

  receiver.giftsCount = (receiver.giftsCount || 0) + 1;
  await receiver.save();

  return {
    receiverId: receiver._id.toString(),
    newGiftCount: receiver.giftsCount,
  };
};

/**
 * Generate weekly snapshot
 */
const generateWeeklySnapshots = async () => {
  const weekOf = new Date();
  weekOf.setHours(0, 0, 0, 0);

  const data = await getLeaderboard({ scope: "global", period: "weekly", limit: 100 });
  await LeaderboardSnapshot.create({
    period: "weekly",
    stream: "global",
    weekOf,
    rankings: data.rankings.map((r) => ({
      rank: r.rank,
      user: r.userId,
      userName: r.name,
      avatar: r.avatar,
      xp: r.rawMinutes,
    })),
  });
};

/**
 * Reset weekly XP
 */
const resetWeeklyXP = async () => {
  await User.updateMany({}, { $set: { "xp.weekly": 0 } });
};

module.exports = {
  getLeaderboard,
  sendGift,
  generateWeeklySnapshots,
  resetWeeklyXP,
};
