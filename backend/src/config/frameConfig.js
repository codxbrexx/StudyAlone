/**
 * Profile Frame Configuration
 * Frames are decorative cosmetics displayed around user avatars.
 */

const ALL_FRAMES = [
  {
    id: "default",
    name: "Standard Ring",
    description: "The classic minimalist StudyAlone avatar ring.",
    requirementType: "default",
    requirementValue: null,
    previewClass: "border-white/20",
    tier: "common",
  },
  {
    id: "starter",
    name: "Starter Horizon",
    description: "Awarded to scholars who reach Level 2 (Starter).",
    requirementType: "level",
    requirementValue: 2,
    previewClass: "border-blue-400/60 shadow-[0_0_12px_rgba(96,165,250,0.4)]",
    tier: "common",
  },
  {
    id: "focus_ring",
    name: "Focus Ring",
    description: "Unlocked by earning the Centurion badge (100 Pomodoro sessions).",
    requirementType: "badge",
    requirementValue: "centurion",
    previewClass: "border-teal-400/70 shadow-[0_0_15px_rgba(45,212,191,0.45)]",
    tier: "rare",
  },
  {
    id: "streak_halo",
    name: "Streak Halo",
    description: "Awarded for keeping a 30-day continuous study streak alive.",
    requirementType: "badge",
    requirementValue: "streak_30",
    previewClass: "border-amber-400/80 shadow-[0_0_18px_rgba(251,191,36,0.5)]",
    tier: "epic",
  },
  {
    id: "room_builder",
    name: "Room Leader",
    description: "Awarded for hosting 5 public co-working study rooms.",
    requirementType: "badge",
    requirementValue: "room_host",
    previewClass: "border-purple-400/80 shadow-[0_0_15px_rgba(192,132,252,0.45)]",
    tier: "rare",
  },
  {
    id: "night_glow",
    name: "Night Owl Aura",
    description: "Awarded to nocturnal scholars who focus deep past 10:00 PM.",
    requirementType: "badge",
    requirementValue: "night_owl",
    previewClass: "border-indigo-400/80 shadow-[0_0_15px_rgba(129,140,248,0.5)]",
    tier: "uncommon",
  },
  {
    id: "marathon_flame",
    name: "Marathon Flame",
    description: "Awarded for racking up 4+ hours of pure focused study in a day.",
    requirementType: "badge",
    requirementValue: "marathon",
    previewClass: "border-rose-400/80 shadow-[0_0_18px_rgba(251,113,133,0.5)]",
    tier: "epic",
  },
  {
    id: "elite_aura",
    name: "Elite Aura",
    description: "Attained only by scholars who achieve Level 9 (Elite).",
    requirementType: "level",
    requirementValue: 9,
    previewClass: "border-orange-400 shadow-[0_0_20px_rgba(251,146,60,0.6)]",
    tier: "epic",
  },
  {
    id: "vanguard_crown",
    name: "Vanguard Crown",
    description: "The crown of mastery awarded upon reaching Level 10 (Vanguard).",
    requirementType: "level",
    requirementValue: 10,
    previewClass: "border-pink-400 shadow-[0_0_22px_rgba(244,114,182,0.65)]",
    tier: "legendary",
  },
  {
    id: "legendary_crest",
    name: "Legendary Crest",
    description: "Achieved by crossing 10,000 total verified study XP.",
    requirementType: "badge",
    requirementValue: "xp_10000",
    previewClass: "border-amber-300 shadow-[0_0_25px_rgba(252,211,77,0.7)]",
    tier: "legendary",
  },
];

/**
 * Check whether a user has unlocked a frame based on their state
 */
function isFrameUnlocked(frame, user) {
  if (!frame || frame.requirementType === "default") return true;

  // Check manual unlocked list
  if (user.unlockedFrames && user.unlockedFrames.includes(frame.id)) return true;

  if (frame.requirementType === "level") {
    const userLevel = user.xp?.level || 1;
    return userLevel >= frame.requirementValue;
  }

  if (frame.requirementType === "badge") {
    const badgeIds = new Set(user.earnedBadges ? user.earnedBadges.map((b) => b.id) : user.badges || []);
    return badgeIds.has(frame.requirementValue);
  }

  return false;
}

/**
 * Deterministic Frame of the Day based on day of the year
 */
function getFrameOfTheDay(dayOfYear = null) {
  if (dayOfYear === null) {
    const now = new Date();
    const start = new Date(now.getFullYear(), 0, 0);
    const diff = now - start;
    const oneDay = 1000 * 60 * 60 * 24;
    dayOfYear = Math.floor(diff / oneDay);
  }
  // Exclude default from frame of the day rotation so it's always an interesting cosmetic
  const eligible = ALL_FRAMES.filter((f) => f.id !== "default");
  const index = dayOfYear % eligible.length;
  return eligible[index];
}

module.exports = {
  ALL_FRAMES,
  isFrameUnlocked,
  getFrameOfTheDay,
};

