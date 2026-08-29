import React, { useState } from 'react';
import { Home, Share2, Users } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import type { FocusRoom } from '@/store/useRoomStore';
import { toast } from 'sonner';

interface RoomIdentityProps {
  room: FocusRoom;
  onLeaveRoom: () => void;
}

export const RoomIdentity: React.FC<RoomIdentityProps> = ({ room }) => {
  const [isOpen, setIsOpen] = useState(false);

  const roomName = room.name || 'Focus Room';

  const handleShare = async () => {
    const link = `${window.location.origin}/rooms/${room.slug || room._id}`;
    try {
      await navigator.clipboard.writeText(link);
      toast.success('Room invite link copied to clipboard!');
    } catch {
      toast.error('Could not copy invite link.');
    }
  };

  return (
    <div className="relative font-sans text-xs">
      {/* Room Identity Pill Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="h-9 px-3.5 flex items-center justify-center bg-[#254261]/80 hover:bg-[#254261] border border-white/5 text-white font-semibold rounded-xl backdrop-blur-md transition-all cursor-pointer shadow-md"
      >
        <span className="truncate max-w-[140px] tracking-tight text-sm font-medium">{roomName}</span>
      </button>

      {/* Room Menu Popover matching Reference Screenshot #2 */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.95 }}
            transition={{ duration: 0.15 }}
            className="absolute top-12 right-0 z-50 w-[340px] bg-[#293645]/95 backdrop-blur-2xl border border-white/10 rounded-2xl p-4 shadow-2xl text-white select-none"
          >
            {/* Header */}
            <div className="flex items-center justify-between mb-5">
              <div className="flex items-center gap-3">
                <Home className="w-4 h-4 text-white/90" />
                <h3 className="font-bold text-[15px] text-white tracking-tight truncate max-w-[140px]">
                  {roomName}
                </h3>
                <button
                  onClick={handleShare}
                  className="px-2.5 py-1 rounded-md bg-[#3c5068] hover:bg-[#4b6380] text-white/90 font-medium text-[11px] flex items-center gap-1.5 cursor-pointer transition-colors"
                >
                  <Share2 className="w-3 h-3" />
                  <span>Share</span>
                </button>
              </div>

              <div className="flex items-center gap-2">
                <Users className="w-4 h-4 text-white/70" />
              </div>
            </div>

            {/* Form Fields */}
            <div className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-[11px] font-semibold text-white/70">Name</label>
                <input
                  type="text"
                  defaultValue={roomName}
                  className="w-full bg-[#344558] border border-white/5 focus:border-white/20 rounded-lg px-3 py-2 text-xs text-white placeholder:text-white/40 focus:outline-none transition-colors font-medium"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-[11px] font-semibold text-white/70">About</label>
                <input
                  type="text"
                  defaultValue={room.description || ''}
                  placeholder="Describe your study room"
                  className="w-full bg-[#344558] border border-white/5 focus:border-white/20 rounded-lg px-3 py-2 text-xs text-white placeholder:text-white/40 focus:outline-none transition-colors font-medium"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-[11px] font-semibold text-white/70">Room handle</label>
                <input
                  type="text"
                  defaultValue={room.slug || `study-nest-${room._id.substring(0, 8)}`}
                  className="w-full bg-[#344558] border border-white/5 focus:border-white/20 rounded-lg px-3 py-2 text-xs text-white focus:outline-none transition-colors font-medium"
                />
                <p className="text-[10px] text-white/50">Must be 4-16 characters long and unique.</p>
              </div>
            </div>

            {/* Toggles */}
            <div className="mt-5 space-y-4 border-t border-white/5 pt-4">
              <div className="flex items-center justify-between">
                <span className="text-[13px] font-medium text-white/80">Enable chat during Pomodoro</span>
                <div className="w-9 h-5 bg-white/20 rounded-full relative cursor-pointer">
                  <div className="w-4 h-4 bg-white rounded-full absolute left-0.5 top-0.5" />
                </div>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-[13px] font-medium text-white/80">Lock room (no new members)</span>
                <div className="w-9 h-5 bg-white/20 rounded-full relative cursor-pointer">
                  <div className="w-4 h-4 bg-white rounded-full absolute left-0.5 top-0.5" />
                </div>
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <span className="text-[13px] font-medium text-white/80 block">Discoverable</span>
                  <span className="text-[10px] text-white/50">Make your room discoverable by others.</span>
                </div>
                <div className="w-9 h-5 bg-white/20 rounded-full relative cursor-pointer">
                  <div className="w-4 h-4 bg-white rounded-full absolute left-0.5 top-0.5" />
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="mt-5 flex justify-end">
              <button
                onClick={() => setIsOpen(false)}
                className="px-5 py-2 bg-white hover:bg-white/90 text-black font-bold text-[13px] rounded-lg transition-colors cursor-pointer"
              >
                Save
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
