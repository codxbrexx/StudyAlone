const mongoose = require("mongoose");
const User = require("../models/User");
const Session = require("../models/Session");
const WorkLog = require("../models/WorkLog");
const LeaderboardSnapshot = require("../models/LeaderboardSnapshot");
const leaderboardCacheService = require("./leaderboardCacheService");
const { withSecondaryRead } = require("../config/db");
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
          email: "mailinh@StudyAlone.test",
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
          email: "spoorthi@StudyAlone.test",
          password: "password123",
          picture: "https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=100&q=80",
          countryFlag: "🇮🇳",
          bio: "< Inspire > Focus Learner",
          giftsCount: 5,
          xp: { weekly: 200, monthly: 1100, total: 3100, level: 4 },
        },
        {
          name: "✨Sunshine✨",
          email: "sunshine@StudyAlone.test",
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

  const cacheKey = `${leaderboardCacheService.getKey(period, dateAnchor)}:${limit}`;
  if (scope === "global") {
    const cached = await leaderboardCacheService.getCachedPayload(cacheKey);
    if (cached) {
      if (currentUserId && !cached.userRank) {
        const userInList = cached.rankings.find((u) => u.userId === currentUserId.toString());
        if (userInList) {
          return {
            ...cached,
            userRank: userInList,
          };
        }
        const userRankInfo = await leaderboardCacheService.getUserRank(period, dateAnchor, currentUserId);
        if (userRankInfo) {
          return {
            ...cached,
            userRank: {
              rank: userRankInfo.rank,
              userId: currentUserId.toString(),
              rawMinutes: userRankInfo.rawMinutes,
              focusedTime: formatDuration(userRankInfo.rawMinutes),
              trend: "neutral",
            },
          };
        }
      }
      return cached;
    }
  }

  const query = { status: { $ne: "banned" } };

  // Handle Friends scope filter
  // Read/write segregation: this is a read-only lookup of the viewer's own
  // friends list, used only to narrow the leaderboard scope. It doesn't
  // follow a write in this flow, so a replica a few hundred ms behind the
  // primary is fine — and this endpoint is hit on every leaderboard load.
  if (scope === "friends" && currentUserId) {
    const currentUserObj = await withSecondaryRead(
      User.findById(currentUserId).select("friends"),
    ).lean();
    const friendIds = currentUserObj?.friends || [];
    query._id = { $in: [...friendIds, currentUserId] };
  }

  const { start, end } = getUTCBounds(period, dateAnchor);

  // Fetch registered Users from production MongoDB.
  // Read/write segregation: rendering a leaderboard never needs read-your-own-write
  // freshness, so this routes to a secondary replica to keep this
  // frequently-polled read off the primary's CPU budget.
  const users = await withSecondaryRead(
    User.find(query).select(
      "name picture bio countryFlag giftsCount xp currentStreak friends createdAt",
    ),
  ).lean();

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

  // Aggregate focus session logs within date window.
  // Read/write segregation: this scans potentially thousands of Session
  // documents per leaderboard render — exactly the read-heavy, tolerant-of-lag
  // workload secondaryPreferred exists for.
  const sessionAgg = await withSecondaryRead(
    Session.aggregate([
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
    ]),
  );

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

  const result = {
    scope,
    period,
    dateAnchor: new Date(dateAnchor).toISOString(),
    rankings,
    userRank,
    totalParticipants: users.length,
  };

  if (scope === "global") {
    leaderboardCacheService.setCachedPayload(cacheKey, result, 30).catch(() => {});
    leaderboardCacheService.seedUserScores(
      period,
      dateAnchor,
      userRankingsData.map((u) => ({ userId: u.userId, minutes: u.rawMinutes }))
    ).catch(() => {});
  }

  return result;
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

  // Deduct coins from sender if senderId exists
  let sender = null;
  if (senderId) {
    sender = await User.findById(senderId);
    if (sender) {
      const currentCoins = sender.points ?? 10;
      if (currentCoins < cost) {
        throw new Error("You don't have enough coins! Coins reset to 10 every week if used.");
      }
      sender.points = Math.max(0, currentCoins - cost);
      await sender.save();
    }
  }

  if (typeof receiverId === "string" && receiverId.startsWith("u_")) {
    return {
      receiverId,
      newGiftCount: 1,
      senderCoins: sender ? sender.points : 10,
    };
  }

  const receiver = await User.findById(receiverId);

  if (!receiver) {
    return {
      receiverId,
      newGiftCount: 1,
      senderCoins: sender ? sender.points : 10,
    };
  }

  receiver.giftsCount = (receiver.giftsCount || 0) + 1;
  receiver.receivedGifts = receiver.receivedGifts || [];
  receiver.receivedGifts.push({
    giftId,
    giftName,
    emoji,
    cost,
    senderName: sender?.name || "Peer",
    bgColor,
    createdAt: new Date(),
  });

  await receiver.save();

  return {
    receiverId: receiver._id.toString(),
    newGiftCount: receiver.giftsCount,
    receivedGifts: receiver.receivedGifts,
    senderCoins: sender ? sender.points : 10,
  };
};

/**
 * Fetch detailed User Profile with stats, XP, streak, heatmap, friend status, and gifts
 */
const getUserProfile = async (targetUserId, currentUserId) => {
  const effectiveUserId = targetUserId === "me" ? currentUserId : targetUserId;

  let isFriend = false;
  let currentUserObj = null;

  // Read/write segregation: viewing someone else's public profile is the
  // textbook "read-heavy, tolerates eventual consistency" case the spec
  // calls out by name — it never needs to observe the viewer's or the
  // target's own most recent write.
  if (currentUserId && effectiveUserId && currentUserId.toString() !== effectiveUserId.toString()) {
    currentUserObj = await withSecondaryRead(
      User.findById(currentUserId).select("friends"),
    ).lean();
    if (currentUserObj && currentUserObj.friends) {
      isFriend = currentUserObj.friends.some((fId) => fId.toString() === effectiveUserId.toString());
    }
  }

  let user = null;
  if (effectiveUserId && mongoose.Types.ObjectId.isValid(effectiveUserId)) {
    user = await withSecondaryRead(
      User.findById(effectiveUserId).select("-password"),
    ).lean();
  }

  if (!user && effectiveUserId && typeof effectiveUserId === "string" && effectiveUserId !== "me") {
    user = await withSecondaryRead(
      User.findOne({
        $or: [{ name: effectiveUserId }, { email: effectiveUserId }],
      }).select("-password"),
    ).lean();
  }

  if (user) {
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
    let thisWeekCount = 0;
    try {
      const userSessions = await withSecondaryRead(
        Session.find({ user: user._id, type: "focus" }),
      ).lean();
      completedFocusCount = userSessions.length;
      const totalFocusSecs = userSessions.reduce((acc, s) => acc + (s.duration || 0), 0);
      focusMinutes = Math.floor(totalFocusSecs / 60);

      const oneWeekAgo = new Date();
      oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);
      thisWeekCount = userSessions.filter(
        (s) => s.startTime && new Date(s.startTime) >= oneWeekAgo
      ).length;
    } catch {
      focusMinutes = Math.floor(totalXP * 1.5);
    }

    if (completedFocusCount === 0 && totalXP > 0) {
      focusMinutes = Math.floor(totalXP * 1.5);
      completedFocusCount = Math.max(1, Math.round(totalXP / 25));
      thisWeekCount = Math.max(1, Math.round((user.xp?.weekly || totalXP / 4) / 25));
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

    const currentStreak = user.currentStreak ?? user.streak ?? (user.xp?.weekly ? Math.min(7, Math.max(1, Math.floor(user.xp.weekly / 50))) : 1);
    const longestStreak = Math.max(currentStreak, user.longestStreak ?? currentStreak);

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
      totalXP: currentXp,
      xp: user.xp || { total: currentXp, level },
      nextLevelXp,
      xpToNext,
      isFriend,
      stats: {
        currentStreak,
        bestStreak: longestStreak,
        totalHours: focusMinutes > 0 ? formatDuration(focusMinutes) : "0m",
        pomodorosCompleted: completedFocusCount,
        thisWeekPomodoros: thisWeekCount,
        dailyAverage: focusMinutes > 0 ? formatDuration(Math.round(focusMinutes / 30)) : "0m",
      },
      giftsCount: user.giftsCount || receivedGifts.length,
      receivedGifts,
      points: user.points ?? 10,
      lastCoinResetDate: user.lastCoinResetDate,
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

/**
 * GET /api/leaderboard/hubs
 * Returns per-stream aggregate stats for the Campus Study Hubs feature:
 * - collectiveMinutes: total focus minutes (all users in stream, today)
 * - activeUsers: distinct users with at least one session today
 * - top: top 5 users by today's focus minutes in the stream
 */
const getHubStats = async () => {
  const STREAMS = ["engineering", "medical", "commerce", "competitive", "custom"];
  const GOALS = {
    engineering: 10000,
    medical: 8000,
    commerce: 6000,
    competitive: 12000,
    custom: 5000,
    global: 50000,
  };

  const todayStart = new Date();
  todayStart.setUTCHours(0, 0, 0, 0);
  const todayEnd = new Date();
  todayEnd.setUTCHours(23, 59, 59, 999);

  // Aggregate today's focus sessions joined with user stream data.
  // Read/write segregation: this scans EVERY user's sessions for the day —
  // the heaviest read in this file — for a Campus Hub display that is
  // already served through leaderboardCacheService's payload cache, so a
  // replica lagging by a second or two is invisible to users.
  const rawAgg = await withSecondaryRead(
    Session.aggregate([
      {
        $match: {
          type: "focus",
          completed: true,
          startTime: { $gte: todayStart, $lte: todayEnd },
        },
      },
      {
        $lookup: {
          from: "users",
          localField: "user",
          foreignField: "_id",
          as: "userDoc",
        },
      },
      { $unwind: "$userDoc" },
      {
        $group: {
          _id: {
            stream: { $ifNull: ["$userDoc.studyProfile.stream", "custom"] },
            user: "$user",
          },
          userMinutes: { $sum: { $divide: ["$duration", 60] } },
          userName: { $first: "$userDoc.name" },
          userPicture: { $first: "$userDoc.picture" },
          userXP: { $first: "$userDoc.xp.total" },
          userLevel: { $first: "$userDoc.xp.level" },
        },
      },
      {
        $group: {
          _id: "$_id.stream",
          collectiveMinutes: { $sum: { $ceil: "$userMinutes" } },
          activeUsers: { $sum: 1 },
          top: {
            $push: {
              userId: "$_id.user",
              name: "$userName",
              picture: "$userPicture",
              xp: "$userXP",
              level: "$userLevel",
              focusMinutes: { $ceil: "$userMinutes" },
            },
          },
        },
      },
    ]),
  );

  // Build a map from stream -> aggregated data
  const streamMap = {};
  for (const row of rawAgg) {
    const stream = row._id || "custom";
    // Sort top by focusMinutes desc and take top 5
    const top5 = (row.top || [])
      .sort((a, b) => b.focusMinutes - a.focusMinutes)
      .slice(0, 5)
      .map((u, idx) => ({ ...u, rank: idx + 1 }));

    streamMap[stream] = {
      stream,
      collectiveMinutes: Math.round(row.collectiveMinutes || 0),
      activeUsers: row.activeUsers || 0,
      goalMinutes: GOALS[stream] || 5000,
      top: top5,
    };
  }

  // Global rollup
  const globalMinutes = Object.values(streamMap).reduce(
    (acc, s) => acc + s.collectiveMinutes,
    0,
  );
  const globalActiveUsers = Object.values(streamMap).reduce(
    (acc, s) => acc + s.activeUsers,
    0,
  );

  // Ensure every stream key exists with at least zero data
  const result = STREAMS.map((stream) => ({
    stream,
    collectiveMinutes: 0,
    activeUsers: 0,
    goalMinutes: GOALS[stream] || 5000,
    top: [],
    ...(streamMap[stream] || {}),
  }));

  return {
    hubs: result,
    global: {
      stream: "global",
      collectiveMinutes: globalMinutes,
      activeUsers: globalActiveUsers,
      goalMinutes: GOALS.global,
    },
  };
};

module.exports = {
  getLeaderboard,
  sendGift,
  getUserProfile,
  toggleFriend,
  generateWeeklySnapshots,
  resetWeeklyXP,
  getHubStats,
};
