import React, { useState } from 'react';
import type { Badge } from '@/store/useBadgeStore';
import { Lock, CheckCircle2 } from 'lucide-react';

interface BadgeGridProps {
  badges: Badge[];
  isLoading?: boolean;
}

const RARITY_STYLES: Record<string, { badge: string; text: string; border: string; glow: string }> = {
  common: {
    badge: 'bg-white/5',
    text: 'text-neutral-300',
    border: 'border-white/10',
    glow: '',
  },
  uncommon: {
    badge: 'bg-blue-500/10',
    text: 'text-blue-300',
    border: 'border-blue-500/30',
    glow: 'hover:shadow-[0_0_15px_rgba(59,130,246,0.3)]',
  },
  rare: {
    badge: 'bg-purple-500/10',
    text: 'text-purple-300',
    border: 'border-purple-500/30',
    glow: 'hover:shadow-[0_0_18px_rgba(168,85,247,0.35)]',
  },
  epic: {
    badge: 'bg-amber-500/10',
    text: 'text-amber-300',
    border: 'border-amber-500/30',
    glow: 'hover:shadow-[0_0_20px_rgba(245,158,11,0.4)]',
  },
  legendary: {
    badge: 'bg-gradient-to-br from-pink-500/15 via-purple-500/15 to-amber-500/15',
    text: 'text-pink-300',
    border: 'border-pink-500/40',
    glow: 'shadow-[0_0_15px_rgba(244,114,182,0.3)] hover:shadow-[0_0_25px_rgba(244,114,182,0.5)]',
  },
};

export const BadgeGrid: React.FC<BadgeGridProps> = ({ badges, isLoading = false }) => {
  const [filter, setFilter] = useState<'all' | 'unlocked' | 'locked'>('all');

  const filteredBadges = badges.filter((b) => {
    if (filter === 'unlocked') return b.unlocked;
    if (filter === 'locked') return !b.unlocked;
    return true;
  });

  const unlockedCount = badges.filter((b) => b.unlocked).length;

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {[1, 2, 3, 4, 5, 6].map((i) => (
          <div
            key={i}
            className="h-32 rounded-2xl bg-white/5 animate-pulse border border-white/10"
          />
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Filter Tabs */}
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <div className="inline-flex p-1 bg-white/5 border border-white/10 rounded-xl gap-1">
          <button
            onClick={() => setFilter('all')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              filter === 'all'
                ? 'bg-white text-black shadow-sm'
                : 'text-white/60 hover:text-white'
            }`}
          >
            All Badges ({badges.length})
          </button>
          <button
            onClick={() => setFilter('unlocked')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 ${
              filter === 'unlocked'
                ? 'bg-white text-black shadow-sm'
                : 'text-white/60 hover:text-white'
            }`}
          >
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>Unlocked ({unlockedCount})</span>
          </button>
          <button
            onClick={() => setFilter('locked')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 ${
              filter === 'locked'
                ? 'bg-white text-black shadow-sm'
                : 'text-white/60 hover:text-white'
            }`}
          >
            <Lock className="w-3.5 h-3.5" />
            <span>Locked ({badges.length - unlockedCount})</span>
          </button>
        </div>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredBadges.map((badge) => {
          const rarity = badge.rarity || 'common';
          const rarityStyle = RARITY_STYLES[rarity] || RARITY_STYLES.common;

          return (
            <div
              key={badge.id}
              className={`relative rounded-2xl border p-4 sm:p-5 backdrop-blur-xl transition-all duration-300 ${
                badge.unlocked
                  ? `${rarityStyle.badge} ${rarityStyle.border} ${rarityStyle.glow}`
                  : 'bg-white/[0.02] border-white/5 opacity-60 hover:opacity-80'
              }`}
            >
              <div className="flex items-start gap-3.5">
                {/* Badge Icon Container */}
                <div
                  className={`w-12 h-12 rounded-2xl flex items-center justify-center text-2xl shrink-0 border relative ${
                    badge.unlocked
                      ? `${rarityStyle.border} bg-white/10 shadow-inner`
                      : 'border-white/10 bg-white/5 grayscale'
                  }`}
                >
                  <span>{badge.icon}</span>
                  {!badge.unlocked && (
                    <div className="absolute inset-0 bg-black/50 rounded-2xl flex items-center justify-center">
                      <Lock className="w-4 h-4 text-white/70" />
                    </div>
                  )}
                </div>

                {/* Badge Details */}
                <div className="space-y-1 min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-1">
                    <h4 className="font-bold text-sm text-white truncate">
                      {badge.name}
                    </h4>
                    <span
                      className={`text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full border ${rarityStyle.border} ${rarityStyle.text} bg-white/5`}
                    >
                      {rarity}
                    </span>
                  </div>

                  <p className="text-xs text-white/60 line-clamp-2">
                    {badge.description}
                  </p>

                  {badge.unlocked && badge.earnedAt && (
                    <p className="text-[10px] text-emerald-400 font-medium pt-1">
                      Unlocked on {new Date(badge.earnedAt).toLocaleDateString()}
                    </p>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
