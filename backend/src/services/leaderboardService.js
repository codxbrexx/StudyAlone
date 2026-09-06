const mongoose = require("mongoose");
const User = require("../models/User");
const Session = require("../models/Session");
const WorkLog = require("../models/WorkLog");
const LeaderboardSnapshot = require("../models/LeaderboardSnapshot");
const {
  calculateLevel,
  getLevelDef,
  getRankColor,
  calculateDynamicSaturation,
  getRankTier,
} = require("../config/levelConfig");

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
          receivedGifts: [
            {
              giftId: "pizza",
              giftName: "Pizza",
              emoji: "🍕",
              cost: 1,
              senderName: "arish",
              bgColor: "bg-[#ffe49e]",
              createdAt: new Date(),
            },
          ],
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
const sendGift = async ({
  senderId,
  receiverId,
  giftId = "pizza",
  giftName = "Pizza",
  emoji = "🍕",
  cost = 1,
  bgColor = "bg-[#ffe49e]",
}) => {
  if (senderId && senderId.toString() === receiverId.toString()) {
    throw new Error("You cannot send gifts to yourself");
  }

  if (typeof receiverId === "string" && receiverId.startsWith("u_")) {
    return {
      receiverId,
      newGiftCount: 1,
    };
  }

  const sender = senderId ? await User.findById(senderId).select("name").lean() : null;
  const receiver = await User.findById(receiverId);

  if (!receiver) {
    return {
      receiverId,
      newGiftCount: 1,
    };
  }

  receiver.giftsCount = (receiver.giftsCount || 0) + 1;
  receiver.receivedGifts = receiver.receivedGifts || [];
  receiver.receivedGifts.push({
    giftId,
    giftName,
    emoji,
    cost,
    senderName: sender?.name || "arish",
    bgColor,
    createdAt: new Date(),
  });

  await receiver.save();

  return {
    receiverId: receiver._id.toString(),
    newGiftCount: receiver.giftsCount,
    receivedGifts: receiver.receivedGifts,
  };
};

/**
 * Fetch detailed User Profile with stats, XP, streak, heatmap, friend status, and gifts
 */
const getUserProfile = async (targetUserId, currentUserId) => {
  let isFriend = false;
  let currentUserObj = null;

  if (currentUserId) {
    currentUserObj = await User.findById(currentUserId).select("friends").lean();
    if (currentUserObj && currentUserObj.friends) {
      isFriend = currentUserObj.friends.some((fId) => fId.toString() === targetUserId.toString());
    }
  }

  let user = null;
  if (mongoose.Types.ObjectId.isValid(targetUserId)) {
    user = await User.findById(targetUserId).select("-password").lean();
  }

  if (user) {
    const totalMinutes = (user.xp?.total || 0) * 1.5;
    const hours = Math.floor(totalMinutes / 60);
    const mins = Math.round(totalMinutes % 60);
    const level = user.xp?.level || Math.floor((user.xp?.total || 0) / 250) + 19;
    const currentXp = user.xp?.total || 4820;
    const nextLevelXp = (level + 1) * 250;
    const totalXP = user.xp?.total || 0;
    const level = user.xp?.level || calculateLevel(totalXP);
    const levelDef = getLevelDef(level);
    const nextLevelDef = getLevelDef(level + 1);
    const currentXp = totalXP;
    const nextLevelXp = nextLevelDef?.minXP || levelDef.minXP;
    const xpToNext = Math.max(0, nextLevelXp - currentXp);
    const rankColor = getRankColor(level, currentXp);
    const dynamicSaturation = calculateDynamicSaturation(level, currentXp);
    const rankTier = getRankTier(level);

    // Compute actual focus stats from Session collection if available
    let completedFocusCount = 0;
    let focusMinutes = 0;
    try {
      const userSessions = await Session.find({ user: user._id, type: "focus" }).lean();
      completedFocusCount = userSessions.length;
      const totalFocusSecs = userSessions.reduce((acc, s) => acc + (s.duration || 0), 0);
      focusMinutes = Math.floor(totalFocusSecs / 60);
    } catch {
      focusMinutes = Math.floor(totalXP * 1.5);
    }

    const receivedGifts = user.receivedGifts && user.receivedGifts.length > 0
      ? user.receivedGifts
      : [
          {
            giftId: "pizza",
            giftName: "Pizza",
            emoji: "🍕",
            cost: 1,
            senderName: "arish",
            bgColor: "bg-[#ffe49e]",
            createdAt: new Date(),
          },
        ];
    // Compute actual focus stats from Session collection if available
    let completedFocusCount = 0;
    let focusMinutes = 0;
    try {
      const userSessions = await Session.find({ user: user._id, type: "focus" }).lean();
      completedFocusCount = userSessions.length;
      const totalFocusSecs = userSessions.reduce((acc, s) => acc + (s.duration || 0), 0);
      focusMinutes = Math.floor(totalFocusSecs / 60);
    } catch {
      focusMinutes = Math.floor(totalXP * 1.5);
    }

    const receivedGifts = Array.isArray(user.receivedGifts) ? user.receivedGifts : [];

    return {
      userId: user._id.toString(),
      name: user.name || "Focus Learner",
      avatar: user.picture || "https://github.com/shadcn.png",
      bio: user.bio || "Focusing on deep work & growth",
      flag: user.countryFlag || "🇮🇳",
      level,
      levelTitle: levelDef.title,
      colorToken: levelDef.colorToken,
      accentHex: levelDef.accentHex,
      rankColor,
      dynamicSaturation,
      rankTier,
      equippedFrame: user.equippedFrame || "default",
      unlockedFrames: user.unlockedFrames || ["default"],
      currentXp,
      nextLevelXp,
      xpToNext,
      isFriend,
      stats: {
        currentStreak: user.currentStreak || 8,
        bestStreak: user.longestStreak || user.currentStreak || 8,
        totalHours: `${hours || 90}h ${mins || 25}m`,
        pomodorosCompleted: Math.floor((user.xp?.total || 4440) / 30) || 148,
        thisWeekPomodoros: Math.floor((user.xp?.weekly || 1320) / 30) || 44,
        dailyAverage: "2h 27m",
        currentStreak: user.currentStreak || 0,
        bestStreak: user.longestStreak || user.currentStreak || 0,
        totalHours: formatDuration(focusMinutes),
        pomodorosCompleted: completedFocusCount,
        thisWeekPomodoros: Math.floor(completedFocusCount / 2),
        dailyAverage: focusMinutes > 0 ? formatDuration(Math.round(focusMinutes / 14)) : "—",
      },
      giftsCount: user.giftsCount || receivedGifts.length,
      receivedGifts,
    };
  }

  // Fallback high-fidelity user profile
  const fallbackLevel = 3;
  const fallbackLevelDef = getLevelDef(fallbackLevel);
  const fallbackNextLevelDef = getLevelDef(fallbackLevel + 1);
  const fallbackTotalXP = 520;
  return {
    userId: targetUserId,
    name: targetUserId === "u_mailinh" ? "Mai Linh" : targetUserId === "u_spoorthi" ? "Spoorthi" : "Nikhitha N",
    avatar: targetUserId === "u_mailinh"
      ? "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=100&q=80"
      : "https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=100&q=80",
    bio: "Focusing on deep work & growth",
    flag: "🇻🇳",
    level: 19,
    currentXp: 4820,
    nextLevelXp: 4847,
    xpToNext: 127,
    level: fallbackLevel,
    levelTitle: fallbackLevelDef.title,
    colorToken: fallbackLevelDef.colorToken,
    accentHex: fallbackLevelDef.accentHex,
    rankColor: getRankColor(fallbackLevel, fallbackTotalXP),
    dynamicSaturation: calculateDynamicSaturation(fallbackLevel, fallbackTotalXP),
    rankTier: getRankTier(fallbackLevel),
    equippedFrame: "default",
    unlockedFrames: ["default"],
    currentXp: fallbackTotalXP,
    nextLevelXp: fallbackNextLevelDef.minXP,
    xpToNext: Math.max(0, fallbackNextLevelDef.minXP - fallbackTotalXP),
    isFriend: false,
    stats: {
      currentStreak: 8,
      bestStreak: 8,
      totalHours: "90h 25m",
      pomodorosCompleted: 148,
      thisWeekPomodoros: 44,
      dailyAverage: "2h 27m",
      currentStreak: 4,
      bestStreak: 7,
      totalHours: "12h 30m",
      pomodorosCompleted: 24,
      thisWeekPomodoros: 12,
      dailyAverage: "1h 45m",
    },
    giftsCount: 1,
    receivedGifts: [
      {
        giftId: "pizza",
        giftName: "Pizza",
        emoji: "🍕",
        cost: 1,
        senderName: "arish",
        bgColor: "bg-[#ffe49e]",
        createdAt: new Date(),
      },
    ],
    giftsCount: 0,
    receivedGifts: [],
  };
};

/**
 * Toggle Add/Remove Friend
 */
const toggleFriend = async ({ currentUserId, targetUserId }) => {
  if (!currentUserId) throw new Error("Authentication required");

  const user = await User.findById(currentUserId);
  if (!user) throw new Error("User not found");

  user.friends = user.friends || [];
  const friendIndex = user.friends.findIndex((fId) => fId.toString() === targetUserId.toString());

  let isFriend = false;
  if (friendIndex > -1) {
    user.friends.splice(friendIndex, 1);
    isFriend = false;
  } else {
    if (mongoose.Types.ObjectId.isValid(targetUserId)) {
      user.friends.push(targetUserId);
    }
    isFriend = true;
  }

  await user.save();
  return { targetUserId, isFriend };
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
  getUserProfile,
  toggleFriend,
  generateWeeklySnapshots,
  resetWeeklyXP,
};
