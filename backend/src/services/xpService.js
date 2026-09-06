const User = require("../models/User");
const { evaluateUserBadges } = require("./badgeService");
const {
  LEVEL_CONFIG,
  calculateLevel,
  getLevelDef,
  getXPForLevel,
  calculateDynamicSaturation,
  getRankColor,
} = require("../config/levelConfig");
const { ALL_FRAMES, isFrameUnlocked } = require("../config/frameConfig");
const { ANTI_ABUSE_CONFIG } = require("../config/xpEvents");

/**
 * Award XP to a user and check for level upgrades, badges, and cosmetic frame unlocks
 */
async function awardXP(userId, amount, reason = "focus_session", sessionContext = {}) {
  const user = await User.findById(userId);
  if (!user) return null;

  if (!user.xp) {
    user.xp = { total: 0, weekly: 0, monthly: 0, level: 1 };
  }

  const previousLevel = user.xp.level || calculateLevel(user.xp.total);
  let totalAwarded = Math.max(0, Number(amount) || 0);

  // Anti-abuse daily XP protection (cap per day)
  const now = new Date();
  const todayStr = now.toISOString().split("T")[0];
  const lastFocusStr = user.lastFocusDate
    ? new Date(user.lastFocusDate).toISOString().split("T")[0]
    : null;

  // Streak logic
  if (lastFocusStr !== todayStr) {
    const yesterday = new Date();
    yesterday.setDate(now.getDate() - 1);
    const yesterdayStr = yesterday.toISOString().split("T")[0];

    if (lastFocusStr === yesterdayStr) {
      user.currentStreak += 1;
      user.currentStreak = Math.max(1, user.currentStreak || 1) + 1;
    } else if (!lastFocusStr) {
      user.currentStreak = 1;
    } else {
      // Streak broken — check if active shield is valid
      if (user.streakShield && user.streakShield.active && user.streakShield.expiresAt > now) {
        user.streakShield.active = false; // consume shield to save streak
      } else {
        user.currentStreak = 1; // streak reset
      }
    }

    user.lastFocusDate = now;
    if (user.currentStreak > user.longestStreak) {
      user.longestStreak = user.currentStreak;
    }
    user.longestStreak = Math.max(user.longestStreak || 1, user.currentStreak);

    // Milestone streak XP bonuses
    if (user.currentStreak === 7) totalAwarded += 50;
    if (user.currentStreak === 30) totalAwarded += 200;
  }

  user.xp.total += totalAwarded;
  user.xp.weekly += totalAwarded;
  user.xp.monthly += totalAwarded;
  user.points = (user.points || 0) + totalAwarded;

  const newLevel = calculateLevel(user.xp.total);
  const leveledUp = newLevel > previousLevel;
  user.xp.level = newLevel;

  // Badge evaluation
  const newlyEarnedBadges = evaluateUserBadges(user, {
    ...sessionContext,
    sessionHour: now.getHours(),
  });

  // Cosmetic Frame unlocks check
  user.unlockedFrames = user.unlockedFrames || ["default"];
  const newlyUnlockedFrames = [];
  ALL_FRAMES.forEach((frame) => {
    if (!user.unlockedFrames.includes(frame.id) && isFrameUnlocked(frame, user)) {
      user.unlockedFrames.push(frame.id);
      newlyUnlockedFrames.push(frame);
    }
  });

  await user.save();

  const currentLevelDef = getLevelDef(user.xp.level);

  return {
    user,
    xpEarned: totalAwarded,
    totalXP: user.xp.total,
    weeklyXP: user.xp.weekly,
    level: user.xp.level,
    levelTitle: currentLevelDef.title,
    colorToken: currentLevelDef.colorToken,
    accentHex: currentLevelDef.accentHex,
    rankTier: currentLevelDef.rankTier,
    dynamicSaturation: calculateDynamicSaturation(user.xp.level, user.xp.total),
    rankColor: getRankColor(user.xp.level, user.xp.total),
    leveledUp,
    newlyEarnedBadges,
    newlyUnlockedFrames,
    currentStreak: user.currentStreak,
    longestStreak: user.longestStreak,
  };
}

/**
 * Activate a streak shield for a user (valid for 7 days)
 */
async function activateStreakShield(userOrId) {
  let user = userOrId;
  if (!user || typeof user.save !== "function") {
    const id = user?._id || user;
    user = await User.findById(id);
  }
  if (!user) throw new Error("User not found");

  const expiresAt = new Date();
  expiresAt.setDate(expiresAt.getDate() + 7);

  user.streakShield = {
    active: true,
    expiresAt,
  };

  await user.save();
  return user.streakShield;
}

module.exports = {
  LEVEL_CONFIG,
  calculateLevel,
  getLevelDef,
  getXPForLevel,
  calculateDynamicSaturation,
  getRankColor,
  awardXP,
  activateStreakShield,
};
