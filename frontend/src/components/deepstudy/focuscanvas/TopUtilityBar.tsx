import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Flame, Trophy, Activity, BarChart2, Video, ChevronDown, LogOut, Users, Clock, Edit3 } from 'lucide-react';
import { IconButton } from '../IconButton';
import { toast } from 'sonner';
import { useRoomStore } from '@/store/useRoomStore';
import { useHistoryStore } from '@/store/useHistoryStore';
import { useBadgeStore } from '@/store/useBadgeStore';
import { computeStreak } from '@/utils/streakUtils';
import { ProfileDropdown } from '../ProfileDropdown';
import { RoomSettingsPopover } from '../../rooms/focusroom/RoomSettingsPopover';
import { CLOUDINARY_ASSETS } from '@/constants/cloudinaryAssets';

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
  const { sessions } = useHistoryStore();
  const { xpSummary } = useBadgeStore();

  const streakData = computeStreak(
    sessions,
    xpSummary?.currentStreak || 0,
    xpSummary?.longestStreak || 0
  );
  const currentStreak = streakData.current;
  const longestStreak = streakData.longest;

  const [isProfileDropdownOpen, setIsProfileDropdownOpen] = useState(false);
  const [isRoomSettingsModalOpen, setIsRoomSettingsModalOpen] = useState(false);
  const [isRoomMenuOpen, setIsRoomMenuOpen] = useState(false);

  if (isMinimalDisplayMode) return null;

  const initials = (userName || 'MM')
    .split(' ')
    .map((n) => n[0])
    .join('')
    .substring(0, 2)
    .toUpperCase();

  return (
    <header className="relative z-30 flex items-center justify-between px-3 sm:px-8 py-3 sm:py-6">
      {/* official logo Deep Study */}
      <div className="flex items-center gap-2 sm:gap-3 cursor-pointer select-none shrink-0">
        <div className="flex items-center font-bold tracking-tight text-xl text-white drop-shadow-md">
          <img src={CLOUDINARY_ASSETS.iconLight} alt="Deep Study Icon" className="w-8 h-8 sm:w-10 sm:h-10 object-contain drop-shadow" />
        </div>
        <div className="hidden sm:flex items-center font-bold tracking-tight text-xl text-white drop-shadow-md">
          <span className="font-heading text-[1.2em] xs:text-[1.2em] sm:text-[1.5em] md:text-[1.8em] font-bold tracking-tight transition-colors notranslate text-white opacity-80">Deep Study</span>
        </div>
      </div>

      {/* Top-Right Utility Cluster */}
      <div className="flex items-center gap-1 sm:gap-2 relative max-w-full">
        {/* Active Room Status Pill in Top-Right */}
        {activeRoom && (
          <div className="relative">
            <button
              onClick={() => setIsRoomMenuOpen(!isRoomMenuOpen)}
              className="h-9 flex items-center gap-1.5 bg-purple-500/20 border border-purple-500/40 text-purple-200 px-3 rounded-xl text-xs font-semibold backdrop-blur-md hover:bg-purple-500/30 transition-all cursor-pointer shadow-md"
              title="Room Menu"
            >
              <span className="w-2 h-2 rounded-full bg-purple-400 animate-pulse" />
              <span className="truncate max-w-[110px]">{activeRoom.name}</span>
              <ChevronDown className={`w-3.5 h-3.5 text-purple-300 opacity-80 transition-transform ${isRoomMenuOpen ? 'rotate-180' : ''}`} />
            </button>

            <AnimatePresence>
              {isRoomMenuOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 10, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 10, scale: 0.95 }}
                  transition={{ duration: 0.15 }}
                  className="absolute right-0 top-11 w-48 bg-[#0c0e14]/90 backdrop-blur-2xl border border-white/10 rounded-xl shadow-2xl py-1 z-50 text-white font-sans overflow-hidden"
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
          icon={<Video className="w-3.5 h-3.5 sm:w-4 sm:h-4" />}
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
            title="Edit Profile Name & Room Settings"
          >
            <span className="truncate max-w-[75px] sm:max-w-[140px] tracking-tight text-xs sm:text-sm font-medium">{userName}</span>
            <Edit3 className="w-3 h-3 text-white/50 group-hover:text-white transition-colors shrink-0" />
          </button>

          {/* Avatar Circle -> Opens Profile Dropdown Menu */}
          <button
            onClick={() => {
              setIsProfileDropdownOpen(!isProfileDropdownOpen);
              setIsRoomSettingsModalOpen(false);
            }}
            className="w-9 h-9 sm:w-9 sm:h-9 ml-1 sm:ml-2 rounded-full bg-black/35 text-white font-extrabold text-xs sm:text-sm flex items-center justify-center ring-2 ring-white/30 hover:ring-white/50 shadow-md transition-all cursor-pointer overflow-hidden shrink-0"
            title={userName}
          >
            <span>{initials}</span>
          </button>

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
    </header>
  );
};
