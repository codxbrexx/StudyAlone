/**
 * Centralized Level Configuration for StudyAlone
 * Hard exponential curve: Level 10 takes ~100 days of consistent daily study;
 * Level 15 takes ~15+ months of daily use.
 */

const LEVEL_CONFIG = [
  // Tier 1: Gray (Starter / Newcomer)
  { level: 1,  minXP: 0,     title: "Newcomer",     colorToken: "level-newcomer",   rankTier: "gray",   hue: 215, baseSat: 15, lightness: 65, accentHex: "#9CA3AF" },
  { level: 2,  minXP: 150,   title: "Starter",      colorToken: "level-starter",    rankTier: "gray",   hue: 215, baseSat: 30, lightness: 75, accentHex: "#CBD5E1" },

  // Tier 2: Green (Beginning / Focused)
  { level: 3,  minXP: 400,   title: "Focused",      colorToken: "level-focused",    rankTier: "green",  hue: 145, baseSat: 55, lightness: 65, accentHex: "#6EE7B7" },
  { level: 4,  minXP: 800,   title: "Consistent",   colorToken: "level-consistent", rankTier: "green",  hue: 142, baseSat: 80, lightness: 55, accentHex: "#22C55E" },

  // Tier 3: Blue (Dedicated / Disciplined)
  { level: 5,  minXP: 1400,  title: "Dedicated",    colorToken: "level-dedicated",  rankTier: "blue",   hue: 215, baseSat: 65, lightness: 65, accentHex: "#60A5FA" },
  { level: 6,  minXP: 2200,  title: "Disciplined",  colorToken: "level-disciplined",rankTier: "blue",   hue: 220, baseSat: 90, lightness: 60, accentHex: "#3B82F6" },

  // Tier 4: Purple (Deep Worker / Focus Master / Elite)
  { level: 7,  minXP: 3300,  title: "Deep Worker",  colorToken: "level-deepworker", rankTier: "purple", hue: 270, baseSat: 60, lightness: 70, accentHex: "#C084FC" },
  { level: 8,  minXP: 4700,  title: "Focus Master", colorToken: "level-focusmaster",rankTier: "purple", hue: 272, baseSat: 80, lightness: 65, accentHex: "#A855F7" },
  { level: 9,  minXP: 6500,  title: "Elite",        colorToken: "level-elite",      rankTier: "purple", hue: 275, baseSat: 95, lightness: 62, accentHex: "#9333EA" },

  // Tier 5: Yellow (Vanguard / Prestige I / Prestige II)
  { level: 10, minXP: 9000,  title: "Vanguard",     colorToken: "level-vanguard",   rankTier: "yellow", hue: 50,  baseSat: 75, lightness: 65, accentHex: "#FDE047" },
  { level: 11, minXP: 12500, title: "Prestige I",   colorToken: "level-prestige1",  rankTier: "yellow", hue: 45,  baseSat: 90, lightness: 55, accentHex: "#FACC15" },
  { level: 12, minXP: 17000, title: "Prestige II",  colorToken: "level-prestige2",  rankTier: "yellow", hue: 40,  baseSat: 100,lightness: 50, accentHex: "#EAB308" },

  // Tier 6: Red (Prestige III / Prestige IV / Prestige V)
  { level: 13, minXP: 23000, title: "Prestige III", colorToken: "level-prestige3",  rankTier: "red",    hue: 350, baseSat: 75, lightness: 65, accentHex: "#FB7185" },
  { level: 14, minXP: 31000, title: "Prestige IV",  colorToken: "level-prestige4",  rankTier: "red",    hue: 350, baseSat: 90, lightness: 58, accentHex: "#F43F5E" },
  { level: 15, minXP: 42000, title: "Prestige V",   colorToken: "level-prestige5",  rankTier: "red",    hue: 0,   baseSat: 100,lightness: 55, accentHex: "#EF4444" },
];

function calculateLevel(totalXP) {
  if (!totalXP || totalXP <= 0) return 1;
  let current = LEVEL_CONFIG[0];
  for (const def of LEVEL_CONFIG) {
    if (totalXP >= def.minXP) {
      current = def;
    } else {
      break;
    }
  }
  return current.level;
}

function getLevelDef(level) {
  const num = Number(level) || 1;
  return LEVEL_CONFIG.find((d) => d.level === num) || LEVEL_CONFIG[LEVEL_CONFIG.length - 1];
}

function getXPForLevel(level) {
  const def = getLevelDef(level);
  return def ? def.minXP : 0;
}

/**
 * Calculates dynamic saturation based on XP progress within the current level.
 * Saturation scales upwards as the user approaches the next milestone.
 */
function calculateDynamicSaturation(level, currentXP) {
  const def = getLevelDef(level);
  if (!def) return 50;
  if (!currentXP || currentXP <= def.minXP) return def.baseSat;

  const nextDef = LEVEL_CONFIG.find((d) => d.level === def.level + 1);
  if (!nextDef) return Math.min(100, def.baseSat);

  const range = nextDef.minXP - def.minXP;
  if (range <= 0) return def.baseSat;

  const progress = Math.min(1, Math.max(0, (currentXP - def.minXP) / range));
  const maxSat = nextDef.rankTier === def.rankTier ? nextDef.baseSat : 100;
  const sat = def.baseSat + progress * (maxSat - def.baseSat);
  return Math.round(Math.min(100, Math.max(10, sat)));
}

/**
 * Generates an HSL string with dynamic saturation based on XP.
 */
function getRankColor(level, currentXP) {
  const def = getLevelDef(level);
  if (!def) return "#9CA3AF";
  if (currentXP === undefined || currentXP === null) {
    return def.accentHex;
  }
  const sat = calculateDynamicSaturation(level, currentXP);
  return `hsl(${def.hue}, ${sat}%, ${def.lightness}%)`;
}

function getRankTier(level) {
  const def = getLevelDef(level);
  return def ? def.rankTier : "gray";
}

module.exports = {
  LEVEL_CONFIG,
  calculateLevel,
  getLevelDef,
  getXPForLevel,
  calculateDynamicSaturation,
  getRankColor,
  getRankTier,
};

