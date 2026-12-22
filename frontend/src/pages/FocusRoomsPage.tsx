import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { FocusTogetherTable } from '@/components/rooms/FocusTogetherTable';
import { CreateRoomModal } from '@/components/rooms/CreateRoomModal';
import { JoinRoomInvitation } from '@/components/rooms/JoinRoomInvitation';
import { useRoomStore, type FocusRoom } from '@/store/useRoomStore';

export function FocusRoomsPage() {
  const navigate = useNavigate();
  const { rooms, fetchRooms, joinRoom, isLoading } = useRoomStore();
  const [searchQuery, setSearchQuery] = useState('');
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [selectedInviteRoom, setSelectedInviteRoom] = useState<FocusRoom | null>(null);

  useEffect(() => {
    fetchRooms();
  }, [fetchRooms]);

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
      const targetId = selectedInviteRoom.slug || selectedInviteRoom._id;
      setSelectedInviteRoom(null);
      navigate(`/rooms/${targetId}`);
    }
  };

  return (
    <div className="min-h-[85vh] flex items-center justify-center p-4 sm:p-6 font-sans">
      <FocusTogetherTable
        rooms={rooms}
        onJoin={handlePromptJoin}
        onCreateClick={() => setIsCreateModalOpen(true)}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        isLoading={isLoading}
      />

      {/* Pre-Join Invitation Modal Overlay matching Screenshot #1 */}
      {selectedInviteRoom && (
        <JoinRoomInvitation
          room={selectedInviteRoom}
          onJoin={handleConfirmJoin}
          onDecline={() => setSelectedInviteRoom(null)}
          isLoading={isLoading}
        />
      )}

      <CreateRoomModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        onSuccess={(newRoom) => navigate(`/rooms/${newRoom._id}`)}
      />
    </div>
  );
}
