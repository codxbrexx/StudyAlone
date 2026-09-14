import React, { useState } from 'react';
import { toast } from 'sonner';
import { useNoteStore } from '@/store/useNoteStore';
import { useRoomStore, type FocusRoom } from '@/store/useRoomStore';
import { IconButton } from '../IconButton';
import {
  ListTodo,
  CloudRain,
  Music,
  ImageIcon,
  StickyNote,
  Users,
  MessageSquare,
  X,
  Zap,
  History,
  Send,
} from 'lucide-react';
import { UniversalBottomNav } from '@/components/navigation/UniversalBottomNav';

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
}) => {
  const [draft, setDraft] = useState('');
  const sendChatMessage = useRoomStore((s) => s.sendChatMessage);
  const isNotesModalOpen = useNoteStore((s) => s.isNotesModalOpen);
  const setIsNotesModalOpen = useNoteStore((s) => s.setIsNotesModalOpen);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft.trim()) return;
    sendChatMessage(draft.trim());
    setDraft('');
  };

  return (
    <footer className="relative z-30 shrink-0 flex flex-col md:flex-row items-center justify-between px-3 sm:px-8 py-1.5 sm:py-2 pointer-events-none gap-2 mb-2 sm:mb-4 lg:mb-2 pb-[env(safe-area-inset-bottom,0px)]">
      {/* Dock items container for mobile (unified pill) / desktop (left + right split) */}
      <div className="w-full md:w-1/3 flex items-center justify-center md:justify-start pointer-events-auto">
        {!isMinimalDisplayMode && (
          <div className="flex items-center gap-1.5 sm:gap-2 bg-black/50 md:bg-transparent backdrop-blur-xl md:backdrop-blur-none border border-white/10 md:border-none px-2.5 py-1.5 md:p-0 rounded-full shadow-2xl md:shadow-none overflow-x-auto max-w-[95vw] scrollbar-hide no-scrollbar [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
            <IconButton
              icon={<CloudRain className="w-4 h-4 sm:w-5 sm:h-5" />}
              label="White Noises"
              isActive={!!isWhiteNoisesOpen}
              className="w-8 h-8 sm:w-10 sm:h-10 p-1.5 sm:p-2 shrink-0"
              onClick={() => setIsWhiteNoisesOpen && setIsWhiteNoisesOpen(!isWhiteNoisesOpen)}
            />
            <IconButton
              icon={isMediaPanelOpen ? <X className="w-4 h-4 sm:w-5 sm:h-5" /> : <Music className="w-4 h-4 sm:w-5 sm:h-5" />}
              label="Media Player"
              isActive={!!isMediaPanelOpen}
              className="w-8 h-8 sm:w-10 sm:h-10 p-1.5 sm:p-2 shrink-0"
              onClick={() => setIsMediaPanelOpen && setIsMediaPanelOpen(!isMediaPanelOpen)}
            />
            <IconButton
              icon={<ImageIcon className="w-4 h-4 sm:w-5 sm:h-5" />}
              label="Focus Scene Picker"
              isActive={isScenePickerOpen}
              className="w-8 h-8 sm:w-10 sm:h-10 p-1.5 sm:p-2 shrink-0"
              onClick={() => setIsScenePickerOpen(true)}
            />
            <IconButton
              icon={<ListTodo className="w-4 h-4 sm:w-5 sm:h-5" />}
              label="Focus Tasks"
              isActive={isTaskModalOpen}
              className="w-8 h-8 sm:w-10 sm:h-10 p-1.5 sm:p-2 shrink-0"
              onClick={() => setIsTaskModalOpen(true)}
            />
            <IconButton
              icon={isNotesModalOpen ? <X className="w-4 h-4 sm:w-5 sm:h-5" /> : <StickyNote className="w-4 h-4 sm:w-5 sm:h-5" />}
              label="Notes Workspace"
              isActive={isNotesModalOpen}
              className="w-8 h-8 sm:w-10 sm:h-10 p-1.5 sm:p-2 shrink-0"
              onClick={() => setIsNotesModalOpen(!isNotesModalOpen)}
            />

            <div className="w-px h-4 bg-white/20 mx-0.5 md:hidden shrink-0" />

            {/* Right dock icons included in mobile unified bar */}
            <IconButton
              icon={<Users className="w-4 h-4 sm:w-5 sm:h-5" />}
              label="Focus Friends"
              isActive={isFriendsModalOpen}
              className="w-8 h-8 sm:w-10 sm:h-10 p-1.5 sm:p-2 shrink-0 md:hidden"
              onClick={() => setIsFriendsModalOpen(true)}
            />
            <IconButton
              icon={<MessageSquare className="w-4 h-4 sm:w-5 sm:h-5" />}
              label="Global Chat"
              isActive={isChatPanelOpen}
              className="w-8 h-8 sm:w-10 sm:h-10 p-1.5 sm:p-2 shrink-0 md:hidden"
              onClick={() => setIsChatPanelOpen(true)}
            />
            <IconButton
              icon={<Zap className="w-4 h-4 sm:w-5 sm:h-5" />}
              label="Deep Focus Mode"
              isActive={isDeepFocus}
              className="w-8 h-8 sm:w-10 sm:h-10 p-1.5 sm:p-2 shrink-0 md:hidden"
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
            <IconButton
              icon={<History className="w-4 h-4 sm:w-5 sm:h-5" />}
              label={isRealTimeMode ? "Focus Timer View" : "Real-Time Clock View"}
              isActive={isRealTimeMode}
              className="w-8 h-8 sm:w-10 sm:h-10 p-1.5 sm:p-2 shrink-0 md:hidden"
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
        )}
      </div>

      {/* Bottom-Center: Universal Bottom Navigation Bar & Room Chat Input */}
      <div className="w-full md:w-auto flex flex-col items-center justify-center pointer-events-auto gap-1.5 order-first md:order-none">
        {activeRoom && (
          <form onSubmit={handleSend} className="w-full max-w-xs relative group mb-1">
            <input
              type="text"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder={`Message ${activeRoom.name}...`}
              className="w-full h-8 pl-3 pr-8 rounded-full bg-[#1b232a]/85 hover:bg-[#1b232a] border border-white/10 text-xs text-white placeholder:text-white/40 focus:outline-none focus:border-white/20 transition-all backdrop-blur-md shadow-lg"
            />
            <button
              type="submit"
              disabled={!draft.trim()}
              className="absolute right-1 top-1 w-6 h-6 flex items-center justify-center text-white/50 hover:text-white transition-colors cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed bg-black/20 hover:bg-black/40 rounded-full"
            >
              <Send className="w-3 h-3" />
            </button>
          </form>
        )}
        <UniversalBottomNav />
      </div>

      {/* Bottom-Right Utility Dock (Desktop / Large screen) */}
      <div className="hidden md:flex w-1/3 justify-end pointer-events-auto">
        <div className="flex items-center gap-2.5">
          <IconButton
            icon={<Users className="w-5 h-5" />}
            label="Focus Friends"
            isActive={isFriendsModalOpen}
            onClick={() => setIsFriendsModalOpen(true)}
          />
          <IconButton
            icon={<MessageSquare className="w-5 h-5" />}
            label="Global Chat"
            isActive={isChatPanelOpen}
            onClick={() => setIsChatPanelOpen(true)}
          />
          <IconButton
            icon={<Zap className="w-5 h-5" />}
            label="Deep Focus Mode"
            isActive={isDeepFocus}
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
          <IconButton
            icon={<History className="w-5 h-5" />}
            label={isRealTimeMode ? "Focus Timer View" : "Real-Time Clock View"}
            isActive={isRealTimeMode}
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
      </div>
    </footer>
  );
};
