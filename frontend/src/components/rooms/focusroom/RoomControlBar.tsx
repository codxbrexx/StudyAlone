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
import { UniversalBottomNav } from '@/components/navigation/UniversalBottomNav';

interface RoomControlBarProps {
  onOpenScenePicker?: () => void;
  onOpenAudioSettings?: () => void;
}

/**
 * Floating bottom-center control bar (FOCUSROOM_JOIN_UI.md §18).
 * Translucent glass toolbar containing live media controls (Mic, Camera, Screen Share),
 * ambient sound/scene triggers, and audio playback status, unified with UniversalBottomNav.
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
  const activeRoom = useRoomStore((s) => s.activeRoom);
  const syncWithRoomAudio = useRoomStore((s) => s.syncWithRoomAudio);
  const toggleSyncWithRoomAudio = useRoomStore((s) => s.toggleSyncWithRoomAudio);
  const setRoomAmbient = useRoomStore((s) => s.setRoomAmbient);

  const [isAudioPlaying, setIsAudioPlaying] = useState(true);
  const [isVolumeMuted, setIsVolumeMuted] = useState(false);
  const [isMoreOpen, setIsMoreOpen] = useState(false);

  const handleLeave = () => {
    leaveRoom();
    navigate('/dashboard');
    toast.info('You left the focus room.');
  };

  return (
    <div className="fixed bottom-4 sm:bottom-6 left-1/2 -translate-x-1/2 z-40 max-w-[96vw] flex flex-col items-center gap-2">
      {/* Universal Navigation Dock: same as the dashboard */}
      <UniversalBottomNav isInRoom={true} />
      {/* Mobile Overflow Popover Menu */}
      {isMoreOpen && (
        <div className="sm:hidden bg-[#1e1e1f] border border-[#343435] rounded-2xl p-3 shadow-2xl flex items-center gap-3 animate-in fade-in slide-in-from-bottom-2 text-white">
          <button
            type="button"
            onClick={() => {
              if (onOpenScenePicker) onOpenScenePicker();
              setIsMoreOpen(false);
            }}
            className="flex flex-col items-center gap-1 text-[10px] text-white/80 hover:text-white p-1"
          >
            <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center">
              <ImageIcon className="w-4 h-4" />
            </div>
            <span>Scene</span>
          </button>

          <button
            type="button"
            onClick={() => {
              if (onOpenAudioSettings) onOpenAudioSettings();
              setIsMoreOpen(false);
            }}
            className="flex flex-col items-center gap-1 text-[10px] text-white/80 hover:text-white p-1"
          >
            <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center">
              <Disc className="w-4 h-4" />
            </div>
            <span>Sounds</span>
          </button>

          <button
            type="button"
            onClick={() => {
              toggleScreenShare();
              setIsMoreOpen(false);
            }}
            className="flex flex-col items-center gap-1 text-[10px] text-white/80 hover:text-white p-1"
          >
            <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center">
              <Monitor className="w-4 h-4" />
            </div>
            <span>Share</span>
          </button>
        </div>
      )}

      <div className="focusroom-glass px-2.5 sm:px-3.5 py-2 rounded-full flex items-center gap-1.5 sm:gap-2.5 shadow-2xl backdrop-blur-xl border border-white/10 text-white">
        {/* Track / Room Ambience Pill */}
        <div className="hidden sm:flex items-center gap-1.5 pl-1 pr-2.5 py-1 rounded-full bg-white/5 border border-white/10 text-[11px] text-white/80 max-w-[220px]">
          <button
            type="button"
            onClick={() => {
              const nextState = !isAudioPlaying;
              setIsAudioPlaying(nextState);
              if (activeRoom) {
                setRoomAmbient(activeRoom.ambientPreset || 'lofi', nextState);
              }
            }}
            className="w-6 h-6 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition-colors cursor-pointer shrink-0"
            title={isAudioPlaying ? 'Pause ambient audio' : 'Play ambient audio'}
          >
            {isAudioPlaying ? (
              <Pause className="w-3 h-3 text-emerald-400" />
            ) : (
              <Play className="w-3 h-3 text-white" />
            )}
          </button>
          <span className="capitalize font-medium text-[11px] truncate">
            {activeRoom?.ambientPreset && activeRoom.ambientPreset !== 'none' ? activeRoom.ambientPreset : 'Lo-Fi'}
          </span>
          <button
            type="button"
            onClick={() => {
              toggleSyncWithRoomAudio();
              toast.success(syncWithRoomAudio ? 'Switched to local audio' : 'Synced with Room Ambience');
            }}
            title={syncWithRoomAudio ? 'Room audio synced (click to unlink)' : 'Local audio (click to sync with room)'}
            className={`text-[9px] font-bold px-1.5 py-0.5 rounded-full border transition-all ${
              syncWithRoomAudio
                ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                : 'bg-white/5 text-white/40 border-white/10 hover:text-white/70'
            }`}
          >
            {syncWithRoomAudio ? 'SYNCED' : 'SOLO'}
          </button>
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

        {/* Scene / Wallpaper picker (desktop/tablet) */}
        <button
          type="button"
          onClick={onOpenScenePicker}
          title="Change background scene"
          className="hidden sm:flex w-9 h-9 rounded-full bg-white/5 hover:bg-white/15 items-center justify-center text-white/80 hover:text-white transition-all cursor-pointer"
        >
          <ImageIcon className="w-4 h-4" />
        </button>

        {/* Ambient sound toggle (desktop/tablet) */}
        <button
          type="button"
          onClick={onOpenAudioSettings}
          title="Ambient sound preset"
          className="hidden sm:flex w-9 h-9 rounded-full bg-white/5 hover:bg-white/15 items-center justify-center text-white/80 hover:text-white transition-all cursor-pointer"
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
          className={`hidden sm:flex w-9 h-9 rounded-full items-center justify-center transition-all cursor-pointer ${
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
          onClick={() => setIsMoreOpen(!isMoreOpen)}
          title="More options"
          className={`w-9 h-9 rounded-full flex items-center justify-center transition-all cursor-pointer ${
            isMoreOpen ? 'bg-white/20 text-white' : 'bg-white/5 text-white/80 hover:bg-white/15'
          }`}
        >
          <MoreHorizontal className="w-4 h-4" />
        </button>

        {/* Leave Room */}
        <button
          type="button"
          onClick={handleLeave}
          title="Leave focus room"
          className="w-9 h-9 rounded-full bg-red-500/20 text-red-400 border border-red-500/30 hover:bg-red-500 hover:text-white transition-all cursor-pointer flex items-center justify-center ml-0.5"
        >
          <LogOut className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
