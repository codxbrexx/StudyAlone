const asyncHandler = require("express-async-handler");
const User = require("../models/User");
const { ALL_BADGES } = require("../services/badgeService");
const {
  calculateLevel,
  getLevelDef,
  getXPForLevel,
  calculateDynamicSaturation,
  getRankColor,
  activateStreakShield,
} = require("../services/xpService");
const {
  ALL_FRAMES,
  isFrameUnlocked,
  getFrameOfTheDay,
} = require("../config/frameConfig");
const { ANTI_ABUSE_CONFIG } = require("../config/xpEvents");

// @desc    Get user XP and gamification summary
// @route   GET /api/xp/me
// @access  Private
const getXpSummary = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).select(
    "xp points currentStreak longestStreak streakShield earnedBadges badges equippedFrame unlockedFrames"
  );

  if (!user) {
    res.status(404);
    throw new Error("User not found");
  }

  const totalXP = user.xp?.total || 0;
  const currentLevel = user.xp?.level || calculateLevel(totalXP);
  const currentLevelDef = getLevelDef(currentLevel);
  const nextLevelDef = getLevelDef(currentLevel + 1);

  const currentLevelXPThreshold = currentLevelDef.minXP;
  const nextLevelXPThreshold = nextLevelDef.minXP;
  const levelXPProgress = Math.max(0, totalXP - currentLevelXPThreshold);
  const levelXPRequired = Math.max(1, nextLevelXPThreshold - currentLevelXPThreshold);
  const progressPercent = Math.min(100, Math.round((levelXPProgress / levelXPRequired) * 100));

  const saturation = calculateDynamicSaturation(currentLevel, totalXP);
  const rankColor = getRankColor(currentLevel, totalXP);

  const todayStr = new Date().toISOString().split("T")[0];
  const dailyXP = user.xp?.lastDailyDate === todayStr ? (user.xp?.daily || 0) : 0;

  res.status(200).json({
    totalXP,
    dailyXP,
    dailyXPCap: ANTI_ABUSE_CONFIG.MAX_DAILY_XP,
    weeklyXP: user.xp?.weekly || 0,
    monthlyXP: user.xp?.monthly || 0,
    level: currentLevel,
    levelTitle: currentLevelDef.title,
    colorToken: currentLevelDef.colorToken,
    accentHex: currentLevelDef.accentHex,
    rankTier: currentLevelDef.rankTier || "gray",
    saturation,
    rankColor,
    currentLevelXPThreshold,
    nextLevelXPThreshold,
    progressPercent,
    currentStreak: user.currentStreak || 0,
    longestStreak: user.longestStreak || 0,
    streakShield: user.streakShield || { active: false },
    equippedFrame: user.equippedFrame || "default",
    unlockedFrames: user.unlockedFrames || ["default"],
    earnedBadgesCount: user.earnedBadges?.length || 0,
    totalBadgesCount: ALL_BADGES.length,
  });
});

// @desc    Get user badge shelf
// @route   GET /api/xp/badges
// @access  Private
const getBadges = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).select(
    "earnedBadges badges currentStreak longestStreak xp roomsJoined"
  );
  const earnedMap = new Map();

  if (user && user.earnedBadges) {
    user.earnedBadges.forEach((b) => {
      earnedMap.set(b.id, b);
    });
  }

  const badgeShelf = ALL_BADGES.map((badge) => {
    const earned = earnedMap.get(badge.id);
    let currentProgress = 0;
    const target = badge.target || 1;

    if (earned) {
      currentProgress = target;
    } else {
      if (badge.category === "streaks") {
        currentProgress = user?.currentStreak || 0;
      } else if (badge.category === "xp") {
        currentProgress = user?.xp?.total || 0;
      } else if (badge.category === "rooms") {
        currentProgress = user?.roomsJoined || 0;
      } else if (badge.category === "milestones") {
        if (badge.id === "consistency_master") {
          currentProgress = Math.max(user?.longestStreak || 0, user?.currentStreak || 0);
        } else {
          currentProgress = user?.xp?.level || 1;
        }
      } else {
        currentProgress = 0;
      }
    }

    return {
      ...badge,
      unlocked: !!earned,
      earnedAt: earned ? earned.earnedAt : null,
      progress: {
        current: Math.min(currentProgress, target),
        target,
        percentage: Math.min(100, Math.round((currentProgress / target) * 100)),
      },
    };
  });

  res.status(200).json(badgeShelf);
});

// @desc    Activate a streak shield
// @route   POST /api/xp/streak-shield
// @access  Private
const toggleStreakShield = asyncHandler(async (req, res) => {
  const streakShield = await activateStreakShield(req.user._id);
  res.status(200).json({
    message: "Streak shield activated successfully!",
    streakShield,
  });
});

// @desc    Get deterministic Frame of the Day
// @route   GET /api/xp/frame-of-day
// @access  Private
const getFrameOfTheDayController = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).select(
    "xp earnedBadges badges equippedFrame unlockedFrames"
  );

  const frame = getFrameOfTheDay();
  const unlocked = user ? isFrameUnlocked(frame, user) : false;
  const isEquipped = user?.equippedFrame === frame.id;

  res.status(200).json({
    frame,
    isUnlocked: unlocked,
    isEquipped,
  });
});

// @desc    Get all profile frames and user unlock status
// @route   GET /api/xp/frames
// @access  Private
const getFrames = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).select(
    "xp earnedBadges badges equippedFrame unlockedFrames"
  );

  const frames = ALL_FRAMES.map((f) => ({
    ...f,
    unlocked: user ? isFrameUnlocked(f, user) : f.id === "default",
    isEquipped: user?.equippedFrame === f.id,
  }));

  res.status(200).json({
    equippedFrame: user?.equippedFrame || "default",
    frames,
  });
});

// @desc    Equip a profile frame
// @route   POST /api/xp/frame/equip
// @access  Private
const equipFrame = asyncHandler(async (req, res) => {
  const { frameId } = req.body;
  const frame = ALL_FRAMES.find((f) => f.id === frameId);

  if (!frame) {
    res.status(404);
    throw new Error("Frame not found");
  }

  const user = await User.findById(req.user._id);
  if (!user) {
    res.status(404);
    throw new Error("User not found");
  }

  const unlocked = isFrameUnlocked(frame, user);
  if (!unlocked) {
    res.status(403);
    throw new Error(`Frame "${frame.name}" is locked. Complete requirement: ${frame.description}`);
  }

  user.equippedFrame = frame.id;
  if (!user.unlockedFrames.includes(frame.id)) {
    user.unlockedFrames.push(frame.id);
  }
  await user.save();

  res.status(200).json({
    message: `Equipped ${frame.name} frame successfully!`,
    equippedFrame: user.equippedFrame,
  });
});

module.exports = {
  getXpSummary,
  getBadges,
  toggleStreakShield,
  getFrameOfTheDayController,
  getFrames,
  equipFrame,
};
