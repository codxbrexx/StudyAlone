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
} from 'lucide-react';
import { useLeaderboardStore } from '@/store/useLeaderboardStore';
import type { Trend, LeaderboardUser } from '@/store/useLeaderboardStore';
import { SendGiftModal } from './SendGiftModal';
import { UserProfileModal } from './UserProfileModal';
import { useAuth } from '@/context/AuthContext';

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
  const [selectedProfileUser, setSelectedProfileUser] = useState<LeaderboardUser | null>(null);

  useEffect(() => {
    if (isOpen) {
      fetchLeaderboard();
    }
  }, [isOpen, fetchLeaderboard]);

  if (!isOpen) return null;

  const { user } = useAuth();
  const displayedRankings = storeRankings;

  const currentUserPosition: LeaderboardUser | null = storeUserRank || (user ? {
    rank: 0,
    userId: (user as any)._id || (user as any).userId || 'current_user',
    name: user.name || 'User',
    avatar: user.picture || 'https://github.com/shadcn.png',
    focusedTime: '0h 0m',
    gifts: 0,
    trend: 'neutral',
  } : null);

  const formatDateDisplay = () => {
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const m = months[selectedDate.getMonth()];
    const d = selectedDate.getDate();
    const y = selectedDate.getFullYear();

    if (timeframe === 'daily') {
      return `${d} ${m} ${y}`;
    }
    if (timeframe === 'weekly') {
      const end = new Date(selectedDate);
      end.setDate(selectedDate.getDate() + 6);
      return `${d} ${m} - ${end.getDate()} ${months[end.getMonth()]} ${y}`;
    }
    return `${m} ${y}`;
  };

  return (
    <>
      <AnimatePresence>
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {/* Backdrop (clean transparent, no dark shade or dimming) */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-transparent"
          />

          {/* Main Modal Window (max-w-3xl width as requested) */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 15 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 15 }}
            transition={{ duration: 0.2 }}
            className="relative w-full max-w-3xl bg-[#0c0e14]/35 backdrop-blur-2xl border border-white/20 rounded-2xl p-3.5 sm:p-6 shadow-2xl text-white font-sans select-none overflow-hidden space-y-3 sm:space-y-4 z-10"
            style={{ maxWidth: '48rem' }}
          >
            {/* Header Navigation Controls */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2 sm:gap-3">
              {/* Top Row on Mobile: Scope Switcher + Close/Info buttons */}
              <div className="flex items-center justify-between gap-2">
                {/* Left Scope Switcher (Global vs Friends) */}
                <div className="flex items-center gap-1 bg-white/5 border border-white/10 p-1 rounded-full text-xs font-semibold">
                  <button
                    type="button"
                    onClick={() => setScope('global')}
                    className={`flex items-center gap-1.5 px-3 sm:px-4 py-1 sm:py-1.5 rounded-full transition-all cursor-pointer ${
                      scope === 'global'
                        ? 'bg-white text-black font-extrabold shadow-md'
                        : 'text-white/60 hover:text-white'
                    }`}
                  >
                    <Globe className="w-3.5 h-3.5" />
                    <span>Global</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setScope('friends')}
                    className={`flex items-center gap-1.5 px-3 sm:px-4 py-1 sm:py-1.5 rounded-full transition-all cursor-pointer ${
                      scope === 'friends'
                        ? 'bg-white text-black font-extrabold shadow-md'
                        : 'text-white/60 hover:text-white'
                    }`}
                  >
                    <Users className="w-3.5 h-3.5" />
                    <span>Friends</span>
                  </button>
                </div>

                {/* Mobile action icons */}
                <div className="flex items-center gap-1 sm:hidden">
                  <button
                    type="button"
                    onClick={() => setIsRulesModalOpen(true)}
                    className="text-white/50 hover:text-white transition-colors p-1.5 rounded-lg hover:bg-white/10 cursor-pointer"
                    title="Leaderboard Rules"
                  >
                    <Info className="w-4 h-4" />
                  </button>

                  <button
                    type="button"
                    onClick={onClose}
                    className="text-white/50 hover:text-white transition-colors p-1.5 rounded-lg hover:bg-white/10 cursor-pointer"
                    title="Close"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Right Controls: Timeframe Pills, Info, Close (Desktop) */}
              <div className="flex items-center justify-between sm:justify-end gap-2">
                <div className="flex items-center gap-1 bg-white/5 border border-white/10 p-1 rounded-xl text-[10px] sm:text-[11px] font-bold w-full sm:w-auto justify-center">
                  {(['daily', 'weekly', 'monthly'] as const).map((tf) => (
                    <button
                      key={tf}
                      type="button"
                      onClick={() => setTimeframe(tf)}
                      className={`flex-1 sm:flex-none px-2.5 sm:px-3 py-1 rounded-lg uppercase tracking-wider transition-all cursor-pointer ${
                        timeframe === tf
                          ? 'bg-white text-black font-extrabold shadow-sm'
                          : 'text-white/50 hover:text-white'
                      }`}
                    >
                      {tf}
                    </button>
                  ))}
                </div>

                {/* Desktop action icons */}
                <div className="hidden sm:flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setIsRulesModalOpen(true)}
                    className="text-white/50 hover:text-white transition-colors p-1.5 rounded-lg hover:bg-white/10 cursor-pointer"
                    title="Leaderboard Rules"
                  >
                    <Info className="w-4 h-4" />
                  </button>

                  <button
                    type="button"
                    onClick={onClose}
                    className="text-white/50 hover:text-white transition-colors p-1.5 rounded-lg hover:bg-white/10 cursor-pointer"
                    title="Close"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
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

            {/* Leaderboard Table Container (Stable Height & Smooth Transitions) */}
            <div className="relative min-h-[320px] max-h-[380px] overflow-y-auto pr-1 space-y-1.5 scrollbar-none [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
              {/* Subtle Top Loading Line for Background Refetches (No Content Jumping) */}
              {isLoading && (
                <div className="absolute top-0 left-0 right-0 z-20 h-0.5 bg-gradient-to-r from-transparent via-emerald-400 to-transparent animate-pulse" />
              )}

              {/* Table Header */}
              <div className="grid grid-cols-12 text-[11px] font-bold text-white/40 px-4 py-1 border-b border-white/5 select-none sticky top-0 bg-[#0b0c0e] z-10">
                <span className="col-span-1">#</span>
                <span className="col-span-8">User</span>
                <span className="col-span-3 flex items-center justify-end pr-2">
                  <Clock className="w-3.5 h-3.5" />
                </span>
              </div>

              {/* Animated Content Wrapper */}
              <AnimatePresence mode="wait">
                <motion.div
                  key={`${scope}-${timeframe}-${selectedDate.toISOString()}`}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.15, ease: 'easeOut' }}
                  className="space-y-1"
                >
                  {displayedRankings.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-16 text-white/40 space-y-2">
                      <Users className="w-8 h-8 text-white/20" />
                      <span className="text-xs font-semibold">No rankings available in this view yet</span>
                    </div>
                  ) : (
                    displayedRankings.map((user) => (
                      <div
                        key={user.userId + user.rank}
                        className="grid grid-cols-12 items-center px-4 py-3 rounded-2xl hover:bg-white/5 transition-all border-b border-white/5 text-xs text-white group"
                      >
                        {/* Rank & Trend */}
                        <div className="col-span-1 flex items-center gap-1.5 font-extrabold">
                          <TrendBadge trend={user.trend} />
                          <span className={user.rank === 1 ? 'text-amber-400 font-black' : 'text-white'}>
                            {user.rank}
                          </span>
                        </div>

                        {/* User Info (Clicking opens User Profile Modal!) */}
                        <div
                          onClick={() => setSelectedProfileUser(user)}
                          className="col-span-8 flex items-center gap-3 overflow-hidden cursor-pointer group/user"
                        >
                          <img
                            src={user.avatar || user.picture || 'https://github.com/shadcn.png'}
                            alt={user.name}
                            className="w-9 h-9 rounded-full object-cover shrink-0 transition-all"
                          />
                          <div className="space-y-0.5 overflow-hidden">
                            <div className="flex items-center gap-1.5 font-bold truncate">
                              {user.flag && <span className="text-sm shrink-0">{user.flag}</span>}
                              <span className="truncate text-white group-hover/user:text-emerald-400 transition-colors">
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
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Sticky Current User Row Footer Bar */}
            {currentUserPosition && (
              <div
                onClick={() => setSelectedProfileUser(currentUserPosition)}
                className="mt-2 bg-[#1a1d24] border border-white/10 hover:border-white/20 rounded-2xl p-3 flex items-center justify-between text-xs font-bold text-white shadow-xl cursor-pointer group/me transition-all"
              >
                <div className="flex items-center gap-3">
                  <span className="text-white/60 pl-2 font-black">{currentUserPosition.rank || '-'}</span>
                  <img
                    src={currentUserPosition.avatar || currentUserPosition.picture || 'https://github.com/shadcn.png'}
                    alt={currentUserPosition.name}
                    className="w-8 h-8 rounded-full object-cover"
                  />
                  <span className="text-white font-bold group-hover/me:text-emerald-400 transition-colors">
                    {currentUserPosition.name}
                  </span>
                </div>
                <div className="flex items-center gap-4 pr-2 font-bold">
                  <span>{currentUserPosition.focusedTime}</span>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setGiftTargetUser(currentUserPosition);
                    }}
                    className="flex items-center gap-1 hover:text-amber-400 transition-colors cursor-pointer"
                  >
                    <Gift className="w-4 h-4 text-amber-400" />
                    {currentUserPosition.gifts ? <span>{currentUserPosition.gifts}</span> : null}
                  </button>
                </div>
              </div>
            )}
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
                  className="fixed inset-0 bg-black/25 backdrop-blur-[2px]"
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

      {/* User Profile Modal Overlay */}
      <UserProfileModal
        isOpen={!!selectedProfileUser}
        user={selectedProfileUser}
        onClose={() => setSelectedProfileUser(null)}
        onOpenSendGift={(targetU) => setGiftTargetUser(targetU)}
      />

      {/* Send Gift Modal Overlay */}
      <SendGiftModal
        isOpen={!!giftTargetUser}
        targetUser={giftTargetUser}
        onClose={() => setGiftTargetUser(null)}
      />
    </>
  );
};
