/**
 * Frontend Level Progression Utility
 * Synchronized with backend levelConfig.js
 */

export interface LevelDefinition {
  level: number;
  minXP: number;
  title: string;
  name: string; // alias for title
  rankTier: 'gray' | 'green' | 'blue' | 'purple' | 'yellow' | 'red';
  hue: number;
  baseSat: number;
  lightness: number;
  colorToken: string;
  accentHex: string;
  textClass: string;
  color: string; // alias for textClass
  borderClass: string;
  border: string; // alias for borderClass
  bgClass: string;
  bg: string; // alias for bgClass
  gradient: string;
  minPoints: number;
  maxPoints: number;
}

export const LEVEL_CONFIG: readonly LevelDefinition[] = [
  // ── Tier 1: Gray (Starter / Newcomer) ──
  {
    level: 1,
    minXP: 0,
    minPoints: 0,
    maxPoints: 150,
    title: 'Newcomer',
    name: 'Newcomer',
    rankTier: 'gray',
    hue: 215,
    baseSat: 15,
    lightness: 65,
    colorToken: 'var(--level-newcomer)',
    accentHex: '#9CA3AF',
    textClass: 'text-gray-400',
    color: 'text-gray-400',
    borderClass: 'border-gray-400/40',
    border: 'border-gray-400/40',
    bgClass: 'bg-gray-400/10',
    bg: 'bg-gray-400/10',
    gradient: 'from-gray-500 to-slate-400',
  },
  {
    level: 2,
    minXP: 150,
    minPoints: 150,
    maxPoints: 400,
    title: 'Starter',
    name: 'Starter',
    rankTier: 'gray',
    hue: 215,
    baseSat: 30,
    lightness: 75,
    colorToken: 'var(--level-starter)',
    accentHex: '#CBD5E1',
    textClass: 'text-slate-300',
    color: 'text-slate-300',
    borderClass: 'border-slate-300/40',
    border: 'border-slate-300/40',
    bgClass: 'bg-slate-300/10',
    bg: 'bg-slate-300/10',
    gradient: 'from-slate-400 to-gray-300',
  },

  // ── Tier 2: Green (Beginning / Focused) ──
  {
    level: 3,
    minXP: 400,
    minPoints: 400,
    maxPoints: 800,
    title: 'Focused',
    name: 'Focused',
    rankTier: 'green',
    hue: 145,
    baseSat: 55,
    lightness: 65,
    colorToken: 'var(--level-focused)',
    accentHex: '#6EE7B7',
    textClass: 'text-emerald-300',
    color: 'text-emerald-300',
    borderClass: 'border-emerald-300/40',
    border: 'border-emerald-300/40',
    bgClass: 'bg-emerald-300/10',
    bg: 'bg-emerald-300/10',
    gradient: 'from-emerald-400 to-teal-300',
  },
  {
    level: 4,
    minXP: 800,
    minPoints: 800,
    maxPoints: 1400,
    title: 'Consistent',
    name: 'Consistent',
    rankTier: 'green',
    hue: 142,
    baseSat: 80,
    lightness: 55,
    colorToken: 'var(--level-consistent)',
    accentHex: '#22C55E',
    textClass: 'text-green-500',
    color: 'text-green-500',
    borderClass: 'border-green-500/40',
    border: 'border-green-500/40',
    bgClass: 'bg-green-500/10',
    bg: 'bg-green-500/10',
    gradient: 'from-green-500 to-emerald-500',
  },

  // ── Tier 3: Blue (Dedicated / Disciplined) ──
  {
    level: 5,
    minXP: 1400,
    minPoints: 1400,
    maxPoints: 2200,
    title: 'Dedicated',
    name: 'Dedicated',
    rankTier: 'blue',
    hue: 215,
    baseSat: 65,
    lightness: 65,
    colorToken: 'var(--level-dedicated)',
    accentHex: '#60A5FA',
    textClass: 'text-blue-400',
    color: 'text-blue-400',
    borderClass: 'border-blue-400/40',
    border: 'border-blue-400/40',
    bgClass: 'bg-blue-400/10',
    bg: 'bg-blue-400/10',
    gradient: 'from-blue-500 to-cyan-400',
  },
  {
    level: 6,
    minXP: 2200,
    minPoints: 2200,
    maxPoints: 3300,
    title: 'Disciplined',
    name: 'Disciplined',
    rankTier: 'blue',
    hue: 220,
    baseSat: 90,
    lightness: 60,
    colorToken: 'var(--level-disciplined)',
    accentHex: '#3B82F6',
    textClass: 'text-blue-500',
    color: 'text-blue-500',
    borderClass: 'border-blue-500/40',
    border: 'border-blue-500/40',
    bgClass: 'bg-blue-500/10',
    bg: 'bg-blue-500/10',
    gradient: 'from-blue-600 to-indigo-500',
  },

  // ── Tier 4: Purple (Deep Worker / Focus Master / Elite) ──
  {
    level: 7,
    minXP: 3300,
    minPoints: 3300,
    maxPoints: 4700,
    title: 'Deep Worker',
    name: 'Deep Worker',
    rankTier: 'purple',
    hue: 270,
    baseSat: 60,
    lightness: 70,
    colorToken: 'var(--level-deepworker)',
    accentHex: '#C084FC',
    textClass: 'text-purple-300',
    color: 'text-purple-300',
    borderClass: 'border-purple-300/40',
    border: 'border-purple-300/40',
    bgClass: 'bg-purple-300/10',
    bg: 'bg-purple-300/10',
    gradient: 'from-purple-400 to-violet-400',
  },
  {
    level: 8,
    minXP: 4700,
    minPoints: 4700,
    maxPoints: 6500,
    title: 'Focus Master',
    name: 'Focus Master',
    rankTier: 'purple',
    hue: 272,
    baseSat: 80,
    lightness: 65,
    colorToken: 'var(--level-focusmaster)',
    accentHex: '#A855F7',
    textClass: 'text-purple-400',
    color: 'text-purple-400',
    borderClass: 'border-purple-400/40',
    border: 'border-purple-400/40',
    bgClass: 'bg-purple-400/10',
    bg: 'bg-purple-400/10',
    gradient: 'from-purple-500 to-fuchsia-500',
  },
  {
    level: 9,
    minXP: 6500,
    minPoints: 6500,
    maxPoints: 9000,
    title: 'Elite',
    name: 'Elite',
    rankTier: 'purple',
    hue: 275,
    baseSat: 95,
    lightness: 62,
    colorToken: 'var(--level-elite)',
    accentHex: '#9333EA',
    textClass: 'text-purple-600',
    color: 'text-purple-600',
    borderClass: 'border-purple-600/40',
    border: 'border-purple-600/40',
    bgClass: 'bg-purple-600/10',
    bg: 'bg-purple-600/10',
    gradient: 'from-purple-600 to-pink-500',
  },

  // ── Tier 5: Yellow (Vanguard / Prestige I / Prestige II) ──
  {
    level: 10,
    minXP: 9000,
    minPoints: 9000,
    maxPoints: 12500,
    title: 'Vanguard',
    name: 'Vanguard',
    rankTier: 'yellow',
    hue: 50,
    baseSat: 75,
    lightness: 65,
    colorToken: 'var(--level-vanguard)',
    accentHex: '#FDE047',
    textClass: 'text-yellow-300',
    color: 'text-yellow-300',
    borderClass: 'border-yellow-300/40',
    border: 'border-yellow-300/40',
    bgClass: 'bg-yellow-300/10',
    bg: 'bg-yellow-300/10',
    gradient: 'from-yellow-400 to-amber-300',
  },
  {
    level: 11,
    minXP: 12500,
    minPoints: 12500,
    maxPoints: 17000,
    title: 'Prestige I',
    name: 'Prestige I',
    rankTier: 'yellow',
    hue: 45,
    baseSat: 90,
    lightness: 55,
    colorToken: 'var(--level-prestige1)',
    accentHex: '#FACC15',
    textClass: 'text-yellow-400',
    color: 'text-yellow-400',
    borderClass: 'border-yellow-400/40',
    border: 'border-yellow-400/40',
    bgClass: 'bg-yellow-400/10',
    bg: 'bg-yellow-400/10',
    gradient: 'from-yellow-500 to-amber-400',
  },
  {
    level: 12,
    minXP: 17000,
    minPoints: 17000,
    maxPoints: 23000,
    title: 'Prestige II',
    name: 'Prestige II',
    rankTier: 'yellow',
    hue: 40,
    baseSat: 100,
    lightness: 50,
    colorToken: 'var(--level-prestige2)',
    accentHex: '#EAB308',
    textClass: 'text-amber-500',
    color: 'text-amber-500',
    borderClass: 'border-amber-500/40',
    border: 'border-amber-500/40',
    bgClass: 'bg-amber-500/10',
    bg: 'bg-amber-500/10',
    gradient: 'from-amber-500 to-orange-400',
  },

  // ── Tier 6: Red (Prestige III / Prestige IV / Prestige V) ──
  {
    level: 13,
    minXP: 23000,
    minPoints: 23000,
    maxPoints: 31000,
    title: 'Prestige III',
    name: 'Prestige III',
    rankTier: 'red',
    hue: 350,
    baseSat: 75,
    lightness: 65,
    colorToken: 'var(--level-prestige3)',
    accentHex: '#FB7185',
    textClass: 'text-rose-400',
    color: 'text-rose-400',
    borderClass: 'border-rose-400/40',
    border: 'border-rose-400/40',
    bgClass: 'bg-rose-400/10',
    bg: 'bg-rose-400/10',
    gradient: 'from-rose-400 to-red-400',
  },
  {
    level: 14,
    minXP: 31000,
    minPoints: 31000,
    maxPoints: 42000,
    title: 'Prestige IV',
    name: 'Prestige IV',
    rankTier: 'red',
    hue: 350,
    baseSat: 90,
    lightness: 58,
    colorToken: 'var(--level-prestige4)',
    accentHex: '#F43F5E',
    textClass: 'text-rose-500',
    color: 'text-rose-500',
    borderClass: 'border-rose-500/40',
    border: 'border-rose-500/40',
    bgClass: 'bg-rose-500/10',
    bg: 'bg-rose-500/10',
    gradient: 'from-rose-500 to-red-600',
  },
  {
    level: 15,
    minXP: 42000,
    minPoints: 42000,
    maxPoints: 60000,
    title: 'Prestige V',
    name: 'Prestige V',
    rankTier: 'red',
    hue: 0,
    baseSat: 100,
    lightness: 55,
    colorToken: 'var(--level-prestige5)',
    accentHex: '#EF4444',
    textClass: 'text-red-500 animate-legendary-shimmer font-bold',
    color: 'text-red-500 animate-legendary-shimmer font-bold',
    borderClass: 'border-red-500/50',
    border: 'border-red-500/50',
    bgClass: 'bg-red-500/15',
    bg: 'bg-red-500/15',
    gradient: 'from-red-500 via-rose-500 to-amber-500',
  },
];

export function getLevelDef(level: number): LevelDefinition {
  const num = Math.floor(Number(level) || 1);
  return LEVEL_CONFIG.find((d) => d.level === num) || LEVEL_CONFIG[LEVEL_CONFIG.length - 1];
}

export function getLevelFromXP(totalXP: number): LevelDefinition {
  if (!totalXP || totalXP <= 0) return LEVEL_CONFIG[0];
  let current = LEVEL_CONFIG[0];
  for (const def of LEVEL_CONFIG) {
    if (totalXP >= def.minXP) {
      current = def;
    } else {
      break;
    }
  }
  return current;
}

export function getLevelInfo(points: number): LevelDefinition {
  return getLevelFromXP(points);
}

export function getNextLevelDef(currentLevel: number): LevelDefinition | null {
  const num = Math.floor(Number(currentLevel) || 1);
  return LEVEL_CONFIG.find((d) => d.level === num + 1) || null;
}

export function getProgressPercent(points: number): number {
  const current = getLevelFromXP(points);
  const next = getNextLevelDef(current.level);
  if (!next) return 100;
  const range = next.minXP - current.minXP;
  if (range <= 0) return 100;
  const progress = points - current.minXP;
  return Math.min(100, Math.max(0, Math.round((progress / range) * 100)));
}

/**
 * Calculates dynamic saturation based on XP progress within the current level.
 * Saturation scales upwards as the user approaches the next milestone.
 */
export function calculateDynamicSaturation(level: number, currentXP?: number): number {
  const def = getLevelDef(level);
  if (!def) return 50;
  if (currentXP === undefined || currentXP === null || currentXP <= def.minXP) return def.baseSat;

  const nextDef = getNextLevelDef(def.level);
  if (!nextDef) return Math.min(100, def.baseSat);

  const range = nextDef.minXP - def.minXP;
  if (range <= 0) return def.baseSat;

  const progress = Math.min(1, Math.max(0, (currentXP - def.minXP) / range));
  const maxSat = nextDef.rankTier === def.rankTier ? nextDef.baseSat : 100;
  const sat = def.baseSat + progress * (maxSat - def.baseSat);
  return Math.round(Math.min(100, Math.max(10, sat)));
}

/**
 * Generates an HSL or Hex color for a user's ranking name,
 * dynamically saturated according to their XP level progress.
 */
export function getRankColor(level: number, currentXP?: number): string {
  const def = getLevelDef(level);
  if (!def) return '#9CA3AF';
  if (currentXP === undefined || currentXP === null) {
    return def.accentHex;
  }
  const sat = calculateDynamicSaturation(level, currentXP);
  return `hsl(${def.hue}, ${sat}%, ${def.lightness}%)`;
}

/**
 * Returns the Rank Tier metadata for a given level (Gray, Green, Blue, Purple, Yellow, Red)
 */
export function getRankTier(level: number): {
  tier: 'gray' | 'green' | 'blue' | 'purple' | 'yellow' | 'red';
  name: string;
  color: string;
} {
  const def = getLevelDef(level);
  switch (def.rankTier) {
    case 'gray':
      return { tier: 'gray', name: 'Gray Rank', color: '#9CA3AF' };
    case 'green':
      return { tier: 'green', name: 'Green Rank', color: '#22C55E' };
    case 'blue':
      return { tier: 'blue', name: 'Blue Rank', color: '#3B82F6' };
    case 'purple':
      return { tier: 'purple', name: 'Purple Rank', color: '#A855F7' };
    case 'yellow':
      return { tier: 'yellow', name: 'Yellow Rank', color: '#EAB308' };
    case 'red':
      return { tier: 'red', name: 'Red Rank', color: '#EF4444' };
    default:
      return { tier: 'gray', name: 'Gray Rank', color: '#9CA3AF' };
  }
}
