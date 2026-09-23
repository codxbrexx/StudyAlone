import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { toast } from 'sonner';
import { useNoteStore } from '@/store/useNoteStore';
import { useRoomStore, type FocusRoom } from '@/store/useRoomStore';
import { IconButton } from '../IconButton';
import {
  ImageIcon,
  CloudRain,
  Music,
  ListTodo,
  StickyNote,
  BookMarked,
  Sparkles,
  Users,
  UsersRound,
  Trophy,
  MessageSquare,
  Clock,
  Activity,
  Zap,
  History,
  X,
  Send,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';

interface BottomDockProps {
  isMinimalDisplayMode: boolean;
  isTaskModalOpen: boolean;
  setIsTaskModalOpen: (val: boolean) => void;
  isRainSoundPlaying?: boolean;
  setIsRainSoundPlaying?: (val: boolean) => void;
  isWhiteNoisesOpen?: boolean;
  setIsWhiteNoisesOpen?: (val: boolean) => void;
  isMediaPanelOpen?: boolean;
  setIsMediaPanelOpen?: (val: boolean) => void;
  isScenePickerOpen: boolean;
  setIsScenePickerOpen: (val: boolean) => void;
  isFriendsModalOpen: boolean;
  setIsFriendsModalOpen: (val: boolean) => void;
  isChatPanelOpen: boolean;
  setIsChatPanelOpen: (val: boolean) => void;
  isDeepFocus: boolean;
  setIsDeepFocus: (val: boolean) => void;
  isRealTimeMode: boolean;
  setIsRealTimeMode: (val: boolean) => void;
  activeRoom?: FocusRoom | null;
  isActivitiesModalOpen?: boolean;
  setIsActivitiesModalOpen?: (val: boolean) => void;
  isLeaderboardOpen?: boolean;
  setIsLeaderboardOpen?: (val: boolean) => void;
  isFocusRoomsModalOpen?: boolean;
  setIsFocusRoomsModalOpen?: (val: boolean) => void;
  isJournalModalOpen?: boolean;
  setIsJournalModalOpen?: (val: boolean) => void;
  isAiStudyModalOpen?: boolean;
  setIsAiStudyModalOpen?: (val: boolean) => void;
  isClockedIn?: boolean;
  onToggleClockIn?: () => void;
}

export const BottomDock: React.FC<BottomDockProps> = ({
  isMinimalDisplayMode,
  isTaskModalOpen,
  setIsTaskModalOpen,
  isWhiteNoisesOpen = false,
  setIsWhiteNoisesOpen,
  isMediaPanelOpen = false,
  setIsMediaPanelOpen,
  isScenePickerOpen,
  setIsScenePickerOpen,
  isFriendsModalOpen,
  setIsFriendsModalOpen,
  isChatPanelOpen,
  setIsChatPanelOpen,
  isDeepFocus,
  setIsDeepFocus,
  isRealTimeMode,
  setIsRealTimeMode,
  activeRoom,
  isActivitiesModalOpen = false,
  setIsActivitiesModalOpen,
  isLeaderboardOpen = false,
  setIsLeaderboardOpen,
  isFocusRoomsModalOpen = false,
  setIsFocusRoomsModalOpen,
  isJournalModalOpen = false,
  setIsJournalModalOpen,
  isAiStudyModalOpen = false,
  setIsAiStudyModalOpen,
  isClockedIn = false,
  onToggleClockIn,
}) => {
  const navigate = useNavigate();
  const location = useLocation();
  const [draft, setDraft] = useState('');
  const sendChatMessage = useRoomStore((s) => s.sendChatMessage);
  const isNotesModalOpen = useNoteStore((s) => s.isNotesModalOpen);
  const setIsNotesModalOpen = useNoteStore((s) => s.setIsNotesModalOpen);

  const dockRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  const updateScrollAffordance = () => {
    const el = dockRef.current;
    if (!el) return;
    const hasOverflow = el.scrollWidth > el.clientWidth + 4;
    setCanScrollLeft(el.scrollLeft > 6);
    setCanScrollRight(hasOverflow && el.scrollLeft + el.clientWidth < el.scrollWidth - 6);
  };

  useEffect(() => {
    const el = dockRef.current;
    if (!el) return;
    updateScrollAffordance();
    el.addEventListener('scroll', updateScrollAffordance, { passive: true });
    window.addEventListener('resize', updateScrollAffordance);
    return () => {
      el.removeEventListener('scroll', updateScrollAffordance);
      window.removeEventListener('resize', updateScrollAffordance);
    };
  }, []);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft.trim()) return;
    sendChatMessage(draft.trim());
    setDraft('');
  };

  return (
    <footer className="relative z-30 shrink-0 flex flex-col items-center justify-center px-3 sm:px-8 py-1.5 sm:py-2 pointer-events-none gap-2 mb-2 sm:mb-4 lg:mb-3 pb-[env(safe-area-inset-bottom,0px)]">
      {/* Active Room Chat Bar (if in active room) */}
      {activeRoom && (
        <div className="pointer-events-auto mb-1">
          <form onSubmit={handleSend} className="w-full max-w-xs relative group">
            <input
              type="text"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder={`Message ${activeRoom.name}...`}
              className="w-full h-8 pl-3 pr-8 rounded-full bg-black/25 hover:bg-black/35 border border-white/10 text-xs text-white placeholder:text-white/40 focus:outline-none focus:border-white/20 transition-all backdrop-blur-md shadow-sm"
            />
            <button
              type="submit"
              disabled={!draft.trim()}
              className="absolute right-1 top-1 w-6 h-6 flex items-center justify-center text-white/50 hover:text-white transition-colors cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed bg-black/20 hover:bg-black/40 rounded-full"
            >
              <Send className="w-3 h-3" />
            </button>
          </form>
        </div>
      )}

      {/* Unified Bottom Center Dock: All dashboard icons centered, sorted by workflow/use-case */}
      {!isMinimalDisplayMode && (
        <div className="pointer-events-auto flex items-center justify-center w-full px-1 sm:px-2">
          <div className="relative max-w-[96vw] flex items-center">
            {/* Left Edge Gradient Fade & Scroll Affordance (Mobile/Tablet) */}
            {canScrollLeft && (
              <>
                <div className="pointer-events-none absolute left-0 top-0 bottom-0 w-8 bg-gradient-to-r from-black/80 to-transparent rounded-l-full z-10" />
                <button
                  type="button"
                  onClick={() => dockRef.current?.scrollBy({ left: -160, behavior: 'smooth' })}
                  aria-label="Scroll dock left"
                  className="absolute left-1 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full bg-black/80 hover:bg-black border border-white/20 text-white/90 flex items-center justify-center cursor-pointer shadow-lg z-20 transition-all"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                </button>
              </>
            )}

            <div
              ref={dockRef}
              className="flex items-center gap-1.5 sm:gap-2 bg-black/25 hover:bg-black/30 backdrop-blur-md border border-white/10 px-2.5 sm:px-4 py-2 rounded-full shadow-[0_8px_32px_rgba(0,0,0,0.37)] transition-all overflow-x-auto scrollbar-hide no-scrollbar [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden"
            >
            {/* === CATEGORY 1: Atmosphere & Ambience Setup === */}
            {/* Focus Scene Picker */}
            <IconButton
              icon={<ImageIcon className="w-5 h-5 sm:w-6 sm:h-6" />}
              label="Focus Scene Picker"
              isActive={isScenePickerOpen}
              className="w-10 h-10 sm:w-11 sm:h-11 p-2 sm:p-2.5 shrink-0"
              onClick={() => setIsScenePickerOpen(!isScenePickerOpen)}
            />

            {/* White Noises / Ambient Sound */}
            <IconButton
              icon={<CloudRain className="w-5 h-5 sm:w-6 sm:h-6" />}
              label="White Noises"
              isActive={!!isWhiteNoisesOpen}
              className="w-10 h-10 sm:w-11 sm:h-11 p-2 sm:p-2.5 shrink-0"
              onClick={() => setIsWhiteNoisesOpen && setIsWhiteNoisesOpen(!isWhiteNoisesOpen)}
            />

            {/* Media Player */}
            <IconButton
              icon={isMediaPanelOpen ? <X className="w-5 h-5 sm:w-6 sm:h-6" /> : <Music className="w-5 h-5 sm:w-6 sm:h-6" />}
              label="Media Player"
              isActive={!!isMediaPanelOpen}
              className="w-10 h-10 sm:w-11 sm:h-11 p-2 sm:p-2.5 shrink-0"
              onClick={() => setIsMediaPanelOpen && setIsMediaPanelOpen(!isMediaPanelOpen)}
            />

            {/* Divider between Atmosphere and Core Study */}
            <div className="w-px h-5 bg-white/20 mx-1 shrink-0" />

            {/* === CATEGORY 2: Core Deep Work & Cognitive Study === */}
            {/* Focus Tasks */}
            <IconButton
              icon={<ListTodo className="w-5 h-5 sm:w-6 sm:h-6" />}
              label="Focus Tasks"
              isActive={isTaskModalOpen}
              className="w-10 h-10 sm:w-11 sm:h-11 p-2 sm:p-2.5 shrink-0"
              onClick={() => setIsTaskModalOpen(!isTaskModalOpen)}
            />

            {/* Notes Workspace */}
            <IconButton
              icon={isNotesModalOpen ? <X className="w-5 h-5 sm:w-6 sm:h-6" /> : <StickyNote className="w-5 h-5 sm:w-6 sm:h-6" />}
              label="Notes Workspace"
              isActive={isNotesModalOpen}
              className="w-10 h-10 sm:w-11 sm:h-11 p-2 sm:p-2.5 shrink-0"
              onClick={() => setIsNotesModalOpen(!isNotesModalOpen)}
            />

            {/* Learning Journal Card */}
            <IconButton
              icon={<BookMarked className="w-5 h-5 sm:w-6 sm:h-6" />}
              label="Learning Journal"
              isActive={!!isJournalModalOpen || location.pathname.startsWith('/journal')}
              className="w-10 h-10 sm:w-11 sm:h-11 p-2 sm:p-2.5 shrink-0"
              activeClassName="bg-amber-500/30 text-amber-300 font-bold border border-amber-500/50 shadow-lg"
              onClick={() => {
                if (setIsJournalModalOpen) {
                  setIsJournalModalOpen(!isJournalModalOpen);
                } else {
                  navigate('/journal');
                }
              }}
            />

            {/* AI Study Companion Card */}
            <IconButton
              icon={<Sparkles className="w-5 h-5 sm:w-6 sm:h-6" />}
              label="AI Study"
              isActive={!!isAiStudyModalOpen || location.pathname.startsWith('/study')}
              className="w-10 h-10 sm:w-11 sm:h-11 p-2 sm:p-2.5 shrink-0"
              activeClassName="bg-purple-500/30 text-purple-300 font-bold border border-purple-500/50 shadow-lg"
              onClick={() => {
                if (setIsAiStudyModalOpen) {
                  setIsAiStudyModalOpen(!isAiStudyModalOpen);
                } else {
                  navigate('/study');
                }
              }}
            />

            {/* Divider between Core Study and Social */}
            <div className="w-px h-5 bg-white/20 mx-1 shrink-0" />

            {/* === CATEGORY 3: Multiplayer & Community === */}
            {/* Focus Rooms */}
            {setIsFocusRoomsModalOpen && (
              <IconButton
                icon={<Users className="w-5 h-5 sm:w-6 sm:h-6" />}
                label="Focus Rooms"
                isActive={isFocusRoomsModalOpen}
                className="w-10 h-10 sm:w-11 sm:h-11 p-2 sm:p-2.5 shrink-0"
                onClick={() => setIsFocusRoomsModalOpen(!isFocusRoomsModalOpen)}
              />
            )}

            {/* Focus Friends */}
            <IconButton
              icon={<UsersRound className="w-5 h-5 sm:w-6 sm:h-6" />}
              label="Focus Friends"
              isActive={isFriendsModalOpen}
              className="w-10 h-10 sm:w-11 sm:h-11 p-2 sm:p-2.5 shrink-0"
              onClick={() => setIsFriendsModalOpen(!isFriendsModalOpen)}
            />

            {/* Leaderboard & Hubs */}
            {setIsLeaderboardOpen && (
              <IconButton
                icon={<Trophy className="w-5 h-5 sm:w-6 sm:h-6" />}
                label="Leaderboard & Hubs"
                isActive={isLeaderboardOpen}
                className="w-10 h-10 sm:w-11 sm:h-11 p-2 sm:p-2.5 shrink-0"
                onClick={() => setIsLeaderboardOpen(!isLeaderboardOpen)}
              />
            )}

            {/* Friends Chat */}
            <IconButton
              icon={<MessageSquare className="w-5 h-5 sm:w-6 sm:h-6" />}
              label="Friends Chat"
              isActive={isChatPanelOpen}
              className="w-10 h-10 sm:w-11 sm:h-11 p-2 sm:p-2.5 shrink-0"
              onClick={() => setIsChatPanelOpen(!isChatPanelOpen)}
            />

            {/* Divider between Social and Session Control */}
            <div className="w-px h-5 bg-white/20 mx-1 shrink-0" />

            {/* === CATEGORY 4: Focus Control, Tracking & View Modes === */}
            {/* Clock In / Out */}
            {onToggleClockIn && (
              <IconButton
                icon={<Clock className="w-5 h-5 sm:w-6 sm:h-6" />}
                label={isClockedIn ? "Clocked In (Click to Clock Out)" : "Clock In"}
                isActive={isClockedIn}
                className="w-10 h-10 sm:w-11 sm:h-11 p-2 sm:p-2.5 shrink-0"
                activeClassName="bg-emerald-500/30 text-emerald-300 font-bold border border-emerald-500/50 shadow-lg"
                onClick={onToggleClockIn}
              />
            )}

            {/* Activities / Analytics */}
            {setIsActivitiesModalOpen && (
              <IconButton
                icon={<Activity className="w-5 h-5 sm:w-6 sm:h-6" />}
                label="Activities"
                isActive={isActivitiesModalOpen}
                className="w-10 h-10 sm:w-11 sm:h-11 p-2 sm:p-2.5 shrink-0"
                onClick={() => setIsActivitiesModalOpen(!isActivitiesModalOpen)}
              />
            )}

            {/* Deep Focus Mode */}
            <IconButton
              icon={<Zap className="w-5 h-5 sm:w-6 sm:h-6" />}
              label="Deep Focus Mode"
              isActive={isDeepFocus}
              className="w-10 h-10 sm:w-11 sm:h-11 p-2 sm:p-2.5 shrink-0"
              activeClassName="bg-[#f2d5e5] text-slate-900 font-bold shadow-lg"
              onClick={() => {
                const nextState = !isDeepFocus;
                setIsDeepFocus(nextState);
                if (nextState) {
                  toast.success('Deep Focus Mode enabled', {
                    description: 'Distractions minimized for maximum flow.',
                  });
                } else {
                  toast.info('Deep Focus Mode disabled');
                }
              }}
            />

            {/* Real-Time Clock / Focus Timer View */}
            <IconButton
              icon={<History className="w-5 h-5 sm:w-6 sm:h-6" />}
              label={isRealTimeMode ? "Focus Timer View" : "Real-Time Clock View"}
              isActive={isRealTimeMode}
              className="w-10 h-10 sm:w-11 sm:h-11 p-2 sm:p-2.5 shrink-0"
              activeClassName="bg-white text-slate-900 font-bold shadow-lg"
              onClick={() => {
                setIsRealTimeMode(!isRealTimeMode);
                if (!isRealTimeMode) {
                  toast.info('Switched to Real-Time Clock Mode');
                } else {
                  toast.info('Returned to Focus Timer View');
                }
              }}
            />
          </div>

            {/* Right Edge Gradient Fade & Scroll Affordance (Mobile/Tablet) */}
            {canScrollRight && (
              <>
                <div className="pointer-events-none absolute right-0 top-0 bottom-0 w-8 bg-gradient-to-l from-black/80 to-transparent rounded-r-full z-10" />
                <button
                  type="button"
                  onClick={() => dockRef.current?.scrollBy({ left: 160, behavior: 'smooth' })}
                  aria-label="Scroll dock right"
                  className="absolute right-1 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full bg-black/80 hover:bg-black border border-white/20 text-white/90 flex items-center justify-center cursor-pointer shadow-lg z-20 transition-all animate-pulse hover:animate-none"
                >
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </footer>
  );
};
