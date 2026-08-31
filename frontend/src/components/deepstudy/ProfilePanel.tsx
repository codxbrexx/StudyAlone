import React, { useState, useEffect, useRef } from 'react';
import { toast } from 'sonner';
import { Home, Share2, Users } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface ProfilePanelProps {
  isOpen: boolean;
  onClose: () => void;
  user?: {
    name: string;
    about?: string;
    roomHandle?: string;
  };
  onSave?: (data: { name: string; about: string; roomHandle: string }) => void;
}

// iOS-style toggle switch component — matches reference screenshot exactly
const ToggleSwitch = ({
  checked,
  onChange,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
}) => (
  <button
    type="button"
    onClick={() => onChange(!checked)}
    className={`relative inline-flex h-[20px] w-[36px] shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 focus:outline-none ${
      checked ? 'bg-white' : 'bg-white/20'
    }`}
    role="switch"
    aria-checked={checked}
  >
    <span
      className={`pointer-events-none inline-block h-[16px] w-[16px] transform rounded-full bg-slate-900 shadow ring-0 transition duration-200 ease-in-out ${
        checked ? 'translate-x-4' : 'translate-x-0'
      }`}
    />
  </button>
);

export const ProfilePanel: React.FC<ProfilePanelProps> = ({
  isOpen,
  onClose,
  user = { name: 'Md Mozammi', about: '', roomHandle: 'study-nest-8750-ve7' },
  onSave,
}) => {
  const [name, setName] = useState(user.name);
  const [about, setAbout] = useState(user.about || '');
  const [roomHandle, setRoomHandle] = useState(() => user.roomHandle || `study-nest-${Math.floor(1000 + Math.random() * 9000)}`);

  const [enableChat, setEnableChat] = useState(false);
  const [lockRoom, setLockRoom] = useState(false);
  const [discoverable, setDiscoverable] = useState(false);

  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (panelRef.current && !panelRef.current.contains(e.target as Node)) {
        onClose();
      }
    };
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen, onClose]);

  const handleSave = () => {
    if (onSave) {
      onSave({ name, about, roomHandle });
    }
    toast.success('Profile and Room settings saved!');
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          ref={panelRef}
          initial={{ opacity: 0, y: -10, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -10, scale: 0.96 }}
          transition={{ duration: 0.15, ease: 'easeOut' }}
          className="fixed top-16 right-6 z-50 w-[330px] bg-[#32383c]/95 backdrop-blur-xl border border-white/10 rounded-2xl shadow-2xl p-5 text-white font-sans select-none space-y-4"
        >
          {/* Header Row */}
          <div className="flex items-center justify-between gap-2 pb-1">
            <div className="flex items-center gap-2 text-sm font-bold text-white min-w-0">
              <Home className="w-4 h-4 text-white shrink-0" />
              <span className="truncate">{name}</span>
              <button
                onClick={() => {
                  navigator.clipboard.writeText(window.location.href);
                  toast.success('Room link copied to clipboard!');
                }}
                className="flex items-center gap-1 bg-[#485055] hover:bg-[#535c62] border border-white/10 px-2 py-0.5 rounded-md text-[11px] font-semibold text-white cursor-pointer transition-colors shrink-0"
              >
                <Share2 className="w-3 h-3" />
                <span>Share</span>
              </button>
            </div>

            <Users className="w-4 h-4 text-white/70 shrink-0" />
          </div>

          {/* Form Fields */}
          <div className="space-y-3 text-xs">
            {/* Name Input */}
            <div className="space-y-1">
              <label className="text-white/60 font-medium text-[11px]">Name</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full bg-[#485055] border border-white/10 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-white/30 font-medium"
              />
            </div>

            {/* About Input */}
            <div className="space-y-1">
              <label className="text-white/60 font-medium text-[11px]">About</label>
              <input
                type="text"
                value={about}
                onChange={(e) => setAbout(e.target.value)}
                placeholder="Describe your study room"
                className="w-full bg-[#485055] border border-white/10 rounded-lg px-3 py-2 text-xs text-white placeholder-white/40 focus:outline-none focus:border-white/30 font-medium"
              />
            </div>

            {/* Room handle Input */}
            <div className="space-y-1">
              <label className="text-white/60 font-medium text-[11px]">Room handle</label>
              <input
                type="text"
                value={roomHandle}
                onChange={(e) => setRoomHandle(e.target.value)}
                className="w-full bg-[#485055] border border-white/10 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-white/30 font-medium"
              />
              <p className="text-[10px] text-white/40">Must be 4-16 characters long and unique.</p>
            </div>

            {/* Toggle Switches Section */}
            <div className="space-y-3 pt-2">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-white/90 text-xs">Enable chat during Pomodoro</span>
                <ToggleSwitch checked={enableChat} onChange={setEnableChat} />
              </div>

              <div className="flex items-center justify-between">
                <span className="font-semibold text-white/90 text-xs">Lock room (no new members)</span>
                <ToggleSwitch checked={lockRoom} onChange={setLockRoom} />
              </div>

              <div className="space-y-0.5">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-white/90 text-xs">Discoverable</span>
                  <ToggleSwitch checked={discoverable} onChange={setDiscoverable} />
                </div>
                <p className="text-[10px] text-white/40">Make your room discoverable by others.</p>
              </div>
            </div>

            {/* Save Button Row */}
            <div className="pt-2 flex justify-end">
              <button
                onClick={handleSave}
                className="bg-white hover:bg-neutral-100 text-slate-900 font-bold px-4 py-1.5 rounded-lg text-xs transition-colors shadow-md cursor-pointer"
              >
                Save
              </button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
