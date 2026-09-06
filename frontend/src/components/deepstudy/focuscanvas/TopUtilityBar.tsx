import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Flame, Trophy, Activity, BarChart2, ChevronDown, LogOut, Users, Clock, Edit3, Menu, X, Settings, Gift, Sparkles, Mail } from 'lucide-react';
import { IconButton } from '../IconButton';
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
  isActivitiesModalOpen: boolean;
  setIsActivitiesModalOpen: (val: boolean) => void;
  isLeaderboardOpen: boolean;
  setIsLeaderboardOpen: (val: boolean) => void;
  isFocusRoomsModalOpen: boolean;
  setIsFocusRoomsModalOpen: (val: boolean) => void;
  userName: string;
  setIsProfilePanelOpen: (val: boolean) => void;
  isClockedIn?: boolean;
  onToggleClockIn?: () => void;
  setIsClockedIn?: (val: boolean) => void;
  onOpenOwnProfile?: () => void;
  onOpenSettings?: () => void;
}

export const TopUtilityBar: React.FC<TopUtilityBarProps> = ({
  isMinimalDisplayMode,
  isStreakPopoverOpen,
  setIsStreakPopoverOpen,
  isActivitiesModalOpen,
  setIsActivitiesModalOpen,
  isLeaderboardOpen,
  setIsLeaderboardOpen,
  isFocusRoomsModalOpen,
  setIsFocusRoomsModalOpen,
  userName,
  isClockedIn = false,
  onToggleClockIn,
  setIsClockedIn,
  onOpenOwnProfile,
  onOpenSettings,
}) => {
  const activeRoom = useRoomStore((s) => s.activeRoom);
  const leaveRoom = useRoomStore((s) => s.leaveRoom);
  const { sessions, clockEntries } = useHistoryStore();
  const { xpSummary, equippedFrame, fetchXpSummary } = useBadgeStore();
  const userLevel = xpSummary?.level || 1;
  const userLevelDef = getLevelDef(userLevel);
  const userRankColor = getRankColor(userLevel, xpSummary?.totalXP);
  const dynamicSat = calculateDynamicSaturation(userLevel, xpSummary?.totalXP);

  useEffect(() => {
    fetchXpSummary();
  }, [fetchXpSummary]);

  const combinedHistory = [
    ...(sessions || []),
    ...((clockEntries || []).map((c: any) => ({
      type: 'work',
      startTime: c.clockIn || c.startTime || c.date,
      duration: c.breakTime ? 0 : 30,
    }))),
  ];

  const streakData = computeStreak(
    combinedHistory,
    xpSummary?.currentStreak || 1,
    xpSummary?.longestStreak || 1
  );
  const currentStreak = streakData.current;
  const longestStreak = streakData.longest;

  const { user, refreshUser } = useAuth();
  const [showVerifyModal, setShowVerifyModal] = useState(false);
  const [isClaiming, setIsClaiming] = useState(false);

  const isFreePlan = (user?.subscription?.plan ?? 'free') === 'free';
  const isEmailVerified = Boolean(user?.emailVerified);
  const isGuest = Boolean(user?.isGuest);
  const isPromoActive = new Date() <= new Date('2026-12-25T23:59:59Z');

  const handleClaimOfferMobile = async () => {
    if (!isEmailVerified) {
      setShowVerifyModal(true);
      return;
    }
    setIsClaiming(true);
    try {
      const res = await api.post('/subscription/upgrade', { plan: 'plus' });
      await refreshUser();
      toast.success(res.data?.message || '🎉 1 Year of Plus activated!');
      setIsMobileMenuOpen(false);
    } catch (err: any) {
      const msg = err?.response?.data?.message || 'Failed to claim offer.';
      if (msg.includes('verify your email')) {
        setShowVerifyModal(true);
      } else {
        toast.error(msg);
      }
    } finally {
      setIsClaiming(false);
    }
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
    <header className="relative z-30 flex items-center justify-between px-3 sm:px-8 py-3 sm:py-6">
      {/* official logo StudyAlone */}
      <div className="flex items-center gap-2 sm:gap-3 cursor-pointer select-none shrink-0">
        <div className="flex items-center font-bold tracking-tight text-xl text-white drop-shadow-md">
          <img src={CLOUDINARY_ASSETS.iconLight} alt="Study Alone Icon" className="w-8 h-8 sm:w-10 sm:h-10 object-contain drop-shadow" />
        </div>
        <div className="hidden sm:flex items-center font-bold tracking-tight text-xl text-white drop-shadow-md">
          <span className="font-heading text-[1.2em] xs:text-[1.2em] sm:text-[1.5em] md:text-[1.8em] font-bold tracking-tight transition-colors notranslate text-white opacity-80">Study Alone</span>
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
                  className="absolute right-0 top-11 w-48 bg-[#0c0e14]/35 backdrop-blur-2xl border border-white/20 rounded-xl shadow-2xl py-1 z-50 text-white font-sans overflow-hidden"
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
          className="h-9 px-3 flex items-center gap-1.5 bg-black/25 hover:bg-black/35 border border-white/5 rounded-xl text-xs font-semibold text-white backdrop-blur-md transition-colors cursor-pointer shadow-sm"
        >
          <Flame className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
          <span>{currentStreak}</span>
        </button>

        {/* Floating Streak Popover Card */}
        <AnimatePresence>
          {isStreakPopoverOpen && (
            <motion.div
              initial={{ opacity: 0, y: -10, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.96 }}
              transition={{ duration: 0.15 }}
              className="fixed top-16 left-4 right-4 sm:left-auto sm:right-48 z-50 w-auto sm:w-64 max-w-xs mx-auto sm:mx-0 bg-[#2b3136]/95 backdrop-blur-xl border border-white/10 rounded-2xl p-4 sm:p-5 text-white shadow-2xl select-none font-sans space-y-3"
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

              <div className="bg-[#21262a] border border-white/5 rounded-xl px-3.5 py-2.5 flex items-center justify-between text-xs font-semibold mt-2">
                <span className="text-white/70">Best Streak</span>
                <div className="flex items-center gap-1.5 text-white">
                  <Trophy className="w-3.5 h-3.5 text-amber-400" />
                  <span>{longestStreak} {longestStreak === 1 ? 'day' : 'days'}</span>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <IconButton
          icon={<Activity className="w-3.5 h-3.5 sm:w-4 sm:h-4" />}
          label="Activities"
          isActive={isActivitiesModalOpen}
          onClick={() => setIsActivitiesModalOpen(true)}
          className="w-9 h-9 sm:w-10 sm:h-10"
        />

        <IconButton
          icon={<BarChart2 className="w-3.5 h-3.5 sm:w-4 sm:h-4" />}
          label="Leaderboard"
          isActive={isLeaderboardOpen}
          onClick={() => setIsLeaderboardOpen(true)}
          className="w-9 h-9 sm:w-10 sm:h-10"
        />

        <IconButton
          icon={<Users className="w-3.5 h-3.5 sm:w-4 sm:h-4" />}
          label="Focus Rooms"
          isActive={isFocusRoomsModalOpen}
          onClick={() => setIsFocusRoomsModalOpen(true)}
          className="w-9 h-9 sm:w-10 sm:h-10"
        />

        {/* Clock In / Clock Out Navigation Pill */}
        <button
          onClick={() => {
            if (onToggleClockIn) {
              onToggleClockIn();
            } else if (setIsClockedIn) {
              const nextState = !isClockedIn;
              setIsClockedIn(nextState);
              if (nextState) {
                toast.success('Clocked in! Focus session logged.');
              } else {
                toast.info('Clocked out. Session saved!');
              }
            }
          }}
          className={`h-9 px-2.5 sm:px-3 flex items-center gap-1.5 rounded-xl text-xs font-semibold backdrop-blur-md transition-all cursor-pointer shadow-sm ${isClockedIn
              ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 hover:bg-emerald-500/30'
              : 'bg-black/25 hover:bg-black/35 text-white/80 hover:text-white border border-white/5'
            }`}
          title={isClockedIn ? 'Click to Clock Out' : 'Click to Clock In'}
        >
          <Clock className="w-3.5 h-3.5 text-emerald-400" />
          <span className="hidden sm:inline">{isClockedIn ? 'Clocked In' : 'Clock In'}</span>
        </button>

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
            onOpenFocusRooms={() => setIsFocusRoomsModalOpen(true)}
            onOpenRoomSettings={() => {
              setIsProfileDropdownOpen(false);
              setIsRoomSettingsModalOpen(true);
            }}
            onOpenOwnProfile={onOpenOwnProfile}
            onOpenSettings={onOpenSettings}
          />
        </div>
      </div>

      {/* Small Devices / Mobile Top-Right Menu */}
      <div className="md:hidden relative">
        <button
          type="button"
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          className="flex items-center justify-center w-9 h-9 rounded-xl bg-[#0c0e14]/40 hover:bg-[#0c0e14]/60 backdrop-blur-xl border border-white/20 text-white shadow-lg cursor-pointer transition-all active:scale-95"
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
                className="absolute right-0 top-12 z-50 w-72 max-w-[calc(100vw-1.5rem)] bg-[#0c0e14]/95 backdrop-blur-2xl border border-white/20 rounded-2xl shadow-2xl p-4 text-white font-sans select-none space-y-3"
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
                        className="text-[10px] text-purple-300 hover:text-purple-200 flex items-center gap-1 cursor-pointer"
                      >
                        <Edit3 className="w-2.5 h-2.5" />
                        <span>Edit Profile / Room</span>
                      </button>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="p-1 rounded-lg text-white/50 hover:text-white hover:bg-white/10 cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                {/* Early Bird & Verification Mobile Actions */}
                {!isGuest && isFreePlan && isPromoActive && (
                  <button
                    type="button"
                    onClick={handleClaimOfferMobile}
                    disabled={isClaiming}
                    className="w-full py-2.5 px-3 rounded-xl text-xs font-bold flex items-center justify-between transition-all cursor-pointer bg-gradient-to-r from-amber-500/25 via-orange-500/20 to-emerald-500/25 border border-amber-500/40 text-amber-200 hover:brightness-110 shadow-sm"
                  >
                    <div className="flex items-center gap-2">
                      <Gift className="w-4 h-4 text-amber-400" />
                      <span>Claim 1-Year Plus Free</span>
                    </div>
                    <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                  </button>
                )}

                {!isGuest && !isEmailVerified && (
                  <button
                    type="button"
                    onClick={() => {
                      setIsMobileMenuOpen(false);
                      setShowVerifyModal(true);
                    }}
                    className="w-full py-2 px-3 rounded-xl text-xs font-semibold flex items-center justify-between transition-all cursor-pointer bg-violet-500/20 border border-violet-500/40 text-violet-200 hover:bg-violet-500/30"
                  >
                    <div className="flex items-center gap-2">
                      <Mail className="w-3.5 h-3.5 text-violet-400" />
                      <span>Verify Email Address</span>
                    </div>
                    <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
                  </button>
                )}

                {/* 2. Clock In / Out Full Button */}
                <button
                  type="button"
                  onClick={() => {
                    if (onToggleClockIn) {
                      onToggleClockIn();
                    } else if (setIsClockedIn) {
                      const nextState = !isClockedIn;
                      setIsClockedIn(nextState);
                      if (nextState) {
                        toast.success('Clocked in! Focus session logged.');
                      } else {
                        toast.info('Clocked out. Session saved!');
                      }
                    }
                  }}
                  className={`w-full py-2 px-3 rounded-xl text-xs font-semibold flex items-center justify-between transition-all cursor-pointer border ${
                    isClockedIn
                      ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40 hover:bg-emerald-500/30'
                      : 'bg-white/5 hover:bg-white/10 text-white/80 hover:text-white border-white/10'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <Clock className="w-3.5 h-3.5 text-emerald-400" />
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
                  className="flex items-center justify-between p-2.5 rounded-xl bg-white/5 border border-white/10 cursor-pointer hover:bg-white/10 transition-colors"
                >
                  <div className="flex items-center gap-2">
                    <Flame className="w-4 h-4 text-amber-400 fill-amber-400" />
                    <div className="text-left">
                      <p className="text-xs font-bold text-white leading-tight">
                        {currentStreak} {currentStreak === 1 ? 'Day Streak' : 'Days Streak'}
                      </p>
                      <p className="text-[10px] text-white/50 leading-tight">Best: {longestStreak} days</p>
                    </div>
                  </div>
                  <Trophy className="w-3.5 h-3.5 text-amber-400/70" />
                </div>

                {/* 4. Utilities Menu List */}
                <div className="space-y-1 pt-1 border-t border-white/10">
                  <button
                    type="button"
                    onClick={() => {
                      setIsMobileMenuOpen(false);
                      setIsActivitiesModalOpen(true);
                    }}
                    className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-white/80 hover:text-white hover:bg-white/10 transition-colors cursor-pointer text-left"
                  >
                    <Activity className="w-4 h-4 text-purple-400" />
                    <span>Activities & Stats</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setIsMobileMenuOpen(false);
                      setIsLeaderboardOpen(true);
                    }}
                    className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-white/80 hover:text-white hover:bg-white/10 transition-colors cursor-pointer text-left"
                  >
                    <BarChart2 className="w-4 h-4 text-amber-400" />
                    <span>Leaderboards & XP</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setIsMobileMenuOpen(false);
                      setIsFocusRoomsModalOpen(true);
                    }}
                    className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-white/80 hover:text-white hover:bg-white/10 transition-colors cursor-pointer text-left"
                  >
                    <Users className="w-4 h-4 text-blue-400" />
                    <span>Focus Together Rooms</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setIsMobileMenuOpen(false);
                      if (onOpenSettings) onOpenSettings();
                    }}
                    className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-white/80 hover:text-white hover:bg-white/10 transition-colors cursor-pointer text-left"
                  >
                    <Settings className="w-4 h-4 text-white/60" />
                    <span>Preferences & Settings</span>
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
                      className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-medium text-rose-400 hover:bg-rose-500/10 transition-colors cursor-pointer text-left mt-1"
                    >
                      <LogOut className="w-3.5 h-3.5" />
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
            toast.success('🎉 Email verified & 1-Year Plus activated!');
          } catch {
            toast.info('Email verified!');
          }
        }}
      />
    </header>
  );
};
