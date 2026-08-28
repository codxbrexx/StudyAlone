import React, { useState } from 'react';
import { toast } from 'sonner';
import { SidePanelShell } from './SidePanelShell';
import { Home, Share2, Users } from 'lucide-react';
import { PrimaryButton } from './PrimaryButton';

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

// iOS-style toggle switch component — matches reference screenshot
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
    className={`relative inline-flex h-[22px] w-[38px] shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 focus:outline-none ${
      checked ? 'bg-white' : 'bg-white/20'
    }`}
    role="switch"
    aria-checked={checked}
  >
    <span
      className={`pointer-events-none inline-block h-[18px] w-[18px] transform rounded-full bg-black shadow ring-0 transition duration-200 ease-in-out ${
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
  const [roomHandle, setRoomHandle] = useState(user.roomHandle || 'study-nest-8750-ve7');

  const [enableChat, setEnableChat] = useState(false);
  const [lockRoom, setLockRoom] = useState(false);
  const [discoverable, setDiscoverable] = useState(false);

  const handleSave = () => {
    if (onSave) {
      onSave({ name, about, roomHandle });
    }
    toast.success('Profile and Room settings saved!');
    onClose();
  };

  return (
    <SidePanelShell
      isOpen={isOpen}
      onClose={onClose}
      width="w-[340px]"
      title={
        <div className="flex items-center gap-2 text-sm font-bold text-white">
          <Home className="w-4 h-4 text-white/70" />
          <span>{name}</span>
          <button
            onClick={() => {
              navigator.clipboard.writeText(window.location.href);
              toast.success('Room link copied to clipboard!');
            }}
            className="flex items-center gap-1 bg-white/10 hover:bg-white/20 border border-white/10 px-2.5 py-1 rounded-md text-[11px] font-semibold text-white ml-2"
          >
            <Share2 className="w-3 h-3" />
            <span>Share</span>
          </button>
        </div>
      }
      headerRight={<Users className="w-4 h-4 text-white/60" />}
    >
      <div className="space-y-4 text-xs text-white">
        {/* Name input */}
        <div className="space-y-1.5">
          <label className="text-white/60 font-semibold">Name</label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full bg-white/5 border border-white/10 rounded-xl p-3 text-xs text-white focus:outline-none focus:border-white/30"
          />
        </div>

        {/* About input */}
        <div className="space-y-1.5">
          <label className="text-white/60 font-semibold">About</label>
          <input
            type="text"
            value={about}
            onChange={(e) => setAbout(e.target.value)}
            placeholder="Describe your study room"
            className="w-full bg-white/5 border border-white/10 rounded-xl p-3 text-xs text-white placeholder-white/30 focus:outline-none focus:border-white/30"
          />
        </div>

        {/* Room handle input */}
        <div className="space-y-1.5">
          <label className="text-white/60 font-semibold">Room handle</label>
          <input
            type="text"
            value={roomHandle}
            onChange={(e) => setRoomHandle(e.target.value)}
            className="w-full bg-white/5 border border-white/10 rounded-xl p-3 text-xs text-white focus:outline-none focus:border-white/30"
          />
          <p className="text-[11px] text-white/40">Must be 4-16 characters long and unique.</p>
        </div>

        {/* Toggle switches */}
        <div className="space-y-4 pt-1">
          <div className="flex items-center justify-between">
            <span className="font-semibold text-white/90">Enable chat during Pomodoro</span>
            <ToggleSwitch checked={enableChat} onChange={setEnableChat} />
          </div>

          <div className="flex items-center justify-between">
            <span className="font-semibold text-white/90">Lock room (no new members)</span>
            <ToggleSwitch checked={lockRoom} onChange={setLockRoom} />
          </div>

          <div className="space-y-1">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-white/90">Discoverable</span>
              <ToggleSwitch checked={discoverable} onChange={setDiscoverable} />
            </div>
            <p className="text-[11px] text-white/40">Make your room discoverable by others.</p>
          </div>
        </div>

        {/* Action Button */}
        <div className="pt-4 flex justify-end">
          <PrimaryButton onClick={handleSave} size="sm">
            Save
          </PrimaryButton>
        </div>
      </div>
    </SidePanelShell>
  );
};
