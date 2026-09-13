const ALL_BADGES = [
  {
    id: "first_focus",
    name: "First Focus",
    description: "Complete your first Pomodoro focus session",
    icon: "🎯",
    tier: "bronze",
    rarity: "common",
    category: "sessions",
    target: 1,
  },
  {
    id: "streak_7",
    name: "Week Warrior",
    description: "Maintain a 7-day focus streak",
    icon: "🔥",
    tier: "silver",
    rarity: "uncommon",
    category: "streaks",
    target: 7,
  },
  {
    id: "streak_30",
    name: "Month Master",
    description: "Maintain a 30-day focus streak",
    icon: "💎",
    tier: "gold",
    rarity: "rare",
    category: "streaks",
    target: 30,
  },
  {
    id: "streak_100",
    name: "Century Streak",
    description: "Keep an unbroken 100-day focus streak alive",
    icon: "🌟",
    tier: "platinum",
    rarity: "legendary",
    category: "streaks",
    target: 100,
  },
  {
    id: "room_social",
    name: "Social Studier",
    description: "Join your first live co-working focus room",
    icon: "👥",
    tier: "bronze",
    rarity: "common",
    category: "rooms",
    target: 1,
  },
  {
    id: "room_host",
    name: "Room Leader",
    description: "Host 5 public co-working focus rooms",
    icon: "👑",
    tier: "silver",
    rarity: "uncommon",
    category: "rooms",
    target: 5,
  },
  {
    id: "room_veteran",
    name: "Room Veteran",
    description: "Participate in 20 co-working study rooms",
    icon: "🏛️",
    tier: "gold",
    rarity: "rare",
    category: "rooms",
    target: 20,
  },
  {
    id: "xp_1000",
    name: "XP Collector",
    description: "Earn a total of 1,000 XP",
    icon: "⚡",
    tier: "silver",
    rarity: "uncommon",
    category: "xp",
    target: 1000,
  },
  {
    id: "xp_5000",
    name: "XP Grinder",
    description: "Accumulate 5,000 verified study XP",
    icon: "💪",
    tier: "gold",
    rarity: "rare",
    category: "xp",
    target: 5000,
  },
  {
    id: "xp_10000",
    name: "XP Legend",
    description: "Earn a total of 10,000 XP",
    icon: "🏆",
    tier: "platinum",
    rarity: "legendary",
    category: "xp",
    target: 10000,
  },
  {
    id: "leaderboard_top3",
    name: "Podium Finisher",
    description: "Finish in the weekly top 3 on the leaderboard",
    icon: "🥇",
    tier: "gold",
    rarity: "rare",
    category: "special",
    target: 3,
  },
  {
    id: "night_owl",
    name: "Night Owl",
    description: "Complete a focus session after 10:00 PM",
    icon: "🦉",
    tier: "bronze",
    rarity: "common",
    category: "special",
    target: 1,
  },
  {
    id: "early_bird",
    name: "Early Bird",
    description: "Complete a focus session before 7:00 AM",
    icon: "🌅",
    tier: "bronze",
    rarity: "common",
    category: "special",
    target: 1,
  },
  {
    id: "marathon",
    name: "Marathon Runner",
    description: "Accumulate 4+ hours of focus time in a single day",
    icon: "🏃",
    tier: "gold",
    rarity: "rare",
    category: "special",
    target: 240,
  },
  {
    id: "sessions_10",
    name: "Getting Started",
    description: "Complete 10 focused Pomodoro sessions",
    icon: "🌱",
    tier: "bronze",
    rarity: "common",
    category: "sessions",
    target: 10,
  },
  {
    id: "sessions_50",
    name: "Momentum Builder",
    description: "Complete 50 focused Pomodoro sessions",
    icon: "⚡",
    tier: "silver",
    rarity: "uncommon",
    category: "sessions",
    target: 50,
  },
  {
    id: "centurion",
    name: "Centurion (100 Sessions)",
    description: "Complete 100 Pomodoro sessions",
    icon: "💯",
    tier: "gold",
    rarity: "rare",
    category: "sessions",
    target: 100,
  },
  {
    id: "sessions_500",
    name: "Focus Sage",
    description: "Complete 500 lifetime focus sessions",
    icon: "🏯",
    tier: "platinum",
    rarity: "epic",
    category: "sessions",
    target: 500,
  },
  {
    id: "level_5",
    name: "Dedicated Scholar",
    description: "Climb the ranks to reach Level 5 (Dedicated)",
    icon: "🎓",
    tier: "silver",
    rarity: "uncommon",
    category: "milestones",
    target: 5,
  },
  {
    id: "level_10",
    name: "Vanguard",
    description: "Ascend to Level 10 — legendary dedication",
    icon: "👑",
    tier: "platinum",
    rarity: "legendary",
    category: "milestones",
    target: 10,
  },
  {
    id: "consistency_master",
    name: "Consistency Master",
    description: "Sustain streaks and hit high-level discipline",
    icon: "💎",
    tier: "platinum",
    rarity: "epic",
    category: "milestones",
    target: 30,
  },
];

/**
 * Check user eligibility for badges and return array of newly unlocked badges
 */
function evaluateUserBadges(user, sessionContext = {}) {
  const newlyEarnedBadges = [];

  const existingBadgeIds = new Set(user.earnedBadges ? user.earnedBadges.map((b) => b.id) : []);

  const tryAward = (badgeId) => {
    if (existingBadgeIds.has(badgeId)) return;
    const badgeDef = ALL_BADGES.find((b) => b.id === badgeId);
    if (!badgeDef) return;

    const newBadge = {
      id: badgeDef.id,
      name: badgeDef.name,
      icon: badgeDef.icon,
      tier: badgeDef.tier,
      rarity: badgeDef.rarity,
      earnedAt: new Date(),
    };

    user.earnedBadges = user.earnedBadges || [];
    user.earnedBadges.push(newBadge);

    user.badges = user.badges || [];
    if (!user.badges.includes(badgeId)) {
      user.badges.push(badgeId);
    }

    existingBadgeIds.add(badgeId);
    newlyEarnedBadges.push(newBadge);
  };

  const totalXP = user.xp?.total || 0;
  const userLevel = user.xp?.level || 1;
  const streak = user.currentStreak || 0;
  const roomsJoined = user.roomsJoined || 0;

  // XP triggers
  if (totalXP >= 10) tryAward("first_focus");
  if (totalXP >= 1000) tryAward("xp_1000");
  if (totalXP >= 5000) tryAward("xp_5000");
  if (totalXP >= 10000) tryAward("xp_10000");

  // Streak triggers
  if (streak >= 7) tryAward("streak_7");
  if (streak >= 30) tryAward("streak_30");
  if (streak >= 100) tryAward("streak_100");
  if (streak >= 60 || (streak >= 30 && user.longestStreak >= 60)) {
    tryAward("consistency_master");
  }

  // Social triggers
  // Level triggers
  if (userLevel >= 5) tryAward("level_5");
  if (userLevel >= 10) tryAward("level_10");

  // Social / Room triggers
  if (roomsJoined >= 1) tryAward("room_social");
  if (roomsJoined >= 20) tryAward("room_veteran");
  if (sessionContext.roomsHosted >= 5) tryAward("room_host");

  // Session time triggers
  if (sessionContext.sessionHour !== undefined) {
    if (sessionContext.sessionHour >= 22 || sessionContext.sessionHour < 4) {
      tryAward("night_owl");
    }
    if (sessionContext.sessionHour >= 4 && sessionContext.sessionHour < 7) {
      tryAward("early_bird");
    }
  }

  // Session stats triggers
  // Session count triggers
  const totalSessions = sessionContext.totalPomodoroCount || 0;
  if (totalSessions >= 10) tryAward("sessions_10");
  if (totalSessions >= 50) tryAward("sessions_50");
  if (totalSessions >= 100) tryAward("centurion");
  if (totalSessions >= 500) tryAward("sessions_500");

  // Daily focus minutes
  if (sessionContext.dailyFocusMinutes >= 240) tryAward("marathon");
  if (sessionContext.totalPomodoroCount >= 100) tryAward("centurion");

  // Leaderboard ranking
  if (
    (sessionContext.leaderboardRank && sessionContext.leaderboardRank <= 3) ||
    (user.leaderboardRank && user.leaderboardRank <= 3)
  ) {
    tryAward("leaderboard_top3");
  }

  return newlyEarnedBadges;
}

module.exports = {
  ALL_BADGES,
  evaluateUserBadges,
};
