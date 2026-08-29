import React, { useState } from 'react';
import {
  Mic,
  MicOff,
  Video,
  VideoOff,
  Monitor,
  Volume2,
  VolumeX,
  Image as ImageIcon,
  Disc,
  MoreHorizontal,
  LogOut,
  Play,
  Pause,
} from 'lucide-react';
import { useRoomStore } from '@/store/useRoomStore';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';

interface RoomControlBarProps {
  onOpenScenePicker?: () => void;
  onOpenAudioSettings?: () => void;
}

/**
 * Floating bottom-center control bar (FOCUSROOM_JOIN_UI.md §18).
 * Translucent glass toolbar containing live media controls (Mic, Camera, Screen Share),
 * ambient sound/scene triggers, and audio playback status.
 */
export const RoomControlBar: React.FC<RoomControlBarProps> = ({
  onOpenScenePicker,
  onOpenAudioSettings,
}) => {
  const navigate = useNavigate();
  const isMuted = useRoomStore((s) => s.isMuted);
  const isCameraOn = useRoomStore((s) => s.isCameraOn);
  const isScreenSharing = useRoomStore((s) => s.isScreenSharing);
  const toggleMic = useRoomStore((s) => s.toggleMic);
  const toggleCamera = useRoomStore((s) => s.toggleCamera);
  const toggleScreenShare = useRoomStore((s) => s.toggleScreenShare);
  const leaveRoom = useRoomStore((s) => s.leaveRoom);

  const [isAudioPlaying, setIsAudioPlaying] = useState(true);
  const [isVolumeMuted, setIsVolumeMuted] = useState(false);

  const handleLeave = () => {
    leaveRoom();
    navigate('/dashboard');
    toast.info('You left the focus room.');
  };

  return (
    <div className="absolute bottom-5 left-1/2 -translate-x-1/2 z-40 max-w-[92vw] flex items-center gap-3">
      <div className="focusroom-glass px-3.5 py-2 rounded-full flex items-center gap-2.5 shadow-2xl backdrop-blur-xl border border-white/10 text-white">
        {/* Track / Music pill */}
        <div className="hidden sm:flex items-center gap-2 pl-1 pr-3 py-1 rounded-full bg-white/5 border border-white/10 text-[12px] text-white/80 max-w-[200px] truncate">
          <button
            type="button"
            onClick={() => setIsAudioPlaying(!isAudioPlaying)}
            className="w-6 h-6 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition-colors cursor-pointer shrink-0"
            title={isAudioPlaying ? 'Pause audio track' : 'Play audio track'}
          >
            {isAudioPlaying ? (
              <Pause className="w-3 h-3 text-emerald-400" />
            ) : (
              <Play className="w-3 h-3 text-white" />
            )}
          </button>
          <span className="truncate font-medium text-[11px]">
            60 MIN Deep Flow // Spa...
          </span>
        </div>

        {/* Volume toggle */}
        <button
          type="button"
          onClick={() => {
            setIsVolumeMuted(!isVolumeMuted);
            if (onOpenAudioSettings) onOpenAudioSettings();
          }}
          title={isVolumeMuted ? 'Unmute room sound' : 'Mute room sound'}
          className={`w-9 h-9 rounded-full flex items-center justify-center transition-all cursor-pointer ${
            isVolumeMuted
              ? 'bg-white/10 text-white/50 hover:bg-white/15'
              : 'bg-white/5 text-white hover:bg-white/15'
          }`}
        >
          {isVolumeMuted ? (
            <VolumeX className="w-4 h-4 text-red-400" />
          ) : (
            <Volume2 className="w-4 h-4" />
          )}
        </button>

        {/* Scene / Wallpaper picker */}
        <button
          type="button"
          onClick={onOpenScenePicker}
          title="Change background scene"
          className="w-9 h-9 rounded-full bg-white/5 hover:bg-white/15 flex items-center justify-center text-white/80 hover:text-white transition-all cursor-pointer"
        >
          <ImageIcon className="w-4 h-4" />
        </button>

        {/* Ambient sound toggle */}
        <button
          type="button"
          onClick={onOpenAudioSettings}
          title="Ambient sound preset"
          className="w-9 h-9 rounded-full bg-white/5 hover:bg-white/15 flex items-center justify-center text-white/80 hover:text-white transition-all cursor-pointer"
        >
          <Disc className="w-4 h-4" />
        </button>

        <div className="w-px h-5 bg-white/10 mx-0.5" />

        {/* Camera toggle */}
        <button
          type="button"
          onClick={toggleCamera}
          title={isCameraOn ? 'Turn camera off' : 'Turn camera on'}
          className={`w-9 h-9 rounded-full flex items-center justify-center transition-all cursor-pointer ${
            isCameraOn
              ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40'
              : 'bg-red-500/20 text-red-400 border border-red-500/30 hover:bg-red-500/30'
          }`}
        >
          {isCameraOn ? <Video className="w-4 h-4" /> : <VideoOff className="w-4 h-4" />}
        </button>

        {/* Mic toggle */}
        <button
          type="button"
          onClick={toggleMic}
          title={isMuted ? 'Unmute microphone' : 'Mute microphone'}
          className={`w-9 h-9 rounded-full flex items-center justify-center transition-all cursor-pointer ${
            !isMuted
              ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40'
              : 'bg-red-500/20 text-red-400 border border-red-500/30 hover:bg-red-500/30'
          }`}
        >
          {!isMuted ? <Mic className="w-4 h-4" /> : <MicOff className="w-4 h-4" />}
        </button>

        {/* Screen share toggle */}
        <button
          type="button"
          onClick={toggleScreenShare}
          title={isScreenSharing ? 'Stop sharing screen' : 'Share screen'}
          className={`w-9 h-9 rounded-full flex items-center justify-center transition-all cursor-pointer ${
            isScreenSharing
              ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40'
              : 'bg-white/5 text-white/80 hover:bg-white/15'
          }`}
        >
          <Monitor className="w-4 h-4" />
        </button>

        <div className="w-px h-5 bg-white/10 mx-0.5" />

        {/* More Options */}
        <button
          type="button"
          title="More options"
          className="w-9 h-9 rounded-full bg-white/5 hover:bg-white/15 flex items-center justify-center text-white/80 hover:text-white transition-all cursor-pointer"
        >
          <MoreHorizontal className="w-4 h-4" />
        </button>

        {/* Leave Room */}
        <button
          type="button"
          onClick={handleLeave}
          title="Leave focus room"
          className="w-9 h-9 rounded-full bg-red-500/20 text-red-400 border border-red-500/30 hover:bg-red-500 hover:text-white transition-all cursor-pointer flex items-center justify-center ml-1"
        >
          <LogOut className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
