import { motion } from 'framer-motion';
import { MoreHorizontal, Volume2, Crown, Users } from 'lucide-react';
import type { FocusRoom } from '@/store/useRoomStore';

interface RoomCardProps {
  room: FocusRoom;
  onJoin: (roomId: string) => void;
}

export function RoomCard({ room, onJoin }: RoomCardProps) {
  const isFull = room.participants.length >= room.maxParticipants;
  const isSession = room.status === 'focusing';

  // Dynamic user avatar list
  const avatars = room.participants.slice(0, 3);
  const remainingCount = room.participants.length > 3 ? room.participants.length - 3 : 0;

  return (
    <motion.div whileHover={{ y: -2 }} transition={{ duration: 0.2 }}>
      <div className="bg-[#0b0b0d] border border-white/10 rounded-2xl shadow-xl hover:border-white/20 transition-all overflow-hidden flex flex-col justify-between relative h-full font-sans">
        <div className="p-5 space-y-3.5 flex-1 flex flex-col justify-between">
          {/* Header Row: Title & Options */}
          <div>
            <div className="flex items-start justify-between gap-2">
              <div>
                <h3 className="text-sm font-bold text-white tracking-tight truncate max-w-[180px]">
                  {room.name}
                </h3>
                {room.description && (
                  <p className="text-xs text-white/50 font-normal line-clamp-1 mt-0.5">
                    {room.description}
                  </p>
                )}
              </div>

              <button
                className="text-white/40 hover:text-white transition-colors p-1 rounded-lg hover:bg-white/10 cursor-pointer"
                title="Room Options"
              >
                <MoreHorizontal className="w-4 h-4" />
              </button>
            </div>

            {/* Status Pill & Ambient Audio */}
            <div className="flex items-center justify-between mt-3">
              {isSession ? (
                <span className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-2.5 py-0.5 rounded-full text-[11px] font-semibold inline-flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  In Session
                </span>
              ) : (
                <span className="bg-white/10 text-white/90 border border-white/10 px-2.5 py-0.5 rounded-full text-[11px] font-semibold inline-flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-white/60" />
                  Lobby
                </span>
              )}

              {room.ambientPreset && room.ambientPreset !== 'none' && (
                <div className="text-[11px] font-medium text-white/60 flex items-center gap-1.5 capitalize">
                  <Volume2 className="w-3.5 h-3.5 text-white/40" />
                  <span>{room.ambientPreset}</span>
                </div>
              )}
            </div>
          </div>

          {/* Avatars & Online Counter */}
          <div className="border-t border-white/10 pt-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="flex -space-x-2">
                {avatars.map((p, idx) => (
                  <img
                    key={idx}
                    src={p.user?.picture || 'https://github.com/shadcn.png'}
                    alt={p.user?.name || 'User'}
                    className="w-6 h-6 rounded-full ring-2 ring-[#0b0b0d] object-cover border border-white/10"
                  />
                ))}
              </div>

              {remainingCount > 0 && (
                <span className="bg-white/10 text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
                  +{remainingCount}
                </span>
              )}
            </div>

            <div className="text-[11px] font-medium text-white/60 flex items-center gap-1.5">
              <Users className="w-3 h-3 text-white/40" />
              <span>
                {room.participants.length} / {room.maxParticipants}
              </span>
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="px-5 pb-4 pt-3 flex items-center justify-between border-t border-white/10 bg-white/[0.02]">
          <div className="text-xs font-medium text-white/50 flex items-center gap-1">
            <Crown className="w-3.5 h-3.5 text-white/70" />
            <span className="truncate max-w-[100px]">
              Host: {room.host?.name || 'Ali'}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              disabled={isFull}
              onClick={() => onJoin(room._id)}
              className="bg-white hover:bg-white/90 text-black font-bold px-3.5 py-1.5 rounded-xl text-xs transition-all disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer shadow-md"
            >
              {isFull ? 'Full' : 'Join Room'}
            </button>

            <span className="bg-white/10 text-white font-semibold px-2 py-1 rounded-lg text-[10px]">
              +15 XP
            </span>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
