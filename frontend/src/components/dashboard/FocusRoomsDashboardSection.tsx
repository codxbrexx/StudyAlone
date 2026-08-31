import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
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
    await joinRoom(roomId);
    navigate(`/rooms/${roomId}`);
  };

  return (
    <div className="lg:col-span-3 space-y-4 font-sans text-slate-900">
      {/* Section Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white border border-slate-200/80 rounded-2xl p-5 shadow-2xs">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <h3 className="text-base font-bold text-slate-900 tracking-tight flex items-center gap-2">
              <span>Live Focus Rooms</span>
              <span className="bg-slate-100 text-slate-700 border border-slate-200 px-2 py-0.5 rounded-full text-[11px] font-semibold">
                Card View
              </span>
            </h3>
          </div>
          <p className="text-xs text-slate-500 font-medium">
            Join real-time synchronized Pomodoro sessions with co-workers across all streams.
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <div className="hidden md:flex items-center gap-1.5 text-xs text-slate-500 font-semibold bg-slate-50 border border-slate-200/80 px-3 py-1.5 rounded-xl">
            <Users className="w-3.5 h-3.5 text-slate-400" />
            <span>{totalFocusers} Co-workers Online</span>
          </div>

          <button
            onClick={() => setIsCreateModalOpen(true)}
            className="bg-[#6E36E4] hover:bg-[#5B2AC6] text-white font-bold px-4 py-2 rounded-xl text-xs shadow-2xs transition-colors flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5 stroke-[3]" />
            <span>Create Room</span>
          </button>

          <button
            onClick={() => navigate('/rooms')}
            className="bg-white border border-slate-200/80 text-slate-700 hover:bg-slate-50 font-semibold px-4 py-2 rounded-xl text-xs transition-colors flex items-center gap-1 cursor-pointer"
          >
            <span>View All</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Active Joined Banner (If user is currently in a room) */}
      {activeRoom && (
        <div className="p-4 rounded-2xl bg-gradient-to-r from-purple-50 to-indigo-50 border border-purple-200/80 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-[#6E36E4] text-white flex items-center justify-center shrink-0 shadow-md">
            </div>
            <div>
              <span className="text-[10px] uppercase font-bold text-[#6E36E4] tracking-wider">Currently Joined</span>
              <h4 className="text-xs font-bold text-slate-900 truncate">{activeRoom.name}</h4>
            </div>
          </div>

          <button
            onClick={() => navigate(`/rooms/${activeRoom._id}`)}
            className="bg-[#6E36E4] hover:bg-[#5B2AC6] text-white font-semibold px-3.5 py-1.5 rounded-xl text-xs shadow-2xs transition-colors shrink-0 cursor-pointer"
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
            variant="light"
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
