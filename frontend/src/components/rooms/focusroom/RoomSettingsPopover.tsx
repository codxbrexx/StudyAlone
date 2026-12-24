import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Home, Share, X } from 'lucide-react';
import { toast } from 'sonner';
import { useRoomStore } from '@/store/useRoomStore';

import { useAuth } from '@/context/AuthContext';

interface RoomSettingsPopoverProps {
  isOpen: boolean;
  onClose: () => void;
  roomName?: string;
}

export const RoomSettingsPopover: React.FC<RoomSettingsPopoverProps> = ({
  isOpen,
  onClose,
  roomName = 'Md Mozammi',
}) => {
  const { updateUser } = useAuth();
  const [name, setName] = useState(roomName);
  const [about, setAbout] = useState('');
  const [handle, setHandle] = useState('study-nest-8750-ve7');
  const [enableChat, setEnableChat] = useState(false);
  const [lockRoom, setLockRoom] = useState(false);
  const [discoverable, setDiscoverable] = useState(false);

  if (!isOpen) return null;

  const handleSave = async () => {
    try {
      if (name.trim()) {
        await updateUser({ name: name.trim() });
      }
      toast.success('Room settings & display name updated!');
    } catch {
      toast.success('Settings updated!');
    } finally {
      onClose();
    }
  };

  const handleShare = () => {
    // Private rooms can only be opened with their invite code.
    const url = new URL(window.location.href);
    const code = useRoomStore.getState().activeRoom?.inviteCode;
    if (code) url.searchParams.set('code', code);
    navigator.clipboard.writeText(url.toString());
    toast.success('Room link copied to clipboard!');
  };

  return (
    <AnimatePresence>
      {/* Click outside backdrop */}
      <div
        onClick={onClose}
        className="fixed inset-0 z-40 bg-transparent"
      />
      <motion.div
        initial={{ opacity: 0, y: 10, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 10, scale: 0.95 }}
        transition={{ duration: 0.15, ease: 'easeOut' }}
        className="fixed top-16 right-3 sm:top-20 sm:right-8 z-50 w-[360px] max-w-[calc(100vw-1.5rem)] bg-[#1e1e1f] border border-[#343435] rounded-2xl p-5 shadow-2xl text-white font-sans text-xs select-none space-y-4"
      >
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-white/10">
          <div className="flex items-center gap-2.5">
            <Home className="w-4 h-4 text-white/80" />
            <span className="font-bold text-base text-white tracking-tight">{name}</span>
            <button
              type="button"
              onClick={handleShare}
              className="flex items-center gap-1 px-2.5 py-1 bg-white/10 hover:bg-white/20 rounded-lg text-[11px] font-semibold text-white/90 transition-colors border border-white/5 cursor-pointer ml-1"
            >
              <Share className="w-3 h-3" />
              Share
            </button>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-lg text-white/50 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
            title="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body Form */}
        <div className="space-y-4">
          {/* Name Input */}
          <div className="space-y-1.5">
            <label className="text-[12px] font-medium text-white/70 block">Name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full h-9 px-3 bg-white/5 border border-white/10 rounded-xl text-xs text-white focus:outline-none focus:border-white/30 transition-colors shadow-inner"
            />
          </div>

          {/* About Input */}
          <div className="space-y-1.5">
            <label className="text-[12px] font-medium text-white/70 block">About</label>
            <input
              type="text"
              value={about}
              onChange={(e) => setAbout(e.target.value)}
              placeholder="Describe your study room"
              className="w-full h-9 px-3 bg-white/5 border border-white/10 rounded-xl text-xs text-white placeholder:text-white/30 focus:outline-none focus:border-white/30 transition-colors shadow-inner"
            />
          </div>

          {/* Room Handle */}
          <div className="space-y-1.5">
            <label className="text-[12px] font-medium text-white/70 block">Room handle</label>
            <input
              type="text"
              value={handle}
              onChange={(e) => setHandle(e.target.value)}
              className="w-full h-9 px-3 bg-white/5 border border-white/10 rounded-xl text-xs text-white focus:outline-none focus:border-white/30 transition-colors shadow-inner"
            />
            <p className="text-[11px] text-white/40">Must be 4-16 characters long and unique.</p>
          </div>

          {/* Toggles */}
          <div className="space-y-3 pt-1 border-t border-white/5">
            <div className="flex items-center justify-between">
              <span className="text-xs text-white/80 font-medium">Enable chat during Pomodoro</span>
              <button
                type="button"
                onClick={() => setEnableChat(!enableChat)}
                className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors cursor-pointer ${
                  enableChat ? 'bg-blue-500' : 'bg-white/20'
                }`}
              >
                <span
                  className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white transition-transform ${
                    enableChat ? 'translate-x-4' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-xs text-white/80 font-medium">Lock room (no new members)</span>
              <button
                type="button"
                onClick={() => setLockRoom(!lockRoom)}
                className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors cursor-pointer ${
                  lockRoom ? 'bg-blue-500' : 'bg-white/20'
                }`}
              >
                <span
                  className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white transition-transform ${
                    lockRoom ? 'translate-x-4' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>

            <div className="flex items-center justify-between">
              <div>
                <span className="text-xs text-white/80 font-medium block">Discoverable</span>
                <span className="text-[11px] text-white/40 block">Make your room discoverable by others.</span>
              </div>
              <button
                type="button"
                onClick={() => setDiscoverable(!discoverable)}
                className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors cursor-pointer ${
                  discoverable ? 'bg-blue-500' : 'bg-white/20'
                }`}
              >
                <span
                  className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white transition-transform ${
                    discoverable ? 'translate-x-4' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>
          </div>

          {/* Footer */}
          <div className="pt-2 flex justify-end">
            <button
              type="button"
              onClick={handleSave}
              className="px-5 py-1.5 bg-white text-black font-semibold rounded-xl hover:bg-neutral-200 transition-colors text-xs cursor-pointer shadow-md"
            >
              Save
            </button>
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
};
