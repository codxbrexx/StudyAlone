import React from 'react';
import { Users, Clock } from 'lucide-react';
import type { Participant } from '@/store/useRoomStore';
import { motion } from 'framer-motion';

interface FloatingParticipantsListProps {
  participants: Participant[];
}

export const FloatingParticipantsList: React.FC<FloatingParticipantsListProps> = ({ participants }) => {
  if (participants.length === 0) return null;

  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      className="fixed left-6 top-24 z-40 w-64 flex flex-col gap-3 font-sans select-none pointer-events-none"
    >
      <div className="flex items-center gap-2 mb-2 px-1">
        <Users className="w-4 h-4 text-white/70" />
        <span className="text-sm font-semibold text-white/90">Room Members ({participants.length})</span>
      </div>

      <div className="flex flex-col gap-2.5 pointer-events-auto">
        {participants.map((p, idx) => {
          const pName = p.user?.name || `Member ${idx + 1}`;
          const initials = pName
            .split(' ')
            .map((n) => n[0])
            .join('')
            .substring(0, 2)
            .toUpperCase();

          // Calculate duration since joinedAt
          let activeMinutes = 0;
          if (p.joinedAt) {
            const joinedMs = new Date(p.joinedAt).getTime();
            activeMinutes = Math.floor((Date.now() - joinedMs) / 60000);
          }

          return (
            <div
              key={p.user?._id || idx}
              className="flex items-center justify-between p-2.5 rounded-xl bg-black/20 hover:bg-black/30 border border-white/5 backdrop-blur-md transition-colors shadow-sm group"
            >
              <div className="flex items-center gap-3">
                {p.user?.picture ? (
                  <img
                    src={p.user.picture}
                    alt={pName}
                    className="w-8 h-8 rounded-full object-cover ring-2 ring-white/10"
                  />
                ) : (
                  <div className="w-8 h-8 rounded-full bg-[#1b232a] text-white font-extrabold text-[10px] flex items-center justify-center ring-2 ring-white/10">
                    {initials}
                  </div>
                )}
                <div className="flex flex-col">
                  <span className="font-semibold text-[13px] text-white truncate max-w-[100px]">
                    {pName}
                  </span>
                  <span className="text-[10px] font-medium text-emerald-400 capitalize">
                    {p.status || 'Focusing'}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-1 text-white/50 group-hover:text-white/80 transition-colors">
                <Clock className="w-3 h-3" />
                <span className="text-[11px] font-medium">{activeMinutes}m</span>
              </div>
            </div>
          );
        })}
      </div>
    </motion.div>
  );
};
