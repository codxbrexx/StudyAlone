import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Home, Share, Users } from 'lucide-react';

interface RoomSettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  roomName?: string;
}

export const RoomSettingsModal: React.FC<RoomSettingsModalProps> = ({ isOpen, onClose, roomName = 'Md Mozammi' }) => {
  const [name, setName] = useState(roomName);
  const [about, setAbout] = useState('');
  const [handle, setHandle] = useState('study-nest-8750-ve7');
  const [enableChat, setEnableChat] = useState(false);
  const [lockRoom, setLockRoom] = useState(false);
  const [discoverable, setDiscoverable] = useState(false);

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div onClick={onClose} className="fixed inset-0 z-50 flex items-center justify-center p-4">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-black/60 backdrop-blur-sm"
        />

        {/* Modal Content */}
        <motion.div
          onClick={(e) => e.stopPropagation()}
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          className="relative w-full max-w-md bg-[#2b323b] rounded-2xl shadow-2xl overflow-hidden font-sans text-white border border-white/10"
        >
          {/* Header */}
          <div className="flex items-center justify-between p-4 border-b border-white/5 bg-white/5">
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2">
                <Home className="w-5 h-5 text-white/90" />
                <span className="font-bold text-[17px] text-white/90 tracking-tight">{name}</span>
              </div>
              <button className="flex items-center gap-1.5 px-3 py-1 bg-white/10 hover:bg-white/20 rounded-md text-[13px] font-medium transition-colors border border-white/5">
                <Share className="w-3.5 h-3.5" />
                Share
              </button>
            </div>
            <button className="text-white/60 hover:text-white transition-colors">
              <Users className="w-5 h-5" />
            </button>
          </div>

          {/* Body Form */}
          <div className="p-5 space-y-5">
            {/* Name Input */}
            <div className="space-y-1.5">
              <label className="text-[13px] font-medium text-white/70 block">Name</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full h-10 px-3 bg-white/5 border border-white/10 rounded-lg text-[14px] text-white/90 focus:outline-none focus:border-white/20 transition-colors shadow-inner"
              />
            </div>

            {/* About Input */}
            <div className="space-y-1.5">
              <label className="text-[13px] font-medium text-white/70 block">About</label>
              <input
                type="text"
                value={about}
                onChange={(e) => setAbout(e.target.value)}
                placeholder="Describe your study room"
                className="w-full h-10 px-3 bg-white/5 border border-white/10 rounded-lg text-[14px] text-white/90 placeholder:text-white/30 focus:outline-none focus:border-white/20 transition-colors shadow-inner"
              />
            </div>

            {/* Room Handle */}
            <div className="space-y-1.5">
              <label className="text-[13px] font-medium text-white/70 block">Room handle</label>
              <input
                type="text"
                value={handle}
                onChange={(e) => setHandle(e.target.value)}
                className="w-full h-10 px-3 bg-white/5 border border-white/10 rounded-lg text-[14px] text-white/90 focus:outline-none focus:border-white/20 transition-colors shadow-inner"
              />
              <p className="text-[12px] text-white/40">Must be 4-16 characters long and unique.</p>
            </div>

            {/* Toggles */}
            <div className="space-y-4 pt-2">
              <div className="flex items-center justify-between">
                <span className="text-[14px] text-white/80 font-medium">Enable chat during Pomodoro</span>
                <button
                  onClick={() => setEnableChat(!enableChat)}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${enableChat ? 'bg-emerald-500' : 'bg-white/20'}`}
                >
                  <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${enableChat ? 'translate-x-6' : 'translate-x-1'}`} />
                </button>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-[14px] text-white/80 font-medium">Lock room (no new members)</span>
                <button
                  onClick={() => setLockRoom(!lockRoom)}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${lockRoom ? 'bg-emerald-500' : 'bg-white/20'}`}
                >
                  <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${lockRoom ? 'translate-x-6' : 'translate-x-1'}`} />
                </button>
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <span className="text-[14px] text-white/80 font-medium block">Discoverable</span>
                  <span className="text-[12px] text-white/40 block mt-0.5">Make your room discoverable by others.</span>
                </div>
                <button
                  onClick={() => setDiscoverable(!discoverable)}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${discoverable ? 'bg-emerald-500' : 'bg-white/20'}`}
                >
                  <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${discoverable ? 'translate-x-6' : 'translate-x-1'}`} />
                </button>
              </div>
            </div>

            {/* Footer */}
            <div className="pt-4 flex justify-end">
              <button
                onClick={onClose}
                className="px-6 py-2 bg-white text-black font-semibold rounded-xl hover:bg-neutral-200 transition-colors text-[14px]"
              >
                Save
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
