import React, { useEffect, useState } from 'react';
import { useRoomStore, type FocusRoom } from '@/store/useRoomStore';
import { FocusTogetherTable } from '../rooms/FocusTogetherTable';
import { CreateRoomModal } from '../rooms/CreateRoomModal';
import { JoinRoomInvitation } from '../rooms/JoinRoomInvitation';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';

interface FocusRoomsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const FocusRoomsModal: React.FC<FocusRoomsModalProps> = ({ isOpen, onClose }) => {
  const navigate = useNavigate();
  const { rooms, fetchRooms, joinRoom, isLoading } = useRoomStore();
  const [searchQuery, setSearchQuery] = useState('');
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [selectedInviteRoom, setSelectedInviteRoom] = useState<FocusRoom | null>(null);

  useEffect(() => {
    if (isOpen) {
      fetchRooms();
    }
  }, [isOpen, fetchRooms]);

  if (!isOpen) return null;

  const handlePromptJoin = (roomId: string) => {
    const target = rooms.find((r) => r._id === roomId || r.slug === roomId);
    if (target) {
      setSelectedInviteRoom(target);
    } else {
      navigate(`/rooms/${roomId}`);
    }
  };

  const handleConfirmJoin = async () => {
    if (selectedInviteRoom) {
      try {
        await joinRoom(selectedInviteRoom._id);
      } catch (err: any) {
        toast.error(err.message);
        return;
      }
      setSelectedInviteRoom(null);
      onClose();
      navigate('/dashboard');
    }
  };

  return (
    <>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-2.5 sm:p-6 overflow-hidden font-sans text-white select-none animate-in fade-in duration-200">
        <div onClick={onClose} className="fixed inset-0 bg-transparent" />
        <div className="relative z-10 w-full max-w-5xl max-h-[calc(100dvh-1.5rem)] sm:max-h-[calc(100dvh-3rem)] flex flex-col my-auto overflow-hidden">
          <FocusTogetherTable
            rooms={rooms}
            onJoin={handlePromptJoin}
            onCreateClick={() => setIsCreateModalOpen(true)}
            onClose={onClose}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            isLoading={isLoading}
          />
        </div>
      </div>

      {/* Pre-Join Invitation Modal Overlay matching Screenshot #1 */}
      {selectedInviteRoom && (
        <JoinRoomInvitation
          room={selectedInviteRoom}
          onJoin={handleConfirmJoin}
          onDecline={() => setSelectedInviteRoom(null)}
          isLoading={isLoading}
        />
      )}

      {/* Inner Create Room Modal */}
      <CreateRoomModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        onSuccess={(newRoom) => {
          setIsCreateModalOpen(false);
          onClose();
          navigate(`/rooms/${newRoom._id}`);
        }}
      />
    </>
  );
};
