import React, { useState, useEffect } from 'react';
import type { Badge } from '@/store/useBadgeStore';
import {
  Lock,
  CheckCircle2,
  Sparkles,
  X,
  Flame,
  Clock,
  Compass,
  Zap,
  Trophy,
  Award,
  Layers,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface BadgeGridProps {
  badges: Badge[];
  isLoading?: boolean;
}

type StatusFilter = 'all' | 'unlocked' | 'locked';
type CategoryFilter = 'all' | 'streaks' | 'sessions' | 'rooms' | 'xp' | 'milestones' | 'special';

const CATEGORIES: { id: CategoryFilter; label: string; icon: React.FC<{ className?: string }> }[] = [
  { id: 'all', label: 'All', icon: Layers },
  { id: 'streaks', label: 'Streaks', icon: Flame },
  { id: 'sessions', label: 'Sessions', icon: Clock },
  { id: 'rooms', label: 'Rooms', icon: Compass },
  { id: 'xp', label: 'XP', icon: Zap },
  { id: 'milestones', label: 'Milestones', icon: Trophy },
  { id: 'special', label: 'Special', icon: Award },
];

const RARITY_THEMES: Record<
  string,
  {
    card: string;
    border: string;
    text: string;
    glow: string;
    iconBg: string;
    badgePill: string;
  }
> = {
  common: {
    card: 'bg-[#0E121A]',
    border: 'border-[#1E2430]',
    text: 'text-neutral-300',
    glow: 'hover:border-neutral-500',
    iconBg: 'bg-[#161B26] border-[#222938]',
    badgePill: 'bg-[#161B26] text-neutral-400 border-[#222938]',
  },
  uncommon: {
    card: 'bg-[#0B1526]',
    border: 'border-blue-900/60',
    text: 'text-blue-300',
    glow: 'hover:border-blue-500/80 hover:shadow-[0_0_20px_rgba(59,130,246,0.2)]',
    iconBg: 'bg-[#102340] border-blue-800/60',
    badgePill: 'bg-[#102340] text-blue-300 border-blue-800/60',
  },
  rare: {
    card: 'bg-[#160E28]',
    border: 'border-purple-900/60',
    text: 'text-purple-300',
    glow: 'hover:border-purple-500/80 hover:shadow-[0_0_20px_rgba(168,85,247,0.25)]',
    iconBg: 'bg-[#241542] border-purple-800/60',
    badgePill: 'bg-[#241542] text-purple-300 border-purple-800/60',
  },
  epic: {
    card: 'bg-[#1F1506]',
    border: 'border-amber-900/60',
    text: 'text-amber-300',
    glow: 'hover:border-amber-500/80 hover:shadow-[0_0_25px_rgba(245,158,11,0.25)]',
    iconBg: 'bg-[#33220A] border-amber-800/60',
    badgePill: 'bg-[#33220A] text-amber-300 border-amber-800/60',
  },
  legendary: {
    card: 'bg-[#220B1B]',
    border: 'border-pink-900/70',
    text: 'text-pink-300',
    glow: 'hover:border-pink-500 hover:shadow-[0_0_30px_rgba(244,114,182,0.3)]',
    iconBg: 'bg-[#38102B] border-pink-800/70',
    badgePill: 'bg-[#38102B] text-pink-300 border-pink-800/70',
  },
};

export const BadgeGrid: React.FC<BadgeGridProps> = ({ badges, isLoading = false }) => {
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>('all');
  const [inspectedBadge, setInspectedBadge] = useState<Badge | null>(null);

  // Keyboard escape handler for inspector dialog
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setInspectedBadge(null);
    };
    if (inspectedBadge) {
      window.addEventListener('keydown', handleKeyDown);
    }
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [inspectedBadge]);

  const unlockedCount = badges.filter((b) => b.unlocked).length;
  const lockedCount = badges.length - unlockedCount;

  const filteredBadges = badges.filter((b) => {
    if (statusFilter === 'unlocked' && !b.unlocked) return false;
    if (statusFilter === 'locked' && b.unlocked) return false;
    if (categoryFilter !== 'all' && b.category !== categoryFilter) return false;
    return true;
  });

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {[1, 2, 3, 4, 5, 6].map((i) => (
          <div
            key={i}
            className="h-36 rounded-2xl bg-[#0E121A] border border-[#1E2430] animate-pulse"
          />
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-5 select-none font-sans">
      {/* Filters Header */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
        {/* Status Pills */}
        <div className="inline-flex p-1 bg-[#0B0E14] border border-[#1E2430] rounded-2xl gap-1 self-start">
          <button
            onClick={() => setStatusFilter('all')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              statusFilter === 'all'
                ? 'bg-white text-black shadow-md'
                : 'text-neutral-400 hover:text-white'
            }`}
          >
            All ({badges.length})
          </button>
          <button
            onClick={() => setStatusFilter('unlocked')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
              statusFilter === 'unlocked'
                ? 'bg-white text-black shadow-md'
                : 'text-neutral-400 hover:text-white'
            }`}
          >
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>Unlocked ({unlockedCount})</span>
          </button>
          <button
            onClick={() => setStatusFilter('locked')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
              statusFilter === 'locked'
                ? 'bg-white text-black shadow-md'
                : 'text-neutral-400 hover:text-white'
            }`}
          >
            <Lock className="w-3.5 h-3.5" />
            <span>Locked ({lockedCount})</span>
          </button>
        </div>

        {/* Categories Bar */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0 scrollbar-none">
          {CATEGORIES.map((cat) => {
            const Icon = cat.icon;
            const isActive = categoryFilter === cat.id;
            return (
              <button
                key={cat.id}
                onClick={() => setCategoryFilter(cat.id)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all cursor-pointer border ${
                  isActive
                    ? 'bg-neutral-800 text-white border-neutral-600 shadow-sm'
                    : 'bg-[#0E121A] text-neutral-400 border-[#1E2430] hover:text-white hover:border-neutral-700'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{cat.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Badges Grid */}
      {filteredBadges.length === 0 ? (
        <div className="rounded-3xl bg-[#0B0E14] border border-[#1E2430] p-12 text-center space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-[#161B26] border border-[#1E2430] flex items-center justify-center mx-auto text-neutral-400">
            <Sparkles className="w-6 h-6" />
          </div>
          <h3 className="text-base font-bold text-white">No badges found</h3>
          <p className="text-xs text-neutral-400 max-w-sm mx-auto">
            Try adjusting your category or status filters to discover available study achievements.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredBadges.map((badge) => {
            const rarity = badge.rarity || 'common';
            const theme = RARITY_THEMES[rarity] || RARITY_THEMES.common;
            const progress = badge.progress;

            return (
              <motion.div
                key={badge.id}
                layout
                whileHover={{ y: -2 }}
                onClick={() => setInspectedBadge(badge)}
                className={`relative rounded-3xl border p-4 sm:p-5 transition-all duration-200 cursor-pointer flex flex-col justify-between overflow-hidden group ${
                  badge.unlocked
                    ? `${theme.card} ${theme.border} ${theme.glow}`
                    : 'bg-[#0B0E14] border-[#1E2430] opacity-75 hover:opacity-100 hover:border-neutral-700'
                }`}
              >
                {/* Header Info */}
                <div className="flex items-start gap-3.5">
                  {/* Badge Icon Pedestal */}
                  <div
                    className={`w-13 h-13 rounded-2xl flex items-center justify-center text-2xl shrink-0 border relative transition-transform group-hover:scale-105 ${
                      badge.unlocked
                        ? `${theme.iconBg}`
                        : 'border-[#1E2430] bg-[#121620] grayscale'
                    }`}
                  >
                    <span>{badge.icon}</span>
                    {!badge.unlocked && (
                      <div className="absolute inset-0 bg-black/60 rounded-2xl flex items-center justify-center">
                        <Lock className="w-4 h-4 text-neutral-400" />
                      </div>
                    )}
                  </div>

                  {/* Badge Title & Metadata */}
                  <div className="space-y-1 min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-1">
                      <h4 className="font-bold text-sm text-white truncate group-hover:text-amber-300 transition-colors">
                        {badge.name}
                      </h4>
                      <span
                        className={`text-[9px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-full border ${theme.badgePill}`}
                      >
                        {rarity}
                      </span>
                    </div>

                    <p className="text-xs text-neutral-400 line-clamp-2 leading-relaxed">
                      {badge.description}
                    </p>
                  </div>
                </div>

                {/* Footer: Progress or Unlocked Timestamp */}
                <div className="mt-4 pt-3 border-t border-[#1E2430]/60">
                  {badge.unlocked ? (
                    <div className="flex items-center justify-between text-[10px]">
                      <span className="flex items-center gap-1 text-emerald-400 font-semibold">
                        <CheckCircle2 className="w-3 h-3" />
                        Unlocked
                      </span>
                      {badge.earnedAt && (
                        <span className="text-neutral-500 font-mono">
                          {new Date(badge.earnedAt).toLocaleDateString()}
                        </span>
                      )}
                    </div>
                  ) : progress ? (
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between text-[10px] font-semibold text-neutral-400">
                        <span className="capitalize">{badge.category || 'Progress'}</span>
                        <span className="font-mono text-white">
                          {progress.current} / {progress.target} ({progress.percentage}%)
                        </span>
                      </div>
                      <div className="w-full bg-[#161B26] border border-[#1E2430] h-2 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-amber-500 to-emerald-500 rounded-full transition-all duration-500"
                          style={{ width: `${Math.min(100, progress.percentage)}%` }}
                        />
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-center justify-between text-[10px] text-neutral-500 font-medium">
                      <span>Target Achievement</span>
                      <span className="font-mono text-neutral-400">Locked</span>
                    </div>
                  )}
                </div>
              </motion.div>
            );
          })}
        </div>
      )}

      {/* Inspect Badge Detail Modal */}
      <AnimatePresence>
        {inspectedBadge && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              className="relative w-full max-w-md rounded-3xl bg-[#0B0E14] border border-[#1E2430] p-6 text-white shadow-2xl space-y-5"
            >
              {/* Close Button */}
              <button
                onClick={() => setInspectedBadge(null)}
                className="absolute top-4 right-4 p-2 rounded-xl text-neutral-400 hover:text-white hover:bg-neutral-800 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>

              {/* Header with Icon */}
              <div className="flex items-center gap-4">
                <div
                  className={`w-16 h-16 rounded-2xl border-2 flex items-center justify-center text-3xl shadow-lg ${
                    RARITY_THEMES[inspectedBadge.rarity || 'common']?.iconBg || 'bg-[#161B26]'
                  }`}
                >
                  <span>{inspectedBadge.icon}</span>
                </div>
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span
                      className={`text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded-full border ${
                        RARITY_THEMES[inspectedBadge.rarity || 'common']?.badgePill
                      }`}
                    >
                      {inspectedBadge.rarity || 'common'}
                    </span>
                    <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-[#161B26] border border-[#1E2430] text-neutral-400">
                      Tier: {inspectedBadge.tier}
                    </span>
                  </div>
                  <h3 className="text-xl font-extrabold text-white">{inspectedBadge.name}</h3>
                </div>
              </div>

              {/* Description */}
              <div className="rounded-2xl bg-[#121620] border border-[#1E2430] p-4 text-xs sm:text-sm text-neutral-300 leading-relaxed">
                {inspectedBadge.description}
              </div>

              {/* Progress or Unlock Stats */}
              <div className="rounded-2xl bg-[#121620] border border-[#1E2430] p-4 space-y-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-neutral-400 font-semibold">Status:</span>
                  {inspectedBadge.unlocked ? (
                    <span className="text-emerald-400 font-bold flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Unlocked
                    </span>
                  ) : (
                    <span className="text-amber-400 font-bold flex items-center gap-1">
                      <Lock className="w-3.5 h-3.5" />
                      In Progress
                    </span>
                  )}
                </div>

                {inspectedBadge.unlocked && inspectedBadge.earnedAt && (
                  <div className="flex items-center justify-between text-xs pt-1 border-t border-[#1E2430]">
                    <span className="text-neutral-400 font-semibold">Earned Date:</span>
                    <span className="text-white font-mono">
                      {new Date(inspectedBadge.earnedAt).toLocaleString()}
                    </span>
                  </div>
                )}

                {!inspectedBadge.unlocked && inspectedBadge.progress && (
                  <div className="space-y-2 pt-1 border-t border-[#1E2430]">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-neutral-400 font-semibold">Completion:</span>
                      <span className="text-white font-mono font-bold">
                        {inspectedBadge.progress.current} / {inspectedBadge.progress.target} (
                        {inspectedBadge.progress.percentage}%)
                      </span>
                    </div>
                    <div className="w-full bg-[#161B26] border border-[#1E2430] h-2.5 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-amber-500 to-emerald-500 rounded-full"
                        style={{
                          width: `${Math.min(100, inspectedBadge.progress.percentage)}%`,
                        }}
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* Action Button */}
              <button
                onClick={() => setInspectedBadge(null)}
                className="w-full py-3 rounded-2xl bg-white text-black hover:bg-neutral-200 font-bold text-xs transition-colors cursor-pointer"
              >
                Close
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
