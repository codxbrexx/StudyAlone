import React from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { IconButton } from '../IconButton';
import {
  ListTodo,
  CloudRain,
  Music,
  Image as ImageIcon,
  FileText,
  Users,
  MessageSquare,
  X,
  Zap,
  History,
} from 'lucide-react';

interface BottomDockProps {
  isMinimalDisplayMode: boolean;
  isTaskModalOpen: boolean;
  setIsTaskModalOpen: (val: boolean) => void;
  isRainSoundPlaying: boolean;
  setIsRainSoundPlaying: (val: boolean) => void;
  isMediaPanelOpen: boolean;
  setIsMediaPanelOpen: (val: boolean) => void;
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
}

export const BottomDock: React.FC<BottomDockProps> = ({
  isMinimalDisplayMode,
  isTaskModalOpen,
  setIsTaskModalOpen,
  isRainSoundPlaying,
  setIsRainSoundPlaying,
  isMediaPanelOpen,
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
}) => {
  const navigate = useNavigate();

  return (
    <footer className="relative z-30 flex items-center justify-between px-8 py-6">
      {/* Bottom-Left Utility Dock */}
      {!isMinimalDisplayMode ? (
        <div className="flex items-center gap-3">
          <IconButton
            icon={<ListTodo className="w-5 h-5" />}
            label="Focus Tasks"
            isActive={isTaskModalOpen}
            onClick={() => setIsTaskModalOpen(true)}
          />
          <IconButton
            icon={<CloudRain className="w-5 h-5" />}
            label="Weather Sounds"
            isActive={isRainSoundPlaying}
            onClick={() => setIsRainSoundPlaying(!isRainSoundPlaying)}
          />
          <IconButton
            icon={isMediaPanelOpen ? <X className="w-5 h-5" /> : <Music className="w-5 h-5" />}
            label="Media Player"
            isActive={isMediaPanelOpen}
            onClick={() => setIsMediaPanelOpen(!isMediaPanelOpen)}
          />
          <IconButton
            icon={<ImageIcon className="w-5 h-5" />}
            label="Focus Scene Picker"
            isActive={isScenePickerOpen}
            onClick={() => setIsScenePickerOpen(true)}
          />
          <IconButton
            icon={<FileText className="w-5 h-5" />}
            label="Notes & Tasks"
            onClick={() => navigate('/tasks')}
          />
        </div>
      ) : (
        <div />
      )}

      {/* Bottom-Right Utility Dock */}
      <div className="flex items-center gap-2.5">
        <IconButton
          icon={<Users className="w-5 h-5 text-white/80" />}
          label="Focus Friends"
          isActive={isFriendsModalOpen}
          onClick={() => setIsFriendsModalOpen(true)}
        />
        <IconButton
          icon={<MessageSquare className="w-5 h-5 text-white/80" />}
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
          icon={<History className="w-5 h-5 text-white/80" />}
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
    </footer>
  );
};
