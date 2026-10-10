import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, WifiOff } from 'lucide-react';
import { useRoomStore, type FocusRoom } from '@/store/useRoomStore';
import { RoomTopControls } from './RoomTopControls';

interface RoomHeaderProps {
  room: FocusRoom;
  focusingCount: number;
  participantCount: number;
  isOwner: boolean;
  onOpenParticipants: () => void;
}

export const RoomHeader: React.FC<RoomHeaderProps> = ({
  room,
  focusingCount,
}) => {
  const navigate = useNavigate();
  const realtimeStatus = useRoomStore((s) => s.realtimeStatus);

  return (
    <header className="relative z-40 flex items-center justify-between gap-3 px-5 py-4 font-sans select-none">
      <div className="flex items-center gap-2 min-w-0">
        <button
          type="button"
          onClick={() => navigate('/dashboard')}
          aria-label="Leave room and go back"
          className="w-9 h-9 shrink-0 inline-flex items-center justify-center rounded-full focusroom-glass text-white hover:border-white/30 transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
        </button>

        {/* Room focus count pill */}
        <div className="focusroom-glass h-9 flex items-center gap-2 px-3.5 rounded-full min-w-0 border border-white/10 text-white text-xs font-semibold">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          <span>{focusingCount} focusing</span>
        </div>

        {realtimeStatus === 'unavailable' && (
          <div
            role="status"
            title="Realtime sync is unavailable. Presence, chat, and the room timer won't update live — your connection or this deployment may not support it."
            className="focusroom-glass h-9 flex items-center gap-2 px-3.5 rounded-full min-w-0 border border-amber-400/30 text-amber-300 text-xs font-semibold"
          >
            <WifiOff className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span className="hidden sm:inline">Realtime unavailable</span>
          </div>
        )}
      </div>

      {/* Top Right Floating Controls: Streak | Timer | Stats | Video | RoomIdentity | UserAvatar */}
      <RoomTopControls room={room} />
    </header>
  );
};
