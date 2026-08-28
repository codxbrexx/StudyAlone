import React from 'react';
import { useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { LogOut, Maximize2, Users, Radio } from 'lucide-react';
import { useRoomStore } from '@/store/useRoomStore';

interface ActiveRoomWidgetProps {
  onOpenRoom?: () => void;
  positionClassName?: string;
}

export const ActiveRoomWidget: React.FC<ActiveRoomWidgetProps> = ({
  onOpenRoom,
  positionClassName = 'bottom-6 right-6',
}) => {
  const location = useLocation();
  const { activeRoom, leaveRoom } = useRoomStore();

  const isDedicatedRoomPage =
    location.pathname.startsWith('/rooms/') && location.pathname !== '/rooms';

  if (!activeRoom || isDedicatedRoomPage) return null;

  const activeParticipants = activeRoom.participants || [];
  const activeParticipantsCount = activeParticipants.length;
  const avatars = activeParticipants.slice(0, 3);

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: 16, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 16, scale: 0.96 }}
        transition={{ duration: 0.2 }}
        className={`fixed ${positionClassName} z-50 w-72 bg-[#0d0d0f]/95 backdrop-blur-md border border-white/10 rounded-2xl shadow-xl p-3 text-white font-sans select-none`}
      >
        {/* Header Bar */}
        <div className="flex items-center justify-between gap-2 mb-2 px-1">
          <div className="flex items-center gap-1.5 min-w-0">
            <Radio className="w-3.5 h-3.5 text-neutral-400 shrink-0" />
            <span className="text-[10px] font-semibold uppercase tracking-wider text-neutral-300">
              Joined Room
            </span>
          </div>

          <div className="flex items-center gap-1">
            {onOpenRoom && (
              <button
                onClick={onOpenRoom}
                title="Expand Room View"
                className="p-1 rounded-lg hover:bg-white/10 text-neutral-400 hover:text-white transition-colors cursor-pointer"
              >
                <Maximize2 className="w-3.5 h-3.5" />
              </button>
            )}
            <button
              onClick={() => leaveRoom()}
              title="Leave Room"
              className="p-1 rounded-lg hover:bg-white/10 text-neutral-400 hover:text-red-400 transition-colors cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Room Card Body */}
        <div
          onClick={() => onOpenRoom && onOpenRoom()}
          className="cursor-pointer group bg-white/[0.04] hover:bg-white/[0.08] p-3 rounded-xl border border-white/10 transition-all space-y-2"
        >
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0 flex-1">
              <h4 className="text-xs font-semibold text-white truncate group-hover:text-neutral-200">
                {activeRoom.name}
              </h4>
              <p className="text-[11px] text-neutral-400 truncate mt-0.5 font-normal">
                {activeRoom.description || 'Synchronized focus session'}
              </p>
            </div>
            {activeRoom.stream && (
              <span className="text-[9px] uppercase font-semibold px-1.5 py-0.5 rounded bg-white/10 text-neutral-300 border border-white/10 shrink-0">
                {activeRoom.stream}
              </span>
            )}
          </div>

          {/* Participants Row */}
          <div className="flex items-center justify-between pt-2 border-t border-white/10">
            <div className="flex items-center gap-2">
              <div className="flex -space-x-1.5">
                {avatars.map((p, idx) => (
                  <img
                    key={idx}
                    src={p.user?.picture || 'https://github.com/shadcn.png'}
                    alt={p.user?.name || 'User'}
                    className="w-4 h-4 rounded-full ring-1 ring-black object-cover border border-white/10"
                  />
                ))}
              </div>
              <span className="text-[10px] text-neutral-300 font-medium flex items-center gap-1">
                <Users className="w-3 h-3 text-neutral-400" />
                {activeParticipantsCount} online
              </span>
            </div>

            <span className="text-[10px] font-semibold text-neutral-300 bg-white/10 px-2 py-0.5 rounded border border-white/10">
              Active
            </span>
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
};


