import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Globe,
  Users,
  ChevronLeft,
  ChevronRight,
  Gift,
  Info,
  Clock,
  TrendingUp,
  TrendingDown,
  Minus,
  X,
  Check,
  Loader2,
} from 'lucide-react';
import { useLeaderboardStore } from '@/store/useLeaderboardStore';
import type { Trend, LeaderboardUser } from '@/store/useLeaderboardStore';
import { SendGiftModal } from './SendGiftModal';

interface LeaderboardModalProps {
  isOpen: boolean;
  onClose: () => void;
}



const TrendBadge = ({ trend }: { trend?: Trend }) => {
  if (trend === 'up') return <TrendingUp className="w-3.5 h-3.5 text-emerald-400 shrink-0" />;
  if (trend === 'down') return <TrendingDown className="w-3.5 h-3.5 text-rose-400 shrink-0" />;
  return <Minus className="w-3 h-3 text-white/30 shrink-0" />;
};

export const LeaderboardModal: React.FC<LeaderboardModalProps> = ({ isOpen, onClose }) => {
  const {
    scope,
    timeframe,
    selectedDate,
    isRulesModalOpen,
    rankings: storeRankings,
    userRank: storeUserRank,
    isLoading,
    setScope,
    setTimeframe,
    navigateDate,
    setIsRulesModalOpen,
    fetchLeaderboard,
  } = useLeaderboardStore();

  const [giftTargetUser, setGiftTargetUser] = useState<LeaderboardUser | null>(null);

  useEffect(() => {
    if (isOpen) {
      fetchLeaderboard();
    }
  }, [isOpen, fetchLeaderboard]);

  if (!isOpen) return null;

  // Use store rankings if available, otherwise display default test users so leaderboard is never empty
  const displayedRankings = storeRankings;

  const currentUserPosition: LeaderboardUser = storeUserRank || {
    rank: 8,
    userId: 'current_user',
    name: 'Md Mozammil Ali',
    avatar: 'https://github.com/shadcn.png',
    focusedTime: '3h 15m',
    gifts: 0,
    trend: 'neutral',
  };

  // Format date range for header display
  const formatDateDisplay = () => {
    const d = new Date(selectedDate);
    const day = d.getDate();
    const monthNames = [
      'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
      'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
    ];
    const month = monthNames[d.getMonth()];
    const year = d.getFullYear();

    if (timeframe === 'daily') {
      return `${day} ${month} ${year}`;
    }

    if (timeframe === 'weekly') {
      const startOfWeek = new Date(d);
      const dayOffset = (startOfWeek.getDay() + 6) % 7;
      startOfWeek.setDate(startOfWeek.getDate() - dayOffset);

      const endOfWeek = new Date(startOfWeek);
      endOfWeek.setDate(endOfWeek.getDate() + 6);

      return `${startOfWeek.getDate()} ${monthNames[startOfWeek.getMonth()]} – ${endOfWeek.getDate()} ${monthNames[endOfWeek.getMonth()]} ${year}`;
    }

    return `${month} ${year}`;
  };

  return (
    <>
      <AnimatePresence>
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/75 backdrop-blur-md"
          />

          {/* Main Modal Card */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 10 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
            className="relative w-full max-w-2xl bg-[#111317] border border-white/10 rounded-3xl p-6 shadow-2xl text-white font-sans select-none overflow-hidden space-y-5 z-10"
          >
            {/* Header Row */}
            <div className="flex items-center justify-between">
              {/* Scope Selector Pills */}
              <div className="flex items-center bg-white/5 border border-white/10 p-1 rounded-2xl">
                <button
                  type="button"
                  onClick={() => setScope('global')}
                  className={`flex items-center gap-2 px-4 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    scope === 'global'
                      ? 'bg-white text-black shadow-md'
                      : 'text-white/60 hover:text-white'
                  }`}
                >
                  <Globe className="w-3.5 h-3.5" />
                  <span>Global</span>
                </button>
                <button
                  type="button"
                  onClick={() => setScope('friends')}
                  className={`flex items-center gap-2 px-4 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    scope === 'friends'
                      ? 'bg-white text-black shadow-md'
                      : 'text-white/60 hover:text-white'
                  }`}
                >
                  <Users className="w-3.5 h-3.5" />
                  <span>Friends</span>
                </button>
              </div>

              {/* Timeframe Selector Pills & Info Icon */}
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-1.5 text-[11px] font-bold">
                  {(['daily', 'weekly', 'monthly'] as const).map((tf) => (
                    <button
                      key={tf}
                      type="button"
                      onClick={() => setTimeframe(tf)}
                      className={`px-3 py-1 rounded-lg uppercase tracking-wider transition-all cursor-pointer ${
                        timeframe === tf
                          ? 'bg-white text-black font-extrabold shadow-sm'
                          : 'text-white/50 hover:text-white'
                      }`}
                    >
                      {tf}
                    </button>
                  ))}
                </div>

                {/* Info Icon opening Rules Modal */}
                <button
                  type="button"
                  onClick={() => setIsRulesModalOpen(true)}
                  className="text-white/50 hover:text-white transition-colors p-1 rounded-lg hover:bg-white/10 cursor-pointer"
                  title="Leaderboard Rules"
                >
                  <Info className="w-4 h-4" />
                </button>

                {/* Close Button */}
                <button
                  type="button"
                  onClick={onClose}
                  className="text-white/50 hover:text-white transition-colors p-1 rounded-lg hover:bg-white/10 cursor-pointer"
                  title="Close"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Date Selector Row */}
            <div className="flex items-center justify-center gap-3 py-1">
              <button
                type="button"
                onClick={() => navigateDate('prev')}
                className="p-1 rounded-lg text-white/50 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
                title="Previous Period"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <span className="text-xs font-bold text-white bg-white/5 border border-white/10 px-6 py-1.5 rounded-full shadow-inner tracking-wide">
                {formatDateDisplay()}
              </span>
              <button
                type="button"
                onClick={() => navigateDate('next')}
                className="p-1 rounded-lg text-white/50 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
                title="Next Period"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            {/* Leaderboard Table (Hidden Scrollbar) */}
            <div className="space-y-1.5 max-h-[380px] overflow-y-auto pr-1 scrollbar-none [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
              {/* Table Header */}
              <div className="grid grid-cols-12 text-[11px] font-bold text-white/40 px-4 py-1 border-b border-white/5 select-none">
                <span className="col-span-1">#</span>
                <span className="col-span-8">User</span>
                <span className="col-span-3 flex items-center justify-end pr-2">
                  <Clock className="w-3.5 h-3.5" />
                </span>
              </div>

              {/* Loading Spinner */}
              {isLoading ? (
                <div className="flex items-center justify-center py-12 text-white/50 gap-2">
                  <Loader2 className="w-5 h-5 animate-spin text-white" />
                  <span className="text-xs font-semibold">Loading Leaderboard...</span>
                </div>
              ) : (
                /* Live Data Rows */
                displayedRankings.map((user) => (
                  <div
                    key={user.userId + user.rank}
                    className="grid grid-cols-12 items-center px-4 py-3 rounded-2xl hover:bg-white/5 transition-colors border-b border-white/5 text-xs text-white group"
                  >
                    {/* Rank & Trend */}
                    <div className="col-span-1 flex items-center gap-1.5 font-extrabold">
                      <TrendBadge trend={user.trend} />
                      <span className={user.rank === 1 ? 'text-amber-400 font-black' : 'text-white'}>
                        {user.rank}
                      </span>
                    </div>

                    {/* User Info */}
                    <div className="col-span-8 flex items-center gap-3 overflow-hidden">
                      <img
                        src={user.avatar || user.picture || 'https://github.com/shadcn.png'}
                        alt={user.name}
                        className="w-9 h-9 rounded-full object-cover ring-2 ring-white/10 shrink-0"
                      />
                      <div className="space-y-0.5 overflow-hidden">
                        <div className="flex items-center gap-1.5 font-bold truncate">
                          {user.flag && <span className="text-sm shrink-0">{user.flag}</span>}
                          <span className="truncate text-white hover:text-amber-300 transition-colors cursor-pointer">
                            {user.name}
                          </span>
                        </div>
                        {user.bio && (
                          <p className="text-[11px] text-white/50 truncate font-normal">
                            {user.bio}
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Focused Time & Gift Icon Button */}
                    <div className="col-span-3 flex items-center justify-end gap-3 font-semibold">
                      <span className="text-white/90 font-bold">{user.focusedTime}</span>
                      <button
                        type="button"
                        onClick={() => setGiftTargetUser(user)}
                        className="text-white/40 hover:text-amber-400 transition-colors p-1.5 flex items-center gap-1 cursor-pointer rounded-lg hover:bg-white/10"
                        title={`Send gift to ${user.name}`}
                      >
                        <Gift className="w-4 h-4 text-amber-400" />
                        {user.gifts && user.gifts > 0 ? (
                          <span className="text-xs font-bold text-white/80">{user.gifts}</span>
                        ) : null}
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Sticky Current User Row Footer Bar */}
            <div className="mt-2 bg-[#1a1d24] border border-white/10 rounded-2xl p-3 flex items-center justify-between text-xs font-bold text-white shadow-xl">
              <div className="flex items-center gap-3">
                <span className="text-white/60 pl-2 font-black">{currentUserPosition.rank}</span>
                <img
                  src={currentUserPosition.avatar || currentUserPosition.picture || 'https://github.com/shadcn.png'}
                  alt={currentUserPosition.name}
                  className="w-8 h-8 rounded-full object-cover ring-2 ring-white/20"
                />
                <span className="text-white font-bold">{currentUserPosition.name}</span>
              </div>
              <div className="flex items-center gap-4 pr-2 font-bold">
                <span>{currentUserPosition.focusedTime}</span>
                <button
                  type="button"
                  onClick={() => setGiftTargetUser(currentUserPosition)}
                  className="flex items-center gap-1 hover:text-amber-400 transition-colors cursor-pointer"
                >
                  <Gift className="w-4 h-4 text-amber-400" />
                  {currentUserPosition.gifts ? <span>{currentUserPosition.gifts}</span> : null}
                </button>
              </div>
            </div>
          </motion.div>

          {/* Leaderboard Rules Modal Popup */}
          <AnimatePresence>
            {isRulesModalOpen && (
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ duration: 0.15 }}
                className="fixed inset-0 z-50 flex items-center justify-center p-4"
              >
                <div
                  className="fixed inset-0 bg-black/60 backdrop-blur-sm"
                  onClick={() => setIsRulesModalOpen(false)}
                />
                <div className="relative w-full max-w-sm bg-[#16181d] border border-white/10 rounded-2xl p-5 shadow-2xl text-white font-sans space-y-4 z-10">
                  <div className="flex items-center justify-between pb-2 border-b border-white/10">
                    <h3 className="font-bold text-base text-white">Leaderboard Rules</h3>
                    <button
                      type="button"
                      onClick={() => setIsRulesModalOpen(false)}
                      className="text-white/50 hover:text-white p-1 rounded-lg transition-colors cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  <ul className="space-y-2 text-xs text-white/80 list-disc list-inside leading-relaxed font-medium">
                    <li>Max 1 hour per Pomodoro session.</li>
                    <li>Only one Pomodoro session will be counted at a time.</li>
                    <li>Stopwatch mode is capped at 25 minutes per session.</li>
                    <li>All session times are calculated using UTC time, regardless of your local timezone.</li>
                  </ul>

                  <div className="pt-2">
                    <button
                      type="button"
                      onClick={() => setIsRulesModalOpen(false)}
                      className="w-full py-2 bg-white/10 hover:bg-white/20 text-white font-semibold rounded-xl text-xs transition-colors border border-white/10 flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <span>Understand</span>
                      <Check className="w-3.5 h-3.5 text-emerald-400" />
                    </button>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </AnimatePresence>

      {/* Send Gift Modal Overlay */}
      <SendGiftModal
        isOpen={!!giftTargetUser}
        targetUser={giftTargetUser}
        onClose={() => setGiftTargetUser(null)}
      />
    </>
  );
};
