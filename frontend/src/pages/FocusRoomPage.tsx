import { useEffect, useState } from 'react';
import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
import { useRoomStore } from '@/store/useRoomStore';
import { useAuth } from '@/context/AuthContext';
import { JoinRoomInvitation } from '@/components/rooms/JoinRoomInvitation';
import { FocusRoomShell } from '@/components/rooms/focusroom/FocusRoomShell';

export function FocusRoomPage() {
  const { roomId } = useParams<{ roomId: string }>();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { user } = useAuth();
  const { rooms, fetchRooms, activeRoom, joinRoom, isLoading, error } = useRoomStore();

  const isAlreadyJoined = activeRoom && (activeRoom._id === roomId || activeRoom.slug === roomId);
  const [hasAcceptedJoin, setHasAcceptedJoin] = useState(!!isAlreadyJoined);

  useEffect(() => {
    fetchRooms();
  }, [fetchRooms]);

  // Find targeted room object from rooms list or activeRoom
  const targetedRoom = rooms.find((r) => r._id === roomId || r.slug === roomId) || activeRoom;

  const handleAcceptJoin = async () => {
    if (roomId) {
      try {
        await joinRoom(roomId, searchParams.get('code') ?? undefined);
      } catch {
        return; // refused: the invitation shows the store's error
      }
    }
    setHasAcceptedJoin(true);
  };

  const handleDeclineJoin = () => {
    navigate('/rooms');
  };

  const isJoined = hasAcceptedJoin || Boolean(isAlreadyJoined);

  // If user has not clicked "Join" on the invitation card yet, show JoinRoomInvitation overlay!
  if (!isJoined) {
    return (
      <div className="fixed inset-0 z-50 w-screen h-[100dvh] overflow-hidden bg-[#1e1e1f]">
        {/* Background ambient preview */}
        <div
          className="absolute inset-0 bg-cover bg-center filter blur-lg scale-105 opacity-60"
          style={{ backgroundImage: 'url(https://images.unsplash.com/photo-1519681393784-d120267933ba?w=1600)' }}
        />

        <JoinRoomInvitation
          room={targetedRoom}
          onJoin={handleAcceptJoin}
          onDecline={handleDeclineJoin}
          isLoading={isLoading}
          error={error}
        />
      </div>
    );
  }

  if (!targetedRoom) {
    return (
      <div className="fixed inset-0 z-50 bg-[#1e1e1f] flex flex-col items-center justify-center space-y-3 font-sans text-white">
        <div className="w-8 h-8 border-2 border-purple-500 border-t-transparent rounded-full animate-spin" />
        <p className="text-xs text-white/60 font-medium">Loading room details...</p>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      <FocusRoomShell
        room={targetedRoom}
        participants={targetedRoom.participants || []}
        currentUserId={user?._id}
      />
    </div>
  );
}

