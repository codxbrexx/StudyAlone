import React, { useMemo } from 'react';
import { Users, Plus, LayoutGrid, Sparkles } from 'lucide-react';
import { ParticipantCard } from './ParticipantCard';
import { SidePanelShell } from '@/components/deepstudy/SidePanelShell';
import { ROOM_RAIL_THRESHOLDS } from '@/styles/DeepStudyTokens';
import type { Participant } from '@/store/useRoomStore';

const FALLBACK_AVATAR = 'https://github.com/shadcn.png';

interface ParticipantRailProps {
  participants: Participant[];
  hostId?: string;
  currentUserId?: string;
  isDrawerOpen: boolean;
  onDrawerOpenChange: (open: boolean) => void;
  onOpenProfile: (userId: string) => void;
}

export const ParticipantRail: React.FC<ParticipantRailProps> = ({
  participants,
  hostId,
  currentUserId,
  isDrawerOpen,
  onDrawerOpenChange,
  onOpenProfile,
}) => {
  const ordered = useMemo(() => {
    const me = participants.filter((p) => p.user?._id === currentUserId);
    const others = participants.filter((p) => p.user?._id !== currentUserId);
    return [...me, ...others];
  }, [participants, currentUserId]);

  const isStacked = ordered.length > ROOM_RAIL_THRESHOLDS.compact;
  const isCompact = !isStacked && ordered.length > ROOM_RAIL_THRESHOLDS.fullCards;
  const visible = isStacked ? ordered.slice(0, 5) : ordered;
  const overflow = ordered.length - visible.length;

  const renderCard = (p: Participant) => (
    <ParticipantCard
      key={p.user?._id}
      participant={p}
      isHost={p.user?._id === hostId}
      isMe={p.user?._id === currentUserId}
      onOpenProfile={onOpenProfile}
      compact={isCompact}
    />
  );

  return (
    <>
      {/* Desktop / tablet: vertical rail */}
      <aside
        className="hidden md:flex w-[112px] shrink-0 flex-col gap-2 min-h-0 overflow-y-auto scrollbar-hide justify-between"
        aria-label={`Participants (${ordered.length})`}
      >
        <div className="flex flex-col gap-2">
          {ordered.length === 0 ? (
            <div className="focusroom-glass rounded-[14px] p-3 text-center">
              <Users className="w-4 h-4 mx-auto text-white/30 mb-1.5" aria-hidden="true" />
              <p className="text-[10px] text-white/45 leading-snug">You&apos;re the first one here.</p>
            </div>
          ) : (
            <>
              {visible.map(renderCard)}

              {overflow > 0 && (
                <button
                  onClick={() => onDrawerOpenChange(true)}
                  className="focusroom-glass rounded-[14px] p-2.5 flex flex-col items-center gap-1 hover:bg-white/5 transition-colors cursor-pointer"
                >
                  <div className="flex -space-x-2">
                    {ordered.slice(5, 8).map((p) => (
                      <img
                        key={p.user?._id}
                        src={p.user?.picture || FALLBACK_AVATAR}
                        alt=""
                        className="w-6 h-6 rounded-full object-cover border border-[#0a0e12]"
                      />
                    ))}
                  </div>
                  <span className="text-[11px] font-semibold text-white">+{overflow}</span>
                </button>
              )}
            </>
          )}

          {/* Add / Invite Tile */}
          <button
            onClick={() => onDrawerOpenChange(true)}
            title="Invite or add members"
            className="focusroom-glass rounded-[14px] p-3 flex flex-col items-center justify-center gap-1 hover:border-white/20 transition-all cursor-pointer text-white/60 hover:text-white"
          >
            <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center">
              <Plus className="w-4 h-4 text-white" />
            </div>
            <span className="text-[10px] font-semibold">Invite</span>
          </button>

          {/* App Launcher Tile */}
          <button
            title="Room Apps & Tools"
            className="focusroom-glass rounded-[14px] p-2.5 flex items-center justify-center hover:border-white/20 transition-all cursor-pointer text-white/60 hover:text-white"
          >
            <LayoutGrid className="w-5 h-5 text-white/80" />
          </button>
        </div>

        {/* Mascot Avatar Icon at bottom of left rail */}
        <div className="pt-2">
          <div
            title="StudyAlone Mascot"
            className="focusroom-glass rounded-[16px] p-2 flex flex-col items-center justify-center hover:border-emerald-500/40 transition-all cursor-pointer bg-gradient-to-b from-emerald-500/10 to-transparent border border-emerald-500/20"
          >
            <div className="w-9 h-9 rounded-full bg-emerald-400/20 flex items-center justify-center text-emerald-300 font-bold text-lg shadow-inner">
              👾
            </div>
            <span className="text-[9px] font-semibold text-emerald-300 mt-1 flex items-center gap-0.5">
              <Sparkles className="w-2.5 h-2.5" /> Study Buddy
            </span>
          </div>
        </div>
      </aside>

      {/* Mobile: horizontal strip pinned to the top of the content region, so the rail
          never forces a sideways page scroll. */}
      <div
        className="md:hidden absolute top-0 left-0 right-0 flex gap-2 overflow-x-auto scrollbar-hide"
        aria-label={`Participants (${ordered.length})`}
      >
        {ordered.slice(0, 12).map((p) => (
          <button
            key={p.user?._id}
            onClick={() => onOpenProfile(p.user._id)}
            title={p.user?.name}
            className="shrink-0 relative cursor-pointer"
          >
            <img
              src={p.user?.picture || FALLBACK_AVATAR}
              alt={p.user?.name || 'Participant'}
              className="w-9 h-9 rounded-full object-cover border border-white/15"
            />
            <span
              className={`absolute -bottom-0.5 -right-0.5 w-[7px] h-[7px] rounded-full ring-2 ring-black/60 ${
                p.status === 'focusing'
                  ? 'bg-[#0e9f6e]'
                  : p.status === 'break'
                    ? 'bg-[#f4c95d]'
                    : 'bg-white/30'
              }`}
              aria-hidden="true"
            />
          </button>
        ))}
      </div>

      {/* Full roster — used by the +N stack and the control bar's participants button */}
      <SidePanelShell
        isOpen={isDrawerOpen}
        onClose={() => onDrawerOpenChange(false)}
        title={
          <span className="flex items-center gap-2">
            <Users className="w-4 h-4" aria-hidden="true" />
            <span>Participants</span>
            <span className="text-white/40 text-sm font-medium">{ordered.length}</span>
          </span>
        }
        width="w-80"
      >
        <div className="space-y-1.5">
          {ordered.map((p) => (
            <button
              key={p.user?._id}
              onClick={() => {
                onDrawerOpenChange(false);
                onOpenProfile(p.user._id);
              }}
              className="w-full flex items-center gap-3 p-2.5 rounded-xl hover:bg-white/5 transition-colors text-left cursor-pointer"
            >
              <img
                src={p.user?.picture || FALLBACK_AVATAR}
                alt=""
                className="w-9 h-9 rounded-full object-cover border border-white/10 shrink-0"
              />
              <div className="min-w-0 flex-1">
                <p className="text-[13px] font-semibold text-white truncate">
                  {p.user?._id === currentUserId ? 'You' : p.user?.name}
                  {p.user?._id === hostId && (
                    <span className="ml-1.5 text-[10px] font-bold text-[#f4c95d]">HOST</span>
                  )}
                </p>
                <p className="text-[11px] text-white/45 capitalize">{p.status || 'idle'}</p>
              </div>
            </button>
          ))}
        </div>
      </SidePanelShell>
    </>
  );
};
