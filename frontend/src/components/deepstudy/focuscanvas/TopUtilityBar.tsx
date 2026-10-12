import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Flame, Trophy, Activity, BarChart2, ChevronDown, LogOut, Users, Clock, Edit3, Menu, X, Settings, Crown, ListTodo } from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '@/context/AuthContext';
import { EmailVerificationModal } from '@/components/auth/EmailVerificationModal';
import api from '@/services/api';
import { useRoomStore } from '@/store/useRoomStore';
import { useHistoryStore } from '@/store/useHistoryStore';
import { useBadgeStore } from '@/store/useBadgeStore';
import { computeStreak } from '@/utils/streakUtils';
import { ProfileDropdown } from '../ProfileDropdown';
import { RoomSettingsPopover } from '../../rooms/focusroom/RoomSettingsPopover';
import { CLOUDINARY_ASSETS } from '@/constants/cloudinaryAssets';
import { LevelBadge } from '@/components/gamification/LevelBadge';
import { ProfileFrame } from '@/components/gamification/ProfileFrame';
import { getLevelDef, getRankColor, calculateDynamicSaturation } from '@/utils/levelUtils';

interface TopUtilityBarProps {
  isMinimalDisplayMode: boolean;
  isStreakPopoverOpen: boolean;
  setIsStreakPopoverOpen: (val: boolean) => void;
  setIsActivitiesModalOpen: (val: boolean) => void;
  setIsLeaderboardOpen: (val: boolean) => void;
  setIsFocusRoomsModalOpen: (val: boolean) => void;
  userName: string;
  setIsProfilePanelOpen: (val: boolean) => void;
  isClockedIn?: boolean;
  onToggleClockIn?: () => void;
  onOpenOwnProfile?: () => void;
  onOpenSettings?: () => void;
  onOpenPlansModal?: () => void;
  onOpenTasks?: () => void;
  onOpenFriends?: () => void;
  onOpenClock?: () => void;
  isSidebarOpen?: boolean;
  onToggleSidebar?: () => void;
}

export const TopUtilityBar: React.FC<TopUtilityBarProps> = ({
  isMinimalDisplayMode,
  isStreakPopoverOpen,
  setIsStreakPopoverOpen,
  setIsActivitiesModalOpen,
  setIsLeaderboardOpen,
  setIsFocusRoomsModalOpen,
  userName,
  isClockedIn = false,
  onToggleClockIn,
  onOpenOwnProfile,
  onOpenSettings,
  onOpenPlansModal,
  onOpenTasks,
  onOpenFriends,
  onOpenClock,
  isSidebarOpen: _isSidebarOpen = false,
  onToggleSidebar: _onToggleSidebar,
}) => {
  const activeRoom = useRoomStore((s) => s.activeRoom);
  const leaveRoom = useRoomStore((s) => s.leaveRoom);
  const { sessions, clockEntries, fetchHistory } = useHistoryStore();
  const { xpSummary, equippedFrame, fetchXpSummary } = useBadgeStore();
  const userLevel = xpSummary?.level || 1;
  const userLevelDef = getLevelDef(userLevel);
  const userRankColor = getRankColor(userLevel, xpSummary?.totalXP);
  const dynamicSat = calculateDynamicSaturation(userLevel, xpSummary?.totalXP);

  useEffect(() => {
    fetchXpSummary();
    fetchHistory();
  }, [fetchXpSummary, fetchHistory]);

  const combinedHistory = useMemo(() => [
    ...(sessions || []),
    ...((clockEntries || []).map((c: any) => ({
      type: 'work',
      startTime: c.clockIn || c.startTime || c.date,
      duration: c.breakTime ? 0 : 30,
    }))),
  ], [sessions, clockEntries]);

  const navigate = useNavigate();
  const { user, refreshUser, logout } = useAuth();
  const [showVerifyModal, setShowVerifyModal] = useState(false);

  const streakData = useMemo(() => computeStreak(
    combinedHistory,
    xpSummary?.currentStreak ?? user?.currentStreak ?? user?.streak ?? 1,
    xpSummary?.longestStreak ?? user?.longestStreak ?? 1
  ), [combinedHistory, xpSummary, user]);

  const currentStreak = Math.max(
    1,
    xpSummary?.currentStreak ?? user?.currentStreak ?? user?.streak ?? streakData.current ?? 1
  );
  const longestStreak = Math.max(
    currentStreak,
    xpSummary?.longestStreak ?? user?.longestStreak ?? streakData.longest ?? 1
  );

  const handleLogout = () => {
    logout();
    setIsMobileMenuOpen(false);
    toast.info('Logged out successfully');
    navigate('/login');
  };

  const [isProfileDropdownOpen, setIsProfileDropdownOpen] = useState(false);
  const [isRoomSettingsModalOpen, setIsRoomSettingsModalOpen] = useState(false);
  const [isRoomMenuOpen, setIsRoomMenuOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  if (isMinimalDisplayMode) return null;

  const initials = (userName || 'MM')
    .split(' ')
    .map((n) => n[0])
    .join('')
    .substring(0, 2)
    .toUpperCase();

  return (
    <header className="relative z-30 flex items-center justify-between px-3 sm:px-8 py-2.5 sm:py-3.5">
      {/* official logo StudyAlone */}
      <div
        className="flex items-center gap-2.5 sm:gap-3 cursor-pointer select-none shrink-0"
        onClick={() => navigate('/dashboard')}
      >
        <img
          src={CLOUDINARY_ASSETS.iconLight}
          alt="Study Alone Icon"
          className="w-7 h-7 sm:w-8 sm:h-8 object-contain drop-shadow shrink-0"
        />
        <div className="hidden sm:flex items-center font-bold tracking-tight text-white drop-shadow-md">
          <span className="font-heading text-lg sm:text-xl font-bold tracking-tight text-white/90 notranslate">
            StudyAlone
          </span>
        </div>
      </div>

      {/* Desktop Top-Right Utility Cluster */}
      <div className="hidden md:flex items-center gap-1 sm:gap-2 relative max-w-full">
        {/* Active Room Status Pill in Top-Right */}
        {activeRoom && (
          <div className="relative">
            <button
              onClick={() => setIsRoomMenuOpen(!isRoomMenuOpen)}
              className="h-9 flex items-center gap-1.5 bg-purple-500/20 border border-purple-500/40 text-purple-200 px-3 rounded-xl text-xs font-semibold backdrop-blur-md hover:bg-purple-500/30 transition-all cursor-pointer shadow-md"
              title="Room Menu"
            >
              <span className="w-2 h-2 rounded-full bg-purple-400 animate-pulse" />
              <span className="truncate max-w-27.5">{activeRoom.name}</span>
              <ChevronDown className={`w-3.5 h-3.5 text-purple-300 opacity-80 transition-transform ${isRoomMenuOpen ? 'rotate-180' : ''}`} />
            </button>

            <AnimatePresence>
              {isRoomMenuOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 10, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 10, scale: 0.95 }}
                  transition={{ duration: 0.15 }}
                  className="absolute right-0 top-11 w-48 bg-[#1e1e1f] border border-[#343435] rounded-xl shadow-2xl py-1 z-50 text-white font-sans overflow-hidden"
                >
                  <div className="px-3 py-2 border-b border-white/5 flex items-center gap-2 text-xs text-white/70">
                    <Users className="w-3.5 h-3.5" />
                    <span>{activeRoom.participants?.length || 1} members joined</span>
                  </div>
                  <button
                    onClick={() => {
                      leaveRoom();
                      setIsRoomMenuOpen(false);
                      toast.success('Left focus room');
                    }}
                    className="w-full text-left px-3 py-2 text-sm text-rose-400 hover:bg-rose-500/10 transition-colors flex items-center gap-2"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>Leave Room</span>
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}

        {/* Streak pill button */}
        <button
          onClick={() => setIsStreakPopoverOpen(!isStreakPopoverOpen)}
          className="h-9 px-3 flex items-center gap-1.5 bg-[#1e1e1f] hover:bg-[#282829] border border-[#343435] rounded-xl text-xs font-semibold text-white transition-colors cursor-pointer shadow-sm"
        >
          <Flame className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
          <span>{currentStreak}</span>
        </button>

        {/* Floating Streak Popover Card */}
        <AnimatePresence>
          {isStreakPopoverOpen && (
            <>
              <div
                onClick={() => setIsStreakPopoverOpen(false)}
                className="fixed inset-0 z-40 bg-transparent"
              />
              <motion.div
                initial={{ opacity: 0, y: -10, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -10, scale: 0.96 }}
                transition={{ duration: 0.15 }}
                className="fixed top-16 left-4 right-4 sm:left-auto sm:right-48 z-50 w-auto sm:w-64 max-w-xs mx-auto sm:mx-0 bg-[#1e1e1f] border border-[#343435] rounded-2xl p-4 sm:p-5 text-white shadow-2xl select-none font-sans space-y-3"
              >
                <p className="text-xs font-semibold text-white/70">You are on a</p>
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-4xl font-extrabold text-white tracking-tight">{currentStreak}</h3>
                    <p className="text-xs text-white/60 font-medium">
                      {currentStreak === 1 ? 'streak day' : 'streak days'}
                    </p>
                  </div>
                  <Flame className="w-12 h-12 text-amber-500 fill-amber-500 drop-shadow-md" />
                </div>

                <div className="bg-[#282829] border border-[#343435] rounded-xl px-3.5 py-2.5 flex items-center justify-between text-xs font-semibold mt-2">
                  <span className="text-white/70">Best Streak</span>
                  <div className="flex items-center gap-1.5 text-white">
                    <Trophy className="w-3.5 h-3.5 text-amber-400" />
                    <span>{longestStreak} {longestStreak === 1 ? 'day' : 'days'}</span>
                  </div>
                </div>
              </motion.div>
            </>
          )}
        </AnimatePresence>


        {/* Profile & Room Utility cluster */}
        <div className="relative flex items-center gap-1.5 ml-0.5 sm:ml-1">
          <button
            onClick={() => {
              setIsRoomSettingsModalOpen(!isRoomSettingsModalOpen);
              setIsProfileDropdownOpen(false);
            }}
            className="group flex h-9 px-2 sm:px-3.5 items-center justify-center gap-1.5 bg-black/25 hover:bg-black/35 border border-white/5 text-white font-semibold rounded-xl backdrop-blur-md transition-all cursor-pointer shadow-sm"
            title={`Level ${userLevel} ${userLevelDef.title} (${userLevelDef.rankTier.toUpperCase()} RANK · ${dynamicSat}% saturation)`}
          >
            <span
              className="truncate max-w-18.75 sm:max-w-35 tracking-tight text-xs sm:text-sm font-medium"
              style={{ color: userRankColor }}
            >
              {userName}
            </span>
            <LevelBadge level={userLevel} size="xs" />
            <Edit3 className="w-3 h-3 text-white/50 group-hover:text-white transition-colors shrink-0" />
          </button>

          {/* Avatar Circle wrapped in ProfileFrame -> Opens Profile Dropdown Menu */}
          <ProfileFrame frameId={equippedFrame || 'default'} className="ml-1 sm:ml-2 shrink-0">
            <button
              onClick={() => {
                setIsProfileDropdownOpen(!isProfileDropdownOpen);
                setIsRoomSettingsModalOpen(false);
              }}
              className="w-8 h-8 rounded-full bg-black/35 text-white font-extrabold text-xs flex items-center justify-center shadow-md transition-all cursor-pointer overflow-hidden"
              title={userName}
            >
              <span>{initials}</span>
            </button>
          </ProfileFrame>

          {/* Top-Right Floating Popover for Room Handle & Room Settings (Name Pill) */}
          <RoomSettingsPopover
            isOpen={isRoomSettingsModalOpen}
            onClose={() => setIsRoomSettingsModalOpen(false)}
            roomName={activeRoom?.name || userName}
          />

          {/* Top-Right Floating Popover for Profile Menu (Avatar Circle) */}
          <ProfileDropdown
            isOpen={isProfileDropdownOpen}
            onClose={() => setIsProfileDropdownOpen(false)}
            onOpenFocusRooms={() => {
              setIsProfileDropdownOpen(false);
              setIsFocusRoomsModalOpen(true);
            }}
            onOpenRoomSettings={() => {
              setIsProfileDropdownOpen(false);
              setIsRoomSettingsModalOpen(true);
            }}
            onOpenOwnProfile={() => {
              setIsProfileDropdownOpen(false);
              if (onOpenOwnProfile) onOpenOwnProfile();
            }}
            onOpenSettings={() => {
              setIsProfileDropdownOpen(false);
              if (onOpenSettings) onOpenSettings();
            }}
            onOpenPlansModal={() => {
              setIsProfileDropdownOpen(false);
              if (onOpenPlansModal) onOpenPlansModal();
            }}
            onOpenActivities={() => {
              setIsProfileDropdownOpen(false);
              setIsActivitiesModalOpen(true);
            }}
            onOpenLeaderboard={() => {
              setIsProfileDropdownOpen(false);
              setIsLeaderboardOpen(true);
            }}
            onOpenTasks={() => {
              setIsProfileDropdownOpen(false);
              if (onOpenTasks) onOpenTasks();
            }}
            onOpenFriends={() => {
              setIsProfileDropdownOpen(false);
              if (onOpenFriends) onOpenFriends();
            }}
            onOpenClock={() => {
              setIsProfileDropdownOpen(false);
              if (onOpenClock) onOpenClock();
            }}
            onToggleClockIn={onToggleClockIn}
            isClockedIn={isClockedIn}
          />
        </div>
      </div>

      {/* Small Devices / Mobile Top-Right Menu */}
      <div className="md:hidden relative">
        <button
          type="button"
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          className="flex items-center justify-center w-9 h-9 rounded-xl bg-[#1e1e1f] hover:bg-[#282829] border border-[#343435] text-white shadow-sm cursor-pointer transition-all active:scale-95"
          aria-label="Open utilities menu"
        >
          {isMobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
        </button>

        <AnimatePresence>
          {isMobileMenuOpen && (
            <>
              {/* Invisible Backdrop to close menu on tap outside */}
              <div
                onClick={() => setIsMobileMenuOpen(false)}
                className="fixed inset-0 z-40 bg-transparent"
              />

              {/* Mobile Top-Right Utilities Menu */}
              <motion.div
                initial={{ opacity: 0, y: 8, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 8, scale: 0.96 }}
                transition={{ duration: 0.15, ease: 'easeOut' }}
                className="absolute right-0 top-12 z-50 w-72 max-w-[calc(100vw-1.5rem)] max-h-[calc(100vh-4.5rem)] overflow-y-auto bg-[#1e1e1f] border border-[#343435] rounded-2xl shadow-2xl p-4 text-white font-sans select-none space-y-3"
              >
                {/* 1. User Profile Section */}
                <div className="flex items-center justify-between border-b border-white/10 pb-3">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <ProfileFrame frameId={equippedFrame || 'default'} className="w-8 h-8 shrink-0">
                      <div className="w-full h-full rounded-full bg-white/10 text-white font-extrabold text-xs flex items-center justify-center">
                        {initials}
                      </div>
                    </ProfileFrame>
                    <div className="min-w-0 space-y-0.5">
                      <div className="flex items-center gap-1.5">
                        <p className="text-xs font-bold truncate" style={{ color: userRankColor }}>
                          {userName}
                        </p>
                        <LevelBadge level={userLevel} size="xs" />
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setIsMobileMenuOpen(false);
                          setIsRoomSettingsModalOpen(true);
                        }}
                        className="text-[10px] text-white/60 hover:text-white/90 flex items-center gap-1 cursor-pointer transition-colors"
                      >
                        <Edit3 className="w-2.5 h-2.5 text-white/50" />
                        <span>Edit Profile / Room</span>
                      </button>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="p-1 rounded-lg text-white/50 hover:text-white hover:bg-white/10 cursor-pointer transition-colors"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                {/* Membership Plans */}
                <button
                  type="button"
                  onClick={() => {
                    setIsMobileMenuOpen(false);
                    if (onOpenPlansModal) {
                      onOpenPlansModal();
                    } else {
                      navigate('/plans');
                    }
                  }}
                  className="w-full py-2.5 px-3 rounded-xl text-xs font-semibold flex items-center justify-between transition-all cursor-pointer bg-white/5 hover:bg-white/10 text-white/90 border border-white/10 group"
                >
                  <div className="flex items-center gap-2">
                    <Crown className="w-4 h-4 text-white/60 group-hover:text-white/80 transition-colors" />
                    <span>Membership Plans</span>
                  </div>
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-white/10 text-white/80 border border-white/15 font-medium">
                    Upgrade
                  </span>
                </button>

                {/* 2. Clock In / Out Full Button */}
                <button
                  type="button"
                  onClick={() => {
                    if (onToggleClockIn) {
                      onToggleClockIn();
                    }
                  }}
                  className={`w-full py-2 px-3 rounded-xl text-xs font-semibold flex items-center justify-between transition-all cursor-pointer border group ${
                    isClockedIn
                      ? 'bg-white/10 text-white border-white/20 hover:bg-white/15'
                      : 'bg-white/5 hover:bg-white/10 text-white/80 hover:text-white border-white/10'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <Clock className="w-3.5 h-3.5 text-white/60 group-hover:text-white/80 transition-colors" />
                    <span>{isClockedIn ? 'Clocked In' : 'Clock In'}</span>
                  </div>
                  <span className="text-[10px] font-mono opacity-60">
                    {isClockedIn ? 'Active' : 'Offline'}
                  </span>
                </button>

                {/* 3. Streak Card */}
                <div
                  onClick={() => {
                    setIsMobileMenuOpen(false);
                    setIsStreakPopoverOpen(true);
                  }}
                  className="flex items-center justify-between p-2.5 rounded-xl bg-white/5 border border-white/10 cursor-pointer hover:bg-white/10 transition-colors group"
                >
                  <div className="flex items-center gap-2">
                    <Flame className="w-4 h-4 text-white/60 group-hover:text-white/80 transition-colors" />
                    <div className="text-left">
                      <p className="text-xs font-bold text-white leading-tight">
                        {currentStreak} {currentStreak === 1 ? 'Day Streak' : 'Days Streak'}
                      </p>
                      <p className="text-[10px] text-white/50 leading-tight">Best: {longestStreak} days</p>
                    </div>
                  </div>
                  <Trophy className="w-3.5 h-3.5 text-white/40 group-hover:text-white/60 transition-colors" />
                </div>

                {/* 4. Utilities Menu List */}
                <div className="space-y-1 pt-1 border-t border-white/10">
                  {onOpenTasks && (
                    <button
                      type="button"
                      onClick={() => {
                        setIsMobileMenuOpen(false);
                        onOpenTasks();
                      }}
                      className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-white/80 hover:text-white hover:bg-white/10 transition-colors cursor-pointer text-left group"
                    >
                      <ListTodo className="w-4 h-4 text-white/60 group-hover:text-white/80 transition-colors" />
                      <span>To-Do List</span>
                    </button>
                  )}

                  {onOpenFriends && (
                    <button
                      type="button"
                      onClick={() => {
                        setIsMobileMenuOpen(false);
                        onOpenFriends();
                      }}
                      className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-white/80 hover:text-white hover:bg-white/10 transition-colors cursor-pointer text-left group"
                    >
                      <Users className="w-4 h-4 text-white/60 group-hover:text-white/80 transition-colors" />
                      <span>Study Friends</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => {
                      setIsMobileMenuOpen(false);
                      setIsActivitiesModalOpen(true);
                    }}
                    className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-white/80 hover:text-white hover:bg-white/10 transition-colors cursor-pointer text-left group"
                  >
                    <Activity className="w-4 h-4 text-white/60 group-hover:text-white/80 transition-colors" />
                    <span>Activities & Stats</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setIsMobileMenuOpen(false);
                      setIsLeaderboardOpen(true);
                    }}
                    className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-white/80 hover:text-white hover:bg-white/10 transition-colors cursor-pointer text-left group"
                  >
                    <BarChart2 className="w-4 h-4 text-white/60 group-hover:text-white/80 transition-colors" />
                    <span>Leaderboards & XP</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setIsMobileMenuOpen(false);
                      setIsFocusRoomsModalOpen(true);
                    }}
                    className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-white/80 hover:text-white hover:bg-white/10 transition-colors cursor-pointer text-left group"
                  >
                    <Users className="w-4 h-4 text-white/60 group-hover:text-white/80 transition-colors" />
                    <span>Focus Together Rooms</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setIsMobileMenuOpen(false);
                      if (onOpenSettings) onOpenSettings();
                    }}
                    className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-white/80 hover:text-white hover:bg-white/10 transition-colors cursor-pointer text-left group"
                  >
                    <Settings className="w-4 h-4 text-white/60 group-hover:text-white/80 transition-colors" />
                    <span>Preferences & Settings</span>
                  </button>

                  {/* Account Logout */}
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-white/80 hover:text-white hover:bg-white/10 transition-colors cursor-pointer text-left group"
                  >
                    <LogOut className="w-4 h-4 text-white/60 group-hover:text-white/80 transition-colors" />
                    <span>Log Out</span>
                  </button>
                </div>

                {/* 5. Active Room Leave Button (if in active room) */}
                {activeRoom && (
                  <div className="pt-2 border-t border-white/10">
                    <div className="px-2 py-1 flex items-center justify-between text-[11px] text-white/60">
                      <span className="truncate max-w-37.5">Room: {activeRoom.name}</span>
                      <span>{activeRoom.participants?.length || 1} members</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        leaveRoom();
                        setIsMobileMenuOpen(false);
                        toast.success('Left focus room');
                      }}
                      className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-medium text-white/80 hover:text-white hover:bg-white/10 transition-colors cursor-pointer text-left mt-1 group"
                    >
                      <LogOut className="w-3.5 h-3.5 text-white/60 group-hover:text-white/80 transition-colors" />
                      <span>Leave Focus Room</span>
                    </button>
                  </div>
                )}
              </motion.div>
            </>
          )}
        </AnimatePresence>

        {/* Room Settings Popover on mobile */}
        <RoomSettingsPopover
          isOpen={isRoomSettingsModalOpen}
          onClose={() => setIsRoomSettingsModalOpen(false)}
          roomName={activeRoom?.name || userName}
        />
      </div>

      <EmailVerificationModal
        isOpen={showVerifyModal}
        onClose={() => setShowVerifyModal(false)}
        onVerified={async () => {
          try {
            await api.post('/subscription/upgrade', { plan: 'plus' });
            await refreshUser();
            toast.success('Email verified & 1-Year Plus activated!');
          } catch {
            toast.info('Email verified!');
          }
        }}
      />
    </header>
  );
};
