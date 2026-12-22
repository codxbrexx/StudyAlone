import React, { useState } from 'react';
import { Home, Share2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import type { FocusRoom } from '@/store/useRoomStore';
import { toast } from 'sonner';

interface RoomIdentityProps {
  room: FocusRoom;
  onLeaveRoom: () => void;
  onNavigateToRoom?: () => void;
}

export const RoomIdentity: React.FC<RoomIdentityProps> = ({ room, onLeaveRoom, onNavigateToRoom }) => {
  const [isOpen, setIsOpen] = useState(false);

  const roomName = room.name || 'Focus Room';
  const participants = room.participants || [];

  const handleShare = async () => {
    const code = room.inviteCode ? `?code=${room.inviteCode}` : '';
    const link = `${window.location.origin}/rooms/${room.slug || room._id}${code}`;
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
            className="absolute top-12 right-0 z-50 w-[340px] bg-[#1e1e1f] border border-[#343435] rounded-2xl p-4 shadow-2xl text-white select-none"
          >
            {/* Header */}
            <div className="flex items-center justify-between mb-5">
              <button 
                onClick={onNavigateToRoom}
                className="flex items-center gap-2 hover:bg-white/10 p-1 -ml-1 rounded-lg transition-colors cursor-pointer text-left"
              >
                <Home className="w-4 h-4 text-white/90" />
                <h3 className="font-bold text-[15px] text-white tracking-tight truncate max-w-[140px]">
                  {roomName}
                </h3>
              </button>

              <div className="flex items-center gap-3">
                <button
                  onClick={onLeaveRoom}
                  className="text-rose-400 hover:text-rose-300 transition-colors cursor-pointer flex items-center justify-center"
                  title="Leave Room"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path><polyline points="16 17 21 12 16 7"></polyline><line x1="21" y1="12" x2="9" y2="12"></line></svg>
                </button>

                <button
                  onClick={handleShare}
                  className="px-2.5 py-1 rounded-md bg-[#3c5068] hover:bg-[#4b6380] text-white/90 font-medium text-[11px] flex items-center gap-1.5 cursor-pointer transition-colors"
                >
                  <Share2 className="w-3 h-3" />
                  <span>Share</span>
                </button>
              </div>
            </div>

            {/* Participants List */}
            <div className="space-y-3 max-h-48 overflow-y-auto [scrollbar-width:none]">
              {participants.length === 0 ? (
                <div className="text-center py-3 text-neutral-400 text-[11px]">
                  No members online
                </div>
              ) : (
                participants.map((p: any, idx: number) => {
                  const pName = p.user?.name || `Member ${idx + 1}`;
                  const pInitials = pName
                    .split(' ')
                    .map((n: string) => n[0])
                    .join('')
                    .substring(0, 2)
                    .toUpperCase();

                  return (
                    <div
                      key={idx}
                      className="flex items-center gap-3 py-1"
                    >
                      {p.user?.picture ? (
                        <img
                          src={p.user.picture}
                          alt={pName}
                          className="w-6 h-6 rounded-full object-cover"
                        />
                      ) : (
                        <div className="w-6 h-6 rounded-full bg-black text-white font-extrabold text-[9px] flex items-center justify-center border border-white/20">
                          {pInitials}
                        </div>
                      )}
                      <span className="font-semibold text-sm text-white truncate">
                        {pName}
                      </span>
                    </div>
                  );
                })
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
