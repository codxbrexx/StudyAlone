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
  isRainSoundPlaying = false,
  setIsRainSoundPlaying,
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

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft.trim()) return;
    sendChatMessage(draft.trim());
    setDraft('');
  };

  return (
    <footer className="relative z-30 flex items-center justify-between px-8 py-6 pointer-events-none">
      {/* Bottom-Left Utility Dock */}
      <div className="w-1/3 flex justify-start pointer-events-auto">
        {!isMinimalDisplayMode && (
          <div className="flex items-center gap-3">
            <IconButton
              icon={<CloudRain className="w-5 h-5" />}
              label="White Noises"
              isActive={!!isWhiteNoisesOpen}
              onClick={() => setIsWhiteNoisesOpen && setIsWhiteNoisesOpen(!isWhiteNoisesOpen)}
            />
            <IconButton
              icon={isMediaPanelOpen ? <X className="w-5 h-5" /> : <Music className="w-5 h-5" />}
              label="Media Player"
              isActive={!!isMediaPanelOpen}
              onClick={() => setIsMediaPanelOpen && setIsMediaPanelOpen(!isMediaPanelOpen)}
            />
            <IconButton
              icon={<ImageIcon className="w-5 h-5" />}
              label="Focus Scene Picker"
              isActive={isScenePickerOpen}
              onClick={() => setIsScenePickerOpen(true)}
            />
            <IconButton
              icon={<ListTodo className="w-5 h-5" />}
              label="Focus Tasks"
              isActive={isTaskModalOpen}
              onClick={() => setIsTaskModalOpen(true)}
            />
            <IconButton
              icon={useNoteStore((s) => s.isNotesModalOpen) ? <X className="w-5 h-5" /> : <StickyNote className="w-5 h-5" />}
              label="Notes Workspace"
              isActive={useNoteStore((s) => s.isNotesModalOpen)}
              onClick={() => {
                const current = useNoteStore.getState().isNotesModalOpen;
                useNoteStore.getState().setIsNotesModalOpen(!current);
              }}
            />
          </div>
        )}
      </div>

      {/* Bottom-Center Chat Input (Only shown if in a room) */}
      <div className="w-1/3 flex justify-center pointer-events-auto">
        {activeRoom && (
          <form onSubmit={handleSend} className="w-full max-w-sm relative group">
            <input
              type="text"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder={`Message ${activeRoom.name}...`}
              className="w-full h-10 pl-4 pr-10 rounded-full bg-[#1b232a]/80 hover:bg-[#1b232a] border border-white/5 text-sm text-white placeholder:text-white/40 focus:outline-none focus:border-white/20 transition-all backdrop-blur-md shadow-lg"
            />
            <button
              type="submit"
              disabled={!draft.trim()}
              className="absolute right-1 top-1 w-8 h-8 flex items-center justify-center text-white/50 hover:text-white transition-colors cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed bg-black/20 hover:bg-black/40 rounded-full"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        )}
      </div>

      {/* Bottom-Right Utility Dock */}
      <div className="w-1/3 flex justify-end pointer-events-auto">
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
            onClick={() => setIsDeepFocus(!isDeepFocus)}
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
