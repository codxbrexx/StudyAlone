import React, { useState } from 'react';
import { Flame, Clock, BarChart2, Video } from 'lucide-react';
import { RoomIdentity } from './RoomIdentity';
import { ProfileDropdown } from '@/components/deepstudy/ProfileDropdown';
import { useAuth } from '@/context/AuthContext';
import { useRoomStore, type FocusRoom } from '@/store/useRoomStore';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';

interface RoomTopControlsProps {
  room: FocusRoom;
  onOpenFocusRoomsModal?: () => void;
}

export const RoomTopControls: React.FC<RoomTopControlsProps> = ({
  room,
  onOpenFocusRoomsModal,
}) => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const leaveRoom = useRoomStore((s) => s.leaveRoom);
  const isCameraOn = useRoomStore((s) => s.isCameraOn);
  const toggleCamera = useRoomStore((s) => s.toggleCamera);

  const [isProfileOpen, setIsProfileOpen] = useState(false);

  const handleLeave = () => {
    leaveRoom();
    navigate('/dashboard');
    toast.info('You left the focus room.');
  };

  const userName = user?.name || 'Md Mozammil Ali';
  const initials = userName
    .split(' ')
    .map((n) => n[0])
    .join('')
    .substring(0, 2)
    .toUpperCase();

  return (
    <div className="flex items-center gap-2 font-sans select-none z-40">
      {/* 1. Streak Indicator */}
      <div className="h-9 px-3 flex items-center gap-1.5 bg-[#254261]/80 border border-white/5 text-white text-xs font-semibold rounded-xl backdrop-blur-md shadow-sm">
        <Flame className="w-3.5 h-3.5 text-white fill-white" />
        <span>2</span>
      </div>

      {/* 2. Current Session Duration */}
      <div className="h-9 px-3 flex items-center gap-1.5 bg-[#254261]/80 border border-white/5 text-white text-xs font-semibold rounded-xl backdrop-blur-md shadow-sm">
        <Clock className="w-3.5 h-3.5 text-white" />
        <span>0m</span>
      </div>

      {/* 3. Statistics Shortcut */}
      <button
        onClick={() => toast.info('Analytics shortcut')}
        className="w-9 h-9 flex items-center justify-center bg-[#254261]/80 hover:bg-[#254261] border border-white/5 text-white rounded-xl backdrop-blur-md transition-colors cursor-pointer shadow-sm"
        title="Analytics"
      >
        <BarChart2 className="w-4 h-4" />
      </button>

      {/* 4. Media/Video Indicator */}
      <button
        onClick={toggleCamera}
        className={`w-9 h-9 flex items-center justify-center border rounded-xl backdrop-blur-md transition-colors cursor-pointer shadow-sm ${
          isCameraOn
            ? 'bg-[#254261]/80 text-white border-white/5 hover:bg-[#254261]'
            : 'bg-[#254261]/80 text-white border-white/5 hover:bg-[#254261]'
        }`}
        title={isCameraOn ? 'Camera On' : 'Camera Off'}
      >
        <Video className="w-4 h-4" />
      </button>

      {/* 5. ROOM IDENTITY (Displays room.name, e.g. "Yoda Katasuki") */}
      <RoomIdentity room={room} onLeaveRoom={handleLeave} />

      {/* 6. USER PROFILE AVATAR (Circular avatar MM / picture, opens ProfileDropdown) */}
      <div className="relative">
        <button
          onClick={() => setIsProfileOpen(!isProfileOpen)}
          className="w-10 h-10 ml-1 rounded-full bg-[#1b232a] text-white font-extrabold text-sm flex items-center justify-center ring-2 ring-[#408fff] hover:ring-[#5b9eff] shadow-md transition-all cursor-pointer overflow-hidden"
          title={userName}
        >
          {user?.picture ? (
            <img src={user.picture} alt={userName} className="w-full h-full object-cover" />
          ) : (
            <span>{initials}</span>
          )}
        </button>

        {/* Profile Dropdown Menu Popover matching Reference Screenshot #3 */}
        <ProfileDropdown
          isOpen={isProfileOpen}
          onClose={() => setIsProfileOpen(false)}
          onOpenFocusRooms={onOpenFocusRoomsModal}
        />
      </div>
    </div>
  );
};
