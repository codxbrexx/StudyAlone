import React from 'react';
import { Crown, Mic, MicOff, Video, MoreHorizontal } from 'lucide-react';
import type { Participant } from '@/store/useRoomStore';

const FALLBACK_AVATAR = 'https://github.com/shadcn.png';

const PRESENCE: Record<string, { dot: string; label: string; tone: string }> = {
  focusing: { dot: 'bg-[#0e9f6e]', label: 'Focusing', tone: 'text-white/70' },
  break: { dot: 'bg-[#f4c95d]', label: 'On break', tone: 'text-white/60' },
  idle: { dot: 'bg-transparent border border-white/40', label: 'Idle', tone: 'text-white/40' },
  away: { dot: 'bg-transparent border border-white/25', label: 'Away', tone: 'text-white/30' },
};

interface ParticipantCardProps {
  participant: Participant;
  isHost: boolean;
  isMe: boolean;
  onOpenProfile: (userId: string) => void;
  compact?: boolean;
}

const ParticipantCardBase: React.FC<ParticipantCardProps> = ({
  participant,
  isHost,
  isMe,
  onOpenProfile,
  compact = false,
}) => {
  const presence = PRESENCE[participant.status || 'focusing'] ?? PRESENCE.focusing;
  const name = participant.user?.name || 'Anonymous';

  return (
    <div
      onClick={() => onOpenProfile(participant.user._id)}
      title={compact ? `${name} — ${presence.label}` : name}
      className={`focusroom-glass w-full rounded-[16px] flex flex-col items-center hover:border-white/20 transition-all cursor-pointer ${
        compact ? 'p-1.5 gap-1' : 'p-2.5 gap-1.5'
      }`}
    >
      <div className="relative">
        <img
          src={participant.user?.picture || FALLBACK_AVATAR}
          alt=""
          className="w-10 h-10 rounded-full object-cover border border-white/15 shadow-sm"
        />
        <span
          className={`absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full ring-2 ring-[#07090c] ${presence.dot}`}
          aria-hidden="true"
        />
      </div>

      <div className="w-full min-w-0 text-center space-y-0.5">
        <div className="flex items-center justify-center gap-1 min-w-0">
          {isHost && (
            <Crown className="w-3 h-3 text-[#f4c95d] shrink-0" aria-label="Host" />
          )}
          <span className="text-[11px] font-bold text-white truncate max-w-[80px]">
            {isMe ? 'You' : name.split(' ')[0]}
          </span>
        </div>

        {!compact && (
          <span className={`block text-[10px] font-medium truncate ${presence.tone}`}>
            {presence.label}
          </span>
        )}
      </div>

      {/* Mic, Camera & Options row */}
      <div className="flex items-center justify-center gap-1.5 pt-0.5 text-white/50">
        <span title={participant.isMuted ? 'Muted' : 'Unmuted'}>
          {participant.isMuted ? (
            <MicOff className="w-3 h-3 text-red-400/80" />
          ) : (
            <Mic className="w-3 h-3 text-emerald-400" />
          )}
        </span>

        {participant.isCameraOn && (
          <span title="Camera On">
            <Video className="w-3 h-3 text-emerald-400" />
          </span>
        )}

        <span title="Options">
          <MoreHorizontal className="w-3 h-3 hover:text-white transition-colors" />
        </span>
      </div>
    </div>
  );
};

export const ParticipantCard = React.memo(ParticipantCardBase);
