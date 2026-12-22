import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { Users, Plus, ArrowRight } from 'lucide-react';
import { useRoomStore } from '@/store/useRoomStore';
import { RoomCard } from '@/components/rooms/RoomCard';
import { CreateRoomModal } from '@/components/rooms/CreateRoomModal';

export function FocusRoomsDashboardSection() {
  const navigate = useNavigate();
  const rooms = useRoomStore((s) => s.rooms);
  const activeRoom = useRoomStore((s) => s.activeRoom);
  const fetchRooms = useRoomStore((s) => s.fetchRooms);
  const joinRoom = useRoomStore((s) => s.joinRoom);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

  useEffect(() => {
    fetchRooms();
  }, [fetchRooms]);

  // Top 3 active focus rooms for display on dashboard
  const displayRooms = rooms.slice(0, 3);
  const totalFocusers = rooms.reduce((acc, r) => acc + (r.participants?.length || 0), 0);

  const handleJoin = async (roomId: string) => {
    try {
      await joinRoom(roomId);
    } catch (err: any) {
      toast.error(err.message);
      return;
    }
    navigate(`/rooms/${roomId}`);
  };

  return (
    <div className="lg:col-span-3 space-y-4 font-sans text-white">
      {/* Section Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-[#1e1e1f] border border-[#343435] rounded-2xl p-5 shadow-sm">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <h3 className="text-base font-bold text-white tracking-tight flex items-center gap-2">
              <span>Live Focus Rooms</span>
              <span className="bg-[#282829] text-neutral-300 border border-[#343435] px-2 py-0.5 rounded-full text-[11px] font-semibold">
                Card View
              </span>
            </h3>
          </div>
          <p className="text-xs text-neutral-400 font-medium">
            Join real-time synchronized Pomodoro sessions with co-workers across all streams.
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <div className="hidden md:flex items-center gap-1.5 text-xs text-neutral-300 font-medium bg-[#282829] border border-[#343435] px-3 py-1.5 rounded-xl">
            <Users className="w-3.5 h-3.5 text-neutral-400" />
            <span>{totalFocusers} Co-workers Online</span>
          </div>

          <button
            onClick={() => setIsCreateModalOpen(true)}
            className="bg-white hover:bg-neutral-200 text-black font-semibold px-4 py-2 rounded-xl text-xs shadow-sm transition-colors flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5 stroke-[3]" />
            <span>Create Room</span>
          </button>

          <button
            onClick={() => navigate('/rooms')}
            className="bg-[#282829] border border-[#343435] text-neutral-300 hover:text-white hover:bg-[#323234] font-semibold px-4 py-2 rounded-xl text-xs transition-colors flex items-center gap-1 cursor-pointer"
          >
            <span>View All</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Active Joined Banner (If user is currently in a room) */}
      {activeRoom && (
        <div className="p-4 rounded-2xl bg-[#1e1e1f] border border-[#343435] flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-[#282829] border border-[#343435] text-white flex items-center justify-center shrink-0 shadow-sm">
              <Users className="w-4 h-4 text-neutral-300" />
            </div>
            <div>
              <span className="text-[10px] uppercase font-bold text-neutral-400 tracking-wider">Currently Joined</span>
              <h4 className="text-xs font-bold text-white truncate">{activeRoom.name}</h4>
            </div>
          </div>

          <button
            onClick={() => navigate(`/rooms/${activeRoom._id}`)}
            className="bg-white hover:bg-neutral-200 text-black font-semibold px-3.5 py-1.5 rounded-xl text-xs shadow-sm transition-colors shrink-0 cursor-pointer"
          >
            Return to Room
          </button>
        </div>
      )}

      {/* Grid of Room Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {displayRooms.map((room) => (
          <RoomCard
            key={room._id}
            room={room}
            onJoin={handleJoin}
            variant="dark"
          />
        ))}
      </div>

      {/* Create Room Modal */}
      <CreateRoomModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        onSuccess={(newRoom) => navigate(`/rooms/${newRoom._id}`)}
      />
    </div>
  );
}
