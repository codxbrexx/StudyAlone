/**
 * Frontend Level Progression Utility
 * Synchronized with backend levelConfig.js
 */

export interface LevelDefinition {
  level: number;
  minXP: number;
  title: string;
  name: string; // alias for title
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
  {
    level: 1,
    minXP: 0,
    minPoints: 0,
    maxPoints: 150,
    title: 'Newcomer',
    name: 'Newcomer',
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
    colorToken: 'var(--level-starter)',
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
    level: 3,
    minXP: 400,
    minPoints: 400,
    maxPoints: 800,
    title: 'Focused',
    name: 'Focused',
    colorToken: 'var(--level-focused)',
    accentHex: '#2DD4BF',
    textClass: 'text-teal-400',
    color: 'text-teal-400',
    borderClass: 'border-teal-400/40',
    border: 'border-teal-400/40',
    bgClass: 'bg-teal-400/10',
    bg: 'bg-teal-400/10',
    gradient: 'from-teal-500 to-emerald-400',
  },
  {
    level: 4,
    minXP: 800,
    minPoints: 800,
    maxPoints: 1400,
    title: 'Consistent',
    name: 'Consistent',
    colorToken: 'var(--level-consistent)',
    accentHex: '#34D399',
    textClass: 'text-emerald-400',
    color: 'text-emerald-400',
    borderClass: 'border-emerald-400/40',
    border: 'border-emerald-400/40',
    bgClass: 'bg-emerald-400/10',
    bg: 'bg-emerald-400/10',
    gradient: 'from-emerald-500 to-green-400',
  },
  {
    level: 5,
    minXP: 1400,
    minPoints: 1400,
    maxPoints: 2200,
    title: 'Dedicated',
    name: 'Dedicated',
    colorToken: 'var(--level-dedicated)',
    accentHex: '#818CF8',
    textClass: 'text-indigo-400',
    color: 'text-indigo-400',
    borderClass: 'border-indigo-400/40',
    border: 'border-indigo-400/40',
    bgClass: 'bg-indigo-400/10',
    bg: 'bg-indigo-400/10',
    gradient: 'from-indigo-500 to-purple-400',
  },
  {
    level: 6,
    minXP: 2200,
    minPoints: 2200,
    maxPoints: 3300,
    title: 'Disciplined',
    name: 'Disciplined',
    colorToken: 'var(--level-disciplined)',
    accentHex: '#A78BFA',
    textClass: 'text-violet-400',
    color: 'text-violet-400',
    borderClass: 'border-violet-400/40',
    border: 'border-violet-400/40',
    bgClass: 'bg-violet-400/10',
    bg: 'bg-violet-400/10',
    gradient: 'from-violet-500 to-fuchsia-400',
  },
  {
    level: 7,
    minXP: 3300,
    minPoints: 3300,
    maxPoints: 4700,
    title: 'Deep Worker',
    name: 'Deep Worker',
    colorToken: 'var(--level-deepworker)',
    accentHex: '#C084FC',
    textClass: 'text-purple-400',
    color: 'text-purple-400',
    borderClass: 'border-purple-400/40',
    border: 'border-purple-400/40',
    bgClass: 'bg-purple-400/10',
    bg: 'bg-purple-400/10',
    gradient: 'from-purple-500 to-pink-400',
  },
  {
    level: 8,
    minXP: 4700,
    minPoints: 4700,
    maxPoints: 6500,
    title: 'Focus Master',
    name: 'Focus Master',
    colorToken: 'var(--level-focusmaster)',
    accentHex: '#FBBF24',
    textClass: 'text-amber-400',
    color: 'text-amber-400',
    borderClass: 'border-amber-400/40',
    border: 'border-amber-400/40',
    bgClass: 'bg-amber-400/10',
    bg: 'bg-amber-400/10',
    gradient: 'from-amber-500 to-yellow-400',
  },
  {
    level: 9,
    minXP: 6500,
    minPoints: 6500,
    maxPoints: 9000,
    title: 'Elite',
    name: 'Elite',
    colorToken: 'var(--level-elite)',
    accentHex: '#FB923C',
    textClass: 'text-orange-400',
    color: 'text-orange-400',
    borderClass: 'border-orange-400/40',
    border: 'border-orange-400/40',
    bgClass: 'bg-orange-400/10',
    bg: 'bg-orange-400/10',
    gradient: 'from-orange-500 to-red-400',
  },
  {
    level: 10,
    minXP: 9000,
    minPoints: 9000,
    maxPoints: 12500,
    title: 'Vanguard',
    name: 'Vanguard',
    colorToken: 'var(--level-vanguard)',
    accentHex: '#F472B6',
    textClass: 'text-pink-400',
    color: 'text-pink-400',
    borderClass: 'border-pink-400/40',
    border: 'border-pink-400/40',
    bgClass: 'bg-pink-400/10',
    bg: 'bg-pink-400/10',
    gradient: 'from-pink-500 to-rose-400',
  },
  {
    level: 11,
    minXP: 12500,
    minPoints: 12500,
    maxPoints: 17000,
    title: 'Prestige I',
    name: 'Prestige I',
    colorToken: 'var(--level-prestige1)',
    accentHex: '#E879F9',
    textClass: 'text-fuchsia-400',
    color: 'text-fuchsia-400',
    borderClass: 'border-fuchsia-400/40',
    border: 'border-fuchsia-400/40',
    bgClass: 'bg-fuchsia-400/10',
    bg: 'bg-fuchsia-400/10',
    gradient: 'from-fuchsia-500 to-purple-400',
  },
  {
    level: 12,
    minXP: 17000,
    minPoints: 17000,
    maxPoints: 23000,
    title: 'Prestige II',
    name: 'Prestige II',
    colorToken: 'var(--level-prestige2)',
    accentHex: '#38BDF8',
    textClass: 'text-sky-400',
    color: 'text-sky-400',
    borderClass: 'border-sky-400/40',
    border: 'border-sky-400/40',
    bgClass: 'bg-sky-400/10',
    bg: 'bg-sky-400/10',
    gradient: 'from-sky-500 to-blue-400',
  },
  {
    level: 13,
    minXP: 23000,
    minPoints: 23000,
    maxPoints: 31000,
    title: 'Prestige III',
    name: 'Prestige III',
    colorToken: 'var(--level-prestige3)',
    accentHex: '#4ADE80',
    textClass: 'text-green-400',
    color: 'text-green-400',
    borderClass: 'border-green-400/40',
    border: 'border-green-400/40',
    bgClass: 'bg-green-400/10',
    bg: 'bg-green-400/10',
    gradient: 'from-green-500 to-teal-400',
  },
  {
    level: 14,
    minXP: 31000,
    minPoints: 31000,
    maxPoints: 42000,
    title: 'Prestige IV',
    name: 'Prestige IV',
    colorToken: 'var(--level-prestige4)',
    accentHex: '#FCD34D',
    textClass: 'text-amber-300',
    color: 'text-amber-300',
    borderClass: 'border-amber-300/40',
    border: 'border-amber-300/40',
    bgClass: 'bg-amber-300/10',
    bg: 'bg-amber-300/10',
    gradient: 'from-amber-400 to-orange-400',
  },
  {
    level: 15,
    minXP: 42000,
    minPoints: 42000,
    maxPoints: 60000,
    title: 'Prestige V',
    name: 'Prestige V',
    colorToken: 'var(--level-prestige5)',
    accentHex: '#F43F5E',
    textClass: 'text-rose-400 animate-legendary-shimmer font-bold',
    color: 'text-rose-400 animate-legendary-shimmer font-bold',
    borderClass: 'border-rose-400/50',
    border: 'border-rose-400/50',
    bgClass: 'bg-rose-400/15',
    bg: 'bg-rose-400/15',
    gradient: 'from-rose-500 via-purple-500 to-amber-500',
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
