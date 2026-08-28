import React, { useState } from 'react';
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
  const [discoverable, setDiscoverable] = useState(true);

  const handleSave = () => {
    if (onSave) {
      onSave({ name, about, roomHandle });
    }
    alert('Profile and Room Settings Saved!');
    onClose();
  };

  return (
    <SidePanelShell
      isOpen={isOpen}
      onClose={onClose}
      width="w-[380px]"
      title={
        <div className="flex items-center gap-2 text-sm font-bold text-white">
          <Home className="w-4 h-4 text-white/70" />
          <span>{name}</span>
          <button
            onClick={() => {
              navigator.clipboard.writeText(window.location.href);
              alert('Room link copied!');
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
      <div className="space-y-5 text-xs text-white">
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
          <textarea
            value={about}
            onChange={(e) => setAbout(e.target.value)}
            placeholder="Describe your study room"
            rows={2}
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

        <hr className="border-white/10 my-4" />

        {/* Toggle switches */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <span className="font-semibold text-white/90">Enable chat during Pomodoro</span>
            <input
              type="checkbox"
              checked={enableChat}
              onChange={(e) => setEnableChat(e.target.checked)}
              className="w-4 h-4 rounded border-white/20 bg-white/10 text-white focus:ring-0 cursor-pointer accent-emerald-500"
            />
          </div>

          <div className="flex items-center justify-between">
            <span className="font-semibold text-white/90">Lock room (no new members)</span>
            <input
              type="checkbox"
              checked={lockRoom}
              onChange={(e) => setLockRoom(e.target.checked)}
              className="w-4 h-4 rounded border-white/20 bg-white/10 text-white focus:ring-0 cursor-pointer accent-emerald-500"
            />
          </div>

          <div className="space-y-1">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-white/90">Discoverable</span>
              <input
                type="checkbox"
                checked={discoverable}
                onChange={(e) => setDiscoverable(e.target.checked)}
                className="w-4 h-4 rounded border-white/20 bg-white/10 text-white focus:ring-0 cursor-pointer accent-emerald-500"
              />
            </div>
            <p className="text-[11px] text-white/40">Make your room discoverable by others.</p>
          </div>
        </div>

        {/* Action Button */}
        <div className="pt-6 flex justify-end">
          <PrimaryButton onClick={handleSave} size="sm">
            Save
          </PrimaryButton>
        </div>
      </div>
    </SidePanelShell>
  );
};
