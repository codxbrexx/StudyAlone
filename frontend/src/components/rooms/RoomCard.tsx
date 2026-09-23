import { motion } from 'framer-motion';
import { Volume2, Crown, Users, ArrowUpRight, CheckCircle2 } from 'lucide-react';
import type { FocusRoom } from '@/store/useRoomStore';
import { useRoomStore } from '@/store/useRoomStore';
import { ProfileFrame } from '@/components/gamification/ProfileFrame';

interface RoomCardProps {
  room: FocusRoom;
  onJoin: (roomId: string) => void;
  variant?: 'dark' | 'light';
}

export function RoomCard({ room, onJoin, variant = 'dark' }: RoomCardProps) {
  const { activeRoom } = useRoomStore();
  const isActiveRoom = activeRoom?._id === room._id;
  const isFull = room.participants.length >= room.maxParticipants;
  const isSession = room.status === 'focusing';
  const isLight = variant === 'light';

  // Dynamic user avatar list
  const avatars = room.participants.slice(0, 4);
  const remainingCount = room.participants.length > 4 ? room.participants.length - 4 : 0;

  return (
    <motion.div
      whileHover={{ y: -2 }}
      transition={{ duration: 0.15, ease: 'easeOut' }}
      className="h-full font-sans"
    >
      <div
        className={`rounded-2xl transition-all overflow-hidden flex flex-col justify-between relative h-full border ${
          isActiveRoom
            ? isLight
              ? 'bg-white border-slate-900 ring-1 ring-slate-900 shadow-sm'
              : 'bg-[#282829] border-[#343435] shadow-md'
            : isLight
            ? 'bg-white border-slate-200 hover:border-slate-400 text-slate-900 shadow-2xs'
            : 'bg-[#1e1e1f] border-[#343435] hover:border-[#4a4a4c] text-white'
        }`}
      >
        {/* Top Active Indicator Strip */}
        {isActiveRoom && (
          <div className="bg-slate-900 text-white px-3 py-1 flex items-center justify-between text-[10px] font-semibold tracking-wide">
            <span className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-slate-400" />
              ACTIVE SESSION
            </span>
            <CheckCircle2 className="w-3 h-3 text-slate-400" />
          </div>
        )}

        <div className="p-4 space-y-3 flex-1 flex flex-col justify-between">
          {/* Header Row: Title & Stream Tag */}
          <div>
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0 flex-1">
                <h3
                  className={`text-sm font-semibold tracking-tight truncate ${
                    isLight ? 'text-slate-900' : 'text-white'
                  }`}
                >
                  {room.name}
                </h3>
                <p
                  className={`text-xs font-normal line-clamp-1 mt-0.5 ${
                    isLight ? 'text-slate-500' : 'text-neutral-400'
                  }`}
                >
                  {room.description || 'Synchronized focus study room'}
                </p>
              </div>

              {room.stream && (
                <span
                  className={`shrink-0 text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded border ${
                    isLight
                      ? 'bg-slate-100 text-slate-700 border-slate-200'
                      : 'bg-white/10 text-neutral-300 border-white/10'
                  }`}
                >
                  {room.stream}
                </span>
              )}
            </div>

            {/* Status Pills */}
            <div className="flex items-center justify-between mt-3 text-xs">
              <div className="flex items-center gap-2">
                <span
                  className={`px-2.5 py-0.5 rounded-full text-[10px] font-medium inline-flex items-center gap-1.5 border ${
                    isSession
                      ? isLight
                        ? 'bg-slate-100 text-slate-800 border-slate-200'
                        : 'bg-white/10 text-neutral-200 border-white/15'
                      : isLight
                      ? 'bg-slate-50 text-slate-500 border-slate-200'
                      : 'bg-white/5 text-neutral-400 border-white/10'
                  }`}
                >
                  {isSession ? 'Focusing' : 'Lobby'}
                </span>

                {room.totalFocusMinutes > 0 && (
                  <span
                    className={`text-[10px] font-medium ${
                      isLight ? 'text-slate-400' : 'text-neutral-500'
                    }`}
                  >
                    {room.totalFocusMinutes}m total
                  </span>
                )}
              </div>

              {room.ambientPreset && room.ambientPreset !== 'none' && (
                <div
                  className={`text-[10px] font-medium flex items-center gap-1 capitalize ${
                    isLight ? 'text-slate-400' : 'text-neutral-400'
                  }`}
                >
                  <Volume2 className="w-3 h-3 opacity-60" />
                  <span>{room.ambientPreset}</span>
                </div>
              )}
            </div>
          </div>

          {/* Participant Avatars & Count */}
          <div
            className={`border-t pt-3 flex items-center justify-between ${
              isLight ? 'border-slate-100' : 'border-white/10'
            }`}
          >
            <div className="flex items-center gap-2">
              <div className="flex -space-x-1.5">
                {avatars.map((p, idx) => (
                  <ProfileFrame
                    key={idx}
                    frameId={(p.user as any)?.equippedFrame || 'default'}
                    className="w-5 h-5 shrink-0"
                  >
                    <img
                      src={p.user?.picture || 'https://github.com/shadcn.png'}
                      alt={p.user?.name || 'User'}
                      className="w-full h-full rounded-full object-cover"
                    />
                  </ProfileFrame>
                ))}
              </div>

              {remainingCount > 0 && (
                <span
                  className={`text-[9px] font-semibold px-1.5 py-0.5 rounded-full ${
                    isLight ? 'bg-slate-100 text-slate-600' : 'bg-[#282829] border border-[#343435] text-neutral-300'
                  }`}
                >
                  +{remainingCount}
                </span>
              )}
            </div>

            <div
              className={`text-[11px] font-medium flex items-center gap-1 ${
                isLight ? 'text-slate-500' : 'text-neutral-400'
              }`}
            >
              <Users className="w-3 h-3 opacity-60" />
              <span>
                {room.participants.length} / {room.maxParticipants}
              </span>
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div
          className={`px-4 py-2.5 flex items-center justify-between border-t ${
            isLight ? 'border-slate-100 bg-slate-50/50' : 'border-white/10 bg-white/[0.02]'
          }`}
        >
          <div
            className={`text-[11px] font-medium flex items-center gap-1 min-w-0 ${
              isLight ? 'text-slate-500' : 'text-neutral-400'
            }`}
          >
            <Crown className="w-3 h-3 text-amber-500/80 shrink-0" />
            <span className="truncate max-w-[120px]">
              Host: <span className="font-semibold">{room.host?.name || 'Scholar'}</span>
            </span>
          </div>

          <button
            disabled={isFull && !isActiveRoom}
            onClick={() => onJoin(room._id)}
            className={`font-semibold px-3 py-1 rounded-xl text-xs transition-all disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer shadow-2xs flex items-center gap-1 ${
              isActiveRoom
                ? isLight
                  ? 'bg-slate-900 text-white hover:bg-slate-800'
                  : 'bg-white text-slate-900 hover:bg-neutral-100'
                : isLight
                ? 'bg-slate-900 hover:bg-slate-800 text-white'
                : 'bg-white/10 hover:bg-white/20 text-white border border-white/10'
            }`}
          >
            <span>{isActiveRoom ? 'Enter' : isFull ? 'Full' : 'Join'}</span>
            <ArrowUpRight className="w-3 h-3" />
          </button>
        </div>
      </div>
    </motion.div>
  );
}


