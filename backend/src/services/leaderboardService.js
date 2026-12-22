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
 * Ensure 3 test users exist in MongoDB for immediate leaderboard & gift testing (test environment only)
 */
const ensureTestUsers = async () => {
  if (process.env.NODE_ENV !== "test") return;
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
  if (process.env.NODE_ENV === "test") {
    await ensureTestUsers();
  }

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
          const viewer = await User.findById(currentUserId).select("name picture xp giftsCount").lean();
          return {
            ...cached,
            userRank: {
              rank: userRankInfo.rank,
              userId: currentUserId.toString(),
              name: viewer?.name,
              picture: viewer?.picture,
              xp: viewer?.xp?.total || 0,
              gifts: viewer?.giftsCount || 0,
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
  if (process.env.NODE_ENV !== "test") {
    query.email = { $not: /@StudyAlone\.test$/i };
  }

  // Handle Friends scope filter
  if (scope === "friends" && currentUserId) {
    const currentUserObj = await withSecondaryRead(
      User.findById(currentUserId).select("friends"),
    ).lean();
    const friendIds = currentUserObj?.friends || [];
    query._id = { $in: [...friendIds, currentUserId] };
  }

  const { start, end } = getUTCBounds(period, dateAnchor);

  // Fetch real registered Users from MongoDB
  const users = await withSecondaryRead(
    User.find(query).select(
      "name picture bio countryFlag giftsCount xp currentStreak friends createdAt studyProfile role",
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

  // Aggregate real focus session logs and session counts within date window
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
          sessionCount: { $sum: 1 },
        },
      },
    ]),
  );

  const sessionMap = new Map();
  const sessionCountMap = new Map();
  sessionAgg.forEach((item) => {
    sessionMap.set(item._id.toString(), Math.round(item.totalSeconds / 60));
    sessionCountMap.set(item._id.toString(), item.sessionCount || 0);
  });

  // Assemble real rankings data directly from verified database records
  const userRankingsData = users.map((u) => {
    const focusMinutes = sessionMap.get(u._id.toString()) || 0;
    const sessionCount = sessionCountMap.get(u._id.toString()) || 0;

    const defaultFlags = ["🇮🇳", "🇺🇸", "🇬🇧", "🇨🇦", "🇩🇪", "🇯🇵", "🇦🇺"];
    const flag = u.countryFlag || defaultFlags[Math.abs(u._id.toString().charCodeAt(0)) % defaultFlags.length];

    const stream = u.studyProfile?.stream
      ? u.studyProfile.stream.charAt(0).toUpperCase() + u.studyProfile.stream.slice(1)
      : "Engineering";

    return {
      userId: u._id.toString(),
      name: u.name || "Focus Learner",
      avatar: u.picture || "https://github.com/shadcn.png",
      picture: u.picture || "https://github.com/shadcn.png",
      flag,
      bio: u.bio || "Focusing on deep work & growth",
      rawMinutes: focusMinutes,
      focusedTime: formatDuration(focusMinutes),
      gifts: u.giftsCount || 0,
      xp: u.xp?.total || 0,
      sessions: sessionCount,
      stream,
      isHost: u.role === "admin",
    };
  });

  // Sort descending by real focus duration & total XP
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
    // The payload is shared by every viewer, so it must not carry this one's rank.
    leaderboardCacheService.setCachedPayload(cacheKey, { ...result, userRank: null }, 30).catch(() => {});
    leaderboardCacheService.seedUserScores(
      period,
      dateAnchor,
      userRankingsData.map((u) => ({ userId: u.userId, minutes: u.rawMinutes }))
    ).catch(() => {});
  }

  return result;
};

// Prices live here because the client is not trusted to state what a gift costs.
// Mirrors GIFTS_CATALOG in frontend SendGiftModal.tsx.
const GIFTS = {
  apple: { name: "Apple", emoji: "🍎", cost: 1 },
  bicycle: { name: "Bicycle", emoji: "🚲", cost: 1 },
  book: { name: "Book", emoji: "📖", cost: 1 },
  camera: { name: "Camera", emoji: "📷", cost: 1 },
  coffee: { name: "Coffee Cup", emoji: "☕️", cost: 1 },
  pizza: { name: "Pizza", emoji: "🍕", cost: 1 },
  bulb: { name: "Light Bulb", emoji: "💡", cost: 1 },
  headphones: { name: "Headphones", emoji: "🎧", cost: 1 },
  keep_going: { name: "Keep Going", emoji: "🔄", cost: 2 },
  goal_set: { name: "Goal Set", emoji: "🎯", cost: 3 },
  good_job: { name: "Good Job", emoji: "👍", cost: 3 },
  success: { name: "Success!", emoji: "⭐️", cost: 3 },
  study_time: { name: "Study Time", emoji: "📚", cost: 3 },
  take_break: { name: "Take A Break", emoji: "☕️", cost: 3 },
  almost_there: { name: "Almost There", emoji: "🔥", cost: 3 },
};

/**
 * Send a gift to a user on the leaderboard
 */
const sendGift = async ({ senderId, receiverId, giftId = "pizza" }) => {
  if (senderId.toString() === String(receiverId)) {
    throw new Error("You cannot send gifts to yourself");
  }
  if (!Object.hasOwn(GIFTS, giftId)) throw new Error("Unknown gift");
  if (!mongoose.isObjectIdOrHexString(receiverId) || !(await User.exists({ _id: receiverId }))) {
    throw new Error("Recipient not found");
  }
  const gift = GIFTS[giftId];

  // Balance check and deduction in one update, so parallel sends cannot overspend.
  const sender = await User.findOneAndUpdate(
    { _id: senderId, points: { $gte: gift.cost } },
    { $inc: { points: -gift.cost } },
    { returnDocument: "after" },
  );
  if (!sender) {
    throw new Error("You don't have enough coins to send this gift!");
  }

  const receiver = await User.findByIdAndUpdate(
    receiverId,
    {
      $inc: { giftsCount: 1 },
      $push: {
        receivedGifts: {
          giftId,
          giftName: gift.name,
          emoji: gift.emoji,
          cost: gift.cost,
          senderName: sender.name || "Peer",
          createdAt: new Date(),
        },
      },
    },
    { returnDocument: "after" },
  );

  return {
    receiverId: String(receiverId),
    newGiftCount: receiver?.giftsCount,
    receivedGifts: receiver?.receivedGifts,
    senderCoins: sender.points,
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
      focusMinutes = 0;
    }

    const receivedGifts = user.receivedGifts && user.receivedGifts.length > 0
      ? user.receivedGifts
      : [];

    const currentStreak = user.currentStreak ?? user.streak ?? 0;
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

  return null;
};

/**
 * Resolves the friend code shown in FriendsModal ("DS-" + last 6 characters of
 * the user id) to a user id.
 * shortcut: scans all ids, store an indexed code if the user base grows large.
 */
const findUserIdByFriendCode = async (code) => {
  const suffix = /^(?:DS-)?([0-9a-f]{6})$/i.exec(code)?.[1];
  if (!suffix) return null;
  const matches = await User.find({
    $expr: {
      $regexMatch: { input: { $toString: "$_id" }, regex: `${suffix.toLowerCase()}$` },
    },
  })
    .select("_id")
    .limit(2)
    .lean();
  // An ambiguous code must not befriend a stranger.
  return matches.length === 1 ? matches[0]._id.toString() : null;
};

/**
 * Toggle Add/Remove Friend. Accepts a user id, or a friend code, which only adds.
 */
const toggleFriend = async ({ currentUserId, targetUserId }) => {
  if (!currentUserId) throw new Error("Authentication required");

  const isUserId = mongoose.isObjectIdOrHexString(targetUserId);
  const targetId = isUserId ? targetUserId.toString() : await findUserIdByFriendCode(targetUserId);

  if (targetId === currentUserId.toString()) throw new Error("You cannot add yourself as a friend");

  if (isUserId) {
    const removed = await User.updateOne(
      { _id: currentUserId, friends: targetId },
      { $pull: { friends: targetId } },
    );
    if (removed.modifiedCount > 0) return { targetUserId: targetId, isFriend: false };
  }

  if (!targetId || !(await User.exists({ _id: targetId }))) throw new Error("User not found");
  await User.updateOne({ _id: currentUserId }, { $addToSet: { friends: targetId } });
  return { targetUserId: targetId, isFriend: true };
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
