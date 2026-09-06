import React, { useEffect } from 'react';
import { useBadgeStore } from '@/store/useBadgeStore';
import { LevelBadge } from './LevelBadge';
import { Flame, Trophy, Award, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

export const GamificationCard: React.FC = () => {
  const { xpSummary, fetchXpSummary, isLoading } = useBadgeStore();

  useEffect(() => {
    if (!xpSummary) {
      fetchXpSummary();
    }
  }, [fetchXpSummary, xpSummary]);

  if (isLoading && !xpSummary) {
    return (
      <div className="rounded-2xl bg-[#0c0e14]/35 backdrop-blur-2xl border border-white/20 p-5 h-36 animate-pulse" />
    );
  }

  const level = xpSummary?.level || 1;
  const totalXP = xpSummary?.totalXP || 0;
  const currentLevelXP = xpSummary?.currentLevelXPThreshold || 0;
  const nextLevelXP = xpSummary?.nextLevelXPThreshold || 150;
  const percent = xpSummary?.progressPercent || 0;
  const streak = xpSummary?.currentStreak || 0;
  const badgesCount = xpSummary?.earnedBadgesCount || 0;

  return (
    <div className="rounded-2xl bg-[#0c0e14]/35 backdrop-blur-2xl border border-white/20 p-5 shadow-2xl text-white space-y-4 font-sans">
      {/* Top Row: Level & Title */}
      <div className="flex items-center justify-between gap-3">
        <div className="space-y-0.5 min-w-0">
          <div className="flex items-center gap-2">
            <LevelBadge level={level} size="sm" showTitle />
            <span className="text-[11px] text-white/50 font-mono">
              {totalXP.toLocaleString()} XP
            </span>
          </div>
        </div>

        <Link
          to="/progression"
          className="text-xs text-white/60 hover:text-white flex items-center gap-1 transition-colors group shrink-0"
          title="View progression roadmap"
        >
          <span>Progress</span>
          <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
        </Link>
      </div>

      {/* Progress Bar */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between text-[11px] text-white/60 font-mono">
          <span>{totalXP - currentLevelXP} / {nextLevelXP - currentLevelXP} XP to Level {level + 1}</span>
          <span className="font-bold text-white">{percent}%</span>
        </div>
        <div className="w-full h-2 rounded-full bg-white/10 overflow-hidden relative">
          <div
            className="h-full rounded-full bg-gradient-to-r from-amber-400 via-purple-400 to-pink-500 transition-all duration-500"
            style={{ width: `${Math.max(4, percent)}%` }}
          />
        </div>
      </div>

      {/* Quick Metrics */}
      <div className="pt-1 border-t border-white/10 flex items-center justify-between text-xs">
        <div className="flex items-center gap-1.5 text-amber-300 font-semibold">
          <Flame className="w-4 h-4 fill-amber-400 text-amber-400" />
          <span>{streak} Day Streak</span>
        </div>

        <Link
          to="/leaderboard"
          className="flex items-center gap-1.5 text-purple-300 hover:text-purple-200 transition-colors font-semibold"
        >
          <Trophy className="w-4 h-4" />
          <span>Leaderboard</span>
        </Link>

        <div className="flex items-center gap-1.5 text-emerald-300 font-semibold">
          <Award className="w-4 h-4" />
          <span>{badgesCount} Badges</span>
        </div>
      </div>
    </div>
  );
};

