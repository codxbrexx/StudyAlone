import React, { useState } from 'react';
import { toast } from 'sonner';
import { Send } from 'lucide-react';
import { useRoomStore, type FocusRoom } from '@/store/useRoomStore';
import { IconButton } from '../IconButton';
import { ICONS } from '@/constants/icons';

/**
 * Bottom dock: only the controls needed while a focus session is running.
 * Pages, rooms, social, analysis and account live in the workspace sidebar.
 */

interface BottomDockProps {
  isMinimalDisplayMode: boolean;
  isTaskModalOpen: boolean;
  setIsTaskModalOpen: (val: boolean) => void;
  isWhiteNoisesOpen: boolean;
  setIsWhiteNoisesOpen: (val: boolean) => void;
  isMediaPanelOpen: boolean;
  setIsMediaPanelOpen: (val: boolean) => void;
  isScenePickerOpen: boolean;
  setIsScenePickerOpen: (val: boolean) => void;
  isDeepFocus: boolean;
  setIsDeepFocus: (val: boolean) => void;
  isRealTimeMode: boolean;
  setIsRealTimeMode: (val: boolean) => void;
  activeRoom?: FocusRoom | null;
  isClockedIn: boolean;
  onToggleClockIn: () => void;
  isSidebarOpen?: boolean;
  onToggleSidebar?: () => void;
  isNotesModalOpen?: boolean;
  setIsNotesModalOpen?: (val: boolean) => void;
  isChatPanelOpen?: boolean;
  setIsChatPanelOpen?: (val: boolean) => void;
}

const BUTTON_CLASS = 'w-10 h-10 sm:w-11 sm:h-11 p-2 sm:p-2.5 shrink-0';
const ICON_CLASS = 'w-5 h-5 sm:w-6 sm:h-6';
const DIVIDER = <div className="w-px h-5 bg-white/20 mx-1 shrink-0" />;

export const BottomDock: React.FC<BottomDockProps> = ({
  isMinimalDisplayMode,
  isTaskModalOpen,
  setIsTaskModalOpen,
  isWhiteNoisesOpen,
  setIsWhiteNoisesOpen,
  isMediaPanelOpen,
  setIsMediaPanelOpen,
  isScenePickerOpen,
  setIsScenePickerOpen,
  isDeepFocus,
  setIsDeepFocus,
  isRealTimeMode,
  setIsRealTimeMode,
  activeRoom,
  isClockedIn,
  onToggleClockIn,
  isSidebarOpen = false,
  onToggleSidebar,
  isNotesModalOpen = false,
  setIsNotesModalOpen,
  isChatPanelOpen = false,
  setIsChatPanelOpen,
}) => {
  const [draft, setDraft] = useState('');
  const sendChatMessage = useRoomStore((s) => s.sendChatMessage);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft.trim()) return;
    sendChatMessage(draft.trim());
    setDraft('');
  };

  return (
    <footer className="relative z-30 shrink-0 flex flex-col items-center justify-center px-3 sm:px-8 py-1.5 sm:py-2 pointer-events-none gap-2 mb-2 sm:mb-4 lg:mb-3 pb-[env(safe-area-inset-bottom,0px)]">
      {/* Active room chat input */}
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
              aria-label="Send message"
              className="absolute right-1 top-1 w-6 h-6 flex items-center justify-center text-white/50 hover:text-white transition-colors cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed bg-black/20 hover:bg-black/40 rounded-full"
            >
              <Send className="w-3 h-3" />
            </button>
          </form>
        </div>
      )}

      {!isMinimalDisplayMode && (
        <div className="pointer-events-auto flex items-center justify-center w-full px-1 sm:px-2">
          <div className="flex items-center gap-1.5 sm:gap-2 bg-black/25 hover:bg-black/30 backdrop-blur-md border border-white/10 px-2.5 sm:px-4 py-2 rounded-full shadow-[0_8px_32px_rgba(0,0,0,0.37)] transition-all max-w-[96vw] overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {/* Sidebar toggle */}
            {onToggleSidebar && (
              <>
                <IconButton
                  icon={<ICONS.sidebar className={ICON_CLASS} />}
                  label={isSidebarOpen ? 'Close sidebar' : 'Open sidebar'}
                  isActive={isSidebarOpen}
                  className={BUTTON_CLASS}
                  activeClassName="bg-indigo-500/30 text-indigo-300 font-bold border border-indigo-500/50 shadow-lg"
                  onClick={onToggleSidebar}
                />
                {DIVIDER}
              </>
            )}

            {/* Ambience */}
            <IconButton
              icon={<ICONS.scenes className={ICON_CLASS} />}
              label="Scenes"
              isActive={isScenePickerOpen}
              className={BUTTON_CLASS}
              onClick={() => setIsScenePickerOpen(!isScenePickerOpen)}
            />
            <IconButton
              icon={<ICONS.whiteNoise className={ICON_CLASS} />}
              label="White noise"
              isActive={isWhiteNoisesOpen}
              className={BUTTON_CLASS}
              onClick={() => setIsWhiteNoisesOpen(!isWhiteNoisesOpen)}
            />
            <IconButton
              icon={isMediaPanelOpen ? <ICONS.close className={ICON_CLASS} /> : <ICONS.music className={ICON_CLASS} />}
              label="Music"
              isActive={isMediaPanelOpen}
              className={BUTTON_CLASS}
              onClick={() => setIsMediaPanelOpen(!isMediaPanelOpen)}
            />

            {DIVIDER}

            {/* Session */}
            <IconButton
              icon={<ICONS.tasks className={ICON_CLASS} />}
              label="Focus tasks"
              isActive={isTaskModalOpen}
              className={BUTTON_CLASS}
              onClick={() => setIsTaskModalOpen(!isTaskModalOpen)}
            />
            {setIsNotesModalOpen && (
              <IconButton
                icon={<ICONS.notes className={ICON_CLASS} />}
                label="Notes"
                isActive={isNotesModalOpen}
                className={BUTTON_CLASS}
                onClick={() => setIsNotesModalOpen(!isNotesModalOpen)}
              />
            )}
            {setIsChatPanelOpen && (
              <IconButton
                icon={<ICONS.chat className={ICON_CLASS} />}
                label="Friends chat"
                isActive={isChatPanelOpen}
                className={BUTTON_CLASS}
                activeClassName="bg-indigo-500/30 text-indigo-300 font-bold border border-indigo-500/50 shadow-lg"
                onClick={() => setIsChatPanelOpen(!isChatPanelOpen)}
              />
            )}
            <IconButton
              icon={<ICONS.clockInOut className={ICON_CLASS} />}
              label={isClockedIn ? 'Clock out' : 'Clock in'}
              isActive={isClockedIn}
              className={BUTTON_CLASS}
              activeClassName="bg-emerald-500/30 text-emerald-300 font-bold border border-emerald-500/50 shadow-lg"
              onClick={onToggleClockIn}
            />
            <IconButton
              icon={<ICONS.deepFocus className={ICON_CLASS} />}
              label="Deep focus mode"
              isActive={isDeepFocus}
              className={BUTTON_CLASS}
              activeClassName="bg-[#f2d5e5] text-slate-900 font-bold shadow-lg"
              onClick={() => {
                setIsDeepFocus(!isDeepFocus);
                if (!isDeepFocus) {
                  toast.success('Deep focus mode enabled', {
                    description: 'Distractions minimized for maximum flow.',
                  });
                } else {
                  toast.info('Deep focus mode disabled');
                }
              }}
            />
            <IconButton
              icon={isRealTimeMode ? <ICONS.timerView className={ICON_CLASS} /> : <ICONS.realTimeView className={ICON_CLASS} />}
              label={isRealTimeMode ? 'Show focus timer' : 'Show real-time clock'}
              isActive={isRealTimeMode}
              className={BUTTON_CLASS}
              activeClassName="bg-white text-slate-900 font-bold shadow-lg"
              onClick={() => {
                setIsRealTimeMode(!isRealTimeMode);
                toast.info(isRealTimeMode ? 'Returned to focus timer view' : 'Switched to real-time clock');
              }}
            />
          </div>
        </div>
      )}
    </footer>
  );
};
