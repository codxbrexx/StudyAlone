import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  User,
  Users,
  Settings,
  ChevronRight,
  LogOut,
  Sliders,
  Crown,
  ShieldCheck,
  Coins,
  Flame,
  ListTodo,
  Clock,
  BarChart2,
  Trophy,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { useBadgeStore } from '@/store/useBadgeStore';
import { useTaskStore } from '@/store/useTaskStore';
import { useHistoryStore } from '@/store/useHistoryStore';
import { computeStreak } from '@/utils/streakUtils';
import { getLevelInfo, getProgressPercent } from '@/utils/levelUtils';
import { ProfileFrame } from '@/components/gamification/ProfileFrame';
import { toast } from 'sonner';
import { PlusModal } from '@/components/deepstudy/PlusModal';

interface ProfileDropdownProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenFocusRooms?: () => void;
  onOpenRoomSettings?: () => void;
  onOpenOwnProfile?: () => void;
  onOpenSettings?: () => void;
  onOpenPlansModal?: () => void;
  onOpenFriends?: () => void;
  onOpenTasks?: () => void;
  onOpenActivities?: () => void;
  onOpenLeaderboard?: () => void;
  onOpenClock?: () => void;
  onToggleClockIn?: () => void;
  isClockedIn?: boolean;
}

export const ProfileDropdown: React.FC<ProfileDropdownProps> = ({
  isOpen,
  onClose,
  onOpenFocusRooms,
  onOpenRoomSettings,
  onOpenOwnProfile,
  onOpenSettings,
  onOpenPlansModal,
  onOpenFriends,
  onOpenTasks,
  onOpenActivities,
  onOpenLeaderboard,
  onOpenClock,
  onToggleClockIn,
  isClockedIn: propIsClockedIn,
}) => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const { xpSummary, fetchXpSummary } = useBadgeStore();
  const { tasks } = useTaskStore();
  const { sessions, clockEntries } = useHistoryStore();
  const [showPaymentModal, setShowPaymentModal] = useState(false);

  // Fetch XP summary from backend on opening menu
  React.useEffect(() => {
    if (isOpen) {
      fetchXpSummary({ force: true });
    }
  }, [isOpen, fetchXpSummary]);

  const pendingTasksCount = useMemo(() => {
    return Array.isArray(tasks) ? tasks.filter((t) => !t.isCompleted).length : 0;
  }, [tasks]);

  const streakData = useMemo(() => {
    return computeStreak(
      sessions,
      xpSummary?.currentStreak ?? user?.currentStreak ?? user?.streak ?? 1,
      xpSummary?.longestStreak ?? user?.longestStreak ?? 1
    );
  }, [sessions, xpSummary, user]);

  const currentStreak = Math.max(
    1,
    xpSummary?.currentStreak ?? user?.currentStreak ?? user?.streak ?? streakData.current ?? 1
  );

  const userCoins = user?.points ?? 10;
  const userXP = xpSummary?.totalXP ?? user?.xp?.total ?? 0;
  const level = getLevelInfo(userXP);
  const progressPercent = xpSummary?.progressPercent ?? getProgressPercent(userXP);

  const isClockedIn = useMemo(() => {
    if (propIsClockedIn !== undefined) return propIsClockedIn;
    const today = new Date().toISOString().split('T')[0];
    const todaysEntry = (clockEntries || []).find((e: any) => e.date === today);
    return Boolean(todaysEntry?.clockIn && !todaysEntry?.clockOut);
  }, [propIsClockedIn, clockEntries]);

  if (!isOpen) return null;

  const displayName = user?.name || 'Deep Learner';
  const plan = user?.subscription?.plan ?? 'free';
  const status = user?.subscription?.status ?? 'active';
  const isEmailVerified = Boolean(user?.emailVerified);
  const isFreePlan = plan === 'free' || status !== 'active';

  const handleLogout = () => {
    logout();
    onClose();
    toast.info('Logged out successfully');
    navigate('/login');
  };

  return (
    <>
      <AnimatePresence>
        {/* Click outside backdrop */}
        <div onClick={onClose} className="fixed inset-0 z-40 bg-transparent" />

        <motion.div
          initial={{ opacity: 0, y: 8, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 8, scale: 0.96 }}
          transition={{ duration: 0.16, ease: 'easeOut' }}
          className="fixed top-14 right-2 sm:top-20 sm:right-8 z-50 w-80 max-w-[calc(100vw-1rem)] max-h-[calc(100vh-4.5rem)] overflow-y-auto bg-[#141416]/95 border border-white/[0.08] backdrop-blur-xl rounded-2xl p-3 shadow-2xl text-white font-sans text-xs select-none scrollbar-none"
        >
          {/* ── User Profile Header Card ─────────────────────────────────── */}
          <div className="p-3 rounded-xl bg-white/[0.03] border border-white/[0.06] mb-2.5">
            <div className="flex items-center justify-between mb-2.5">
              <div className="flex items-center gap-2.5 min-w-0">
                <ProfileFrame frameId={xpSummary?.equippedFrame || user?.equippedFrame || 'default'} className="w-10 h-10 shrink-0">
                  {user?.picture ? (
                    <img
                      src={user.picture}
                      alt={displayName}
                      className="w-full h-full rounded-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full rounded-full bg-gradient-to-tr from-indigo-600 to-purple-600 flex items-center justify-center font-bold text-white text-xs">
                      {displayName.charAt(0).toUpperCase()}
                    </div>
                  )}
                </ProfileFrame>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    <span className="font-bold text-sm text-white truncate max-w-[140px]">
                      {displayName}
                    </span>
                    {isEmailVerified && (
                      <span title="Verified" className="inline-flex">
                        <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] text-slate-400 truncate">{user?.email}</p>
                </div>
              </div>

              <button
                onClick={onClose}
                className="p-1 rounded-lg text-white/40 hover:text-white hover:bg-white/[0.08] transition-colors cursor-pointer shrink-0"
                title="Close menu"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Level & XP Bar */}
            <div className="space-y-1 mb-2.5">
              <div className="flex items-center justify-between text-[10px]">
                <span className="font-bold uppercase tracking-wider text-indigo-300">
                  Lv.{level.level} {level.name}
                </span>
                <span className="text-slate-400 font-mono">{userXP} XP</span>
              </div>
              <div className="w-full h-1.5 bg-white/[0.08] rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-indigo-500 via-blue-500 to-emerald-400 rounded-full transition-all duration-300"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
            </div>

            {/* Metrics Chips: Coins, Streak, Plan */}
            <div className="grid grid-cols-3 gap-1.5 pt-1 border-t border-white/[0.06]">
              {/* Coins */}
              <div
                className="flex items-center justify-center gap-1 py-1 px-1.5 rounded-lg bg-amber-400/10 border border-amber-400/20 text-amber-300 text-[10px] font-bold"
                title="Weekly coins: Resets to 10 every week if used"
              >
                <Coins className="w-3 h-3 text-amber-400 shrink-0" />
                <span>{userCoins}</span>
              </div>

              {/* Streak */}
              <div
                className="flex items-center justify-center gap-1 py-1 px-1.5 rounded-lg bg-orange-500/10 border border-orange-500/20 text-orange-300 text-[10px] font-bold"
                title="Current focus streak"
              >
                <Flame className="w-3 h-3 text-orange-400 shrink-0" />
                <span>{currentStreak}d</span>
              </div>

              {/* Plan */}
              <div
                className="flex items-center justify-center gap-1 py-1 px-1.5 rounded-lg bg-indigo-500/10 border border-indigo-500/20 text-indigo-300 text-[10px] font-bold uppercase"
              >
                <Crown className="w-3 h-3 text-indigo-400 shrink-0" />
                <span>{isFreePlan ? 'Free' : plan}</span>
              </div>
            </div>
          </div>

          {/* ── Relevant Menu Actions ───────────────────────────────────── */}
          <div className="space-y-0.5">
            {/* View Profile */}
            <button
              onClick={() => {
                onClose();
                onOpenOwnProfile?.();
              }}
              className="w-full flex items-center justify-between px-3 py-2 rounded-xl text-slate-300 hover:text-white hover:bg-white/[0.06] transition-colors cursor-pointer group"
            >
              <div className="flex items-center gap-2.5">
                <User className="w-4 h-4 text-slate-400 group-hover:text-indigo-400 transition-colors" />
                <span className="font-medium text-xs">My Profile</span>
              </div>
              <ChevronRight className="w-3.5 h-3.5 text-white/20 group-hover:text-white/50" />
            </button>

            {/* To-Do & Tasks Queue */}
            <button
              onClick={() => {
                onClose();
                onOpenTasks?.();
              }}
              className="w-full flex items-center justify-between px-3 py-2 rounded-xl text-slate-300 hover:text-white hover:bg-white/[0.06] transition-colors cursor-pointer group"
            >
              <div className="flex items-center gap-2.5">
                <ListTodo className="w-4 h-4 text-slate-400 group-hover:text-indigo-400 transition-colors" />
                <span className="font-medium text-xs">To-Do List</span>
              </div>
              {pendingTasksCount > 0 ? (
                <span className="text-[10px] font-bold px-1.5 py-0.2 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                  {pendingTasksCount}
                </span>
              ) : (
                <ChevronRight className="w-3.5 h-3.5 text-white/20 group-hover:text-white/50" />
              )}
            </button>

            {/* Clock In / Out */}
            <button
              onClick={() => {
                onClose();
                if (onOpenClock) {
                  onOpenClock();
                } else if (onToggleClockIn) {
                  onToggleClockIn();
                }
              }}
              className="w-full flex items-center justify-between px-3 py-2 rounded-xl text-slate-300 hover:text-white hover:bg-white/[0.06] transition-colors cursor-pointer group"
            >
              <div className="flex items-center gap-2.5">
                <Clock className="w-4 h-4 text-slate-400 group-hover:text-indigo-400 transition-colors" />
                <span className="font-medium text-xs">Clock In / Out</span>
              </div>
              <span
                className={`text-[9px] font-bold px-1.5 py-0.5 rounded-full border ${
                  isClockedIn
                    ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                    : 'bg-white/[0.04] text-slate-400 border-white/10'
                }`}
              >
                {isClockedIn ? 'Active' : 'Off Clock'}
              </span>
            </button>

            {/* Study Analytics */}
            <button
              onClick={() => {
                onClose();
                onOpenActivities?.();
              }}
              className="w-full flex items-center justify-between px-3 py-2 rounded-xl text-slate-300 hover:text-white hover:bg-white/[0.06] transition-colors cursor-pointer group"
            >
              <div className="flex items-center gap-2.5">
                <BarChart2 className="w-4 h-4 text-slate-400 group-hover:text-indigo-400 transition-colors" />
                <span className="font-medium text-xs">Analytics & Insights</span>
              </div>
              <ChevronRight className="w-3.5 h-3.5 text-white/20 group-hover:text-white/50" />
            </button>

            {/* Leaderboards */}
            <button
              onClick={() => {
                onClose();
                onOpenLeaderboard?.();
              }}
              className="w-full flex items-center justify-between px-3 py-2 rounded-xl text-slate-300 hover:text-white hover:bg-white/[0.06] transition-colors cursor-pointer group"
            >
              <div className="flex items-center gap-2.5">
                <Trophy className="w-4 h-4 text-slate-400 group-hover:text-amber-400 transition-colors" />
                <span className="font-medium text-xs">Leaderboards</span>
              </div>
              <ChevronRight className="w-3.5 h-3.5 text-white/20 group-hover:text-white/50" />
            </button>

            {/* Focus Rooms */}
            <button
              onClick={() => {
                onClose();
                onOpenFocusRooms?.();
              }}
              className="w-full flex items-center justify-between px-3 py-2 rounded-xl text-slate-300 hover:text-white hover:bg-white/[0.06] transition-colors cursor-pointer group"
            >
              <div className="flex items-center gap-2.5">
                <Users className="w-4 h-4 text-slate-400 group-hover:text-indigo-400 transition-colors" />
                <span className="font-medium text-xs">Focus Rooms</span>
              </div>
              <ChevronRight className="w-3.5 h-3.5 text-white/20 group-hover:text-white/50" />
            </button>

            {/* Study Friends */}
            <button
              onClick={() => {
                onClose();
                onOpenFriends?.();
              }}
              className="w-full flex items-center justify-between px-3 py-2 rounded-xl text-slate-300 hover:text-white hover:bg-white/[0.06] transition-colors cursor-pointer group"
            >
              <div className="flex items-center gap-2.5">
                <Users className="w-4 h-4 text-slate-400 group-hover:text-indigo-400 transition-colors" />
                <span className="font-medium text-xs">Study Friends</span>
              </div>
              <ChevronRight className="w-3.5 h-3.5 text-white/20 group-hover:text-white/50" />
            </button>

            {/* Room Settings (contextual if inside a focus room) */}
            {onOpenRoomSettings && (
              <button
                onClick={() => {
                  onClose();
                  onOpenRoomSettings();
                }}
                className="w-full flex items-center justify-between px-3 py-2 rounded-xl text-slate-300 hover:text-white hover:bg-white/[0.06] transition-colors cursor-pointer group"
              >
                <div className="flex items-center gap-2.5">
                  <Sliders className="w-4 h-4 text-slate-400 group-hover:text-indigo-400 transition-colors" />
                  <span className="font-medium text-xs">Room Settings</span>
                </div>
                <ChevronRight className="w-3.5 h-3.5 text-white/20 group-hover:text-white/50" />
              </button>
            )}

            <div className="my-1.5 border-t border-white/[0.06]" />

            {/* Membership & Upgrade */}
            <button
              onClick={() => {
                onClose();
                if (onOpenPlansModal) {
                  onOpenPlansModal();
                } else {
                  setShowPaymentModal(true);
                }
              }}
              className="w-full flex items-center justify-between px-3 py-2 rounded-xl text-slate-300 hover:text-white hover:bg-white/[0.06] transition-colors cursor-pointer group"
            >
              <div className="flex items-center gap-2.5">
                <Crown className="w-4 h-4 text-amber-400" />
                <span className="font-medium text-xs">Membership Plans</span>
              </div>
              {isFreePlan ? (
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-gradient-to-r from-indigo-500 to-purple-600 text-white shadow-sm">
                  Upgrade
                </span>
              ) : (
                <span className="text-[10px] text-amber-300 font-bold">Active</span>
              )}
            </button>

            {/* App Settings */}
            <button
              onClick={() => {
                onClose();
                onOpenSettings?.();
              }}
              className="w-full flex items-center justify-between px-3 py-2 rounded-xl text-slate-300 hover:text-white hover:bg-white/[0.06] transition-colors cursor-pointer group"
            >
              <div className="flex items-center gap-2.5">
                <Settings className="w-4 h-4 text-slate-400 group-hover:text-indigo-400 transition-colors" />
                <span className="font-medium text-xs">Settings</span>
              </div>
              <ChevronRight className="w-3.5 h-3.5 text-white/20 group-hover:text-white/50" />
            </button>

            <div className="my-1.5 border-t border-white/[0.06]" />

            {/* Logout */}
            <button
              onClick={handleLogout}
              className="w-full flex items-center justify-between px-3 py-2 rounded-xl text-rose-300/80 hover:text-rose-200 hover:bg-rose-500/10 transition-colors cursor-pointer group"
            >
              <div className="flex items-center gap-2.5">
                <LogOut className="w-4 h-4 text-rose-400 group-hover:text-rose-300 transition-colors" />
                <span className="font-medium text-xs">Log Out</span>
              </div>
              <ChevronRight className="w-3.5 h-3.5 text-rose-400/40 group-hover:text-rose-300" />
            </button>
          </div>
        </motion.div>
      </AnimatePresence>

      {/* Unified Choose Plan Modal */}
      <PlusModal
        isOpen={showPaymentModal}
        onClose={() => setShowPaymentModal(false)}
      />
    </>
  );
};
