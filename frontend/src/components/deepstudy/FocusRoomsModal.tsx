import React, { useEffect, useState } from 'react';
import { X, Plus, Search, Users, RefreshCw, LogOut, Volume2, MessageSquare, Send } from 'lucide-react';
import { useRoomStore } from '@/store/useRoomStore';
import { RoomCard } from '../rooms/RoomCard';
import { CreateRoomModal } from '../rooms/CreateRoomModal';

interface FocusRoomsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const STREAM_TABS = [
  { id: 'all', label: 'All Rooms' },
  { id: 'general', label: 'General' },
  { id: 'engineering', label: 'Engineering' },
  { id: 'medical', label: 'Medical' },
  { id: 'commerce', label: 'Commerce' },
  { id: 'competitive', label: 'Competitive' },
];

export const FocusRoomsModal: React.FC<FocusRoomsModalProps> = ({ isOpen, onClose }) => {
  const { rooms, activeRoom, fetchRooms, joinRoom, leaveRoom, isLoading, messages, sendChatMessage } = useRoomStore();
  const [selectedStream, setSelectedStream] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [chatInput, setChatInput] = useState('');
  const [viewMode, setViewMode] = useState<'browse' | 'active'>('browse');

  useEffect(() => {
    if (isOpen) {
      fetchRooms();
    }
  }, [isOpen, fetchRooms]);

  useEffect(() => {
    if (activeRoom) {
      setViewMode('active');
    } else {
      setViewMode('browse');
    }
  }, [activeRoom]);

  if (!isOpen) return null;

  const filteredRooms = rooms.filter((r) => {
    const matchesStream =
      selectedStream === 'all' || (r.stream && r.stream.toLowerCase() === selectedStream.toLowerCase());
    const hostName = r.host?.name || '';
    const matchesSearch =
      r.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (r.description && r.description.toLowerCase().includes(searchQuery.toLowerCase())) ||
      hostName.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesStream && matchesSearch;
  });

  const handleJoin = async (roomId: string) => {
    await joinRoom(roomId);
    setViewMode('active');
  };

  const handleSendChat = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim()) return;
    sendChatMessage(chatInput);
    setChatInput('');
  };

  return (
    <>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm font-sans text-white select-none animate-in fade-in duration-200">
        <div className="relative w-full max-w-3xl bg-[#0c0c0e] border border-white/10 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[85vh]">
          {/* Header matching Image 2 style */}
          <div className="flex items-center justify-between px-6 pt-5 pb-4 border-b border-white/10">
            <div className="flex items-center gap-3">
              <h2 className="text-xl font-bold text-white tracking-tight">
                {activeRoom && viewMode === 'active' ? activeRoom.name : 'Focus Rooms'}
              </h2>

              {activeRoom && (
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => setViewMode('browse')}
                    className={`text-xs px-2.5 py-0.5 rounded-full border transition-all cursor-pointer ${
                      viewMode === 'browse'
                        ? 'bg-white text-black font-bold'
                        : 'bg-white/5 border-white/10 text-white/70 hover:text-white'
                    }`}
                  >
                    Browse All
                  </button>
                  <button
                    onClick={() => setViewMode('active')}
                    className={`text-xs px-2.5 py-0.5 rounded-full border transition-all cursor-pointer ${
                      viewMode === 'active'
                        ? 'bg-white text-black font-bold'
                        : 'bg-white/5 border-white/10 text-white/70 hover:text-white'
                    }`}
                  >
                    Joined Room
                  </button>
                </div>
              )}
            </div>

            <button
              onClick={onClose}
              className="text-white/50 hover:text-white transition-colors cursor-pointer p-1 rounded-lg hover:bg-white/10"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* ACTIVE ROOM VIEW */}
          {activeRoom && viewMode === 'active' ? (
            <div className="p-6 overflow-y-auto max-h-[calc(85vh-75px)] space-y-5 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
              {/* Room Overview Box */}
              <div className="bg-white/[0.04] border border-white/10 rounded-xl p-4.5 space-y-3.5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] uppercase font-bold tracking-wider px-2.5 py-0.5 rounded-md bg-white/10 text-neutral-300 border border-white/10">
                        {activeRoom.stream || 'Public Study Stream'}
                      </span>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-white/10 text-neutral-300 border border-white/10">
                        Live Co-Working
                      </span>
                    </div>
                    <p className="text-xs text-white/60 mt-1.5 font-medium">
                      {activeRoom.description || 'Synchronized live deep study session'}
                    </p>
                  </div>

                  <button
                    onClick={() => {
                      leaveRoom();
                      setViewMode('browse');
                    }}
                    className="bg-white/10 hover:bg-white/20 text-neutral-300 border border-white/10 font-semibold px-3 py-1.5 rounded-lg text-xs flex items-center gap-1.5 transition-colors cursor-pointer shrink-0"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>Leave Room</span>
                  </button>
                </div>

                <div className="flex items-center justify-between text-xs text-white/60 pt-3 border-t border-white/10">
                  <div className="flex items-center gap-1.5">
                    <Users className="w-3.5 h-3.5 text-neutral-400" />
                    <span>
                      <strong className="text-white">{activeRoom.participants.length}</strong> / {activeRoom.maxParticipants} Active Scholars
                    </span>
                  </div>
                  {activeRoom.ambientPreset && activeRoom.ambientPreset !== 'none' && (
                    <div className="flex items-center gap-1.5 capitalize text-neutral-400">
                      <Volume2 className="w-3.5 h-3.5 text-neutral-400" />
                      <span>{activeRoom.ambientPreset} Audio Playing</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Active Participants List */}
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold text-white tracking-tight flex items-center gap-1.5">
                    <Users className="w-3.5 h-3.5 text-neutral-400" />
                    <span>Studying Together Now ({activeRoom.participants.length})</span>
                  </h4>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                  {activeRoom.participants.map((p, idx) => {
                    const isRoomHost = (p.user as any)?._id === activeRoom.host?._id || (p.user as any) === activeRoom.host?._id;
                    return (
                      <div
                        key={idx}
                        className={`flex items-center gap-2.5 p-2.5 rounded-xl border text-xs transition-all ${
                          isRoomHost
                            ? 'bg-amber-500/10 border-amber-500/30'
                            : 'bg-white/[0.03] border-white/10 hover:border-white/20'
                        }`}
                      >
                        <div className="relative">
                          <img
                            src={p.user.picture || 'https://github.com/shadcn.png'}
                            alt={p.user.name}
                            className="w-7 h-7 rounded-full border border-white/20 object-cover"
                          />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="truncate font-bold text-white/90 text-xs">{p.user.name}</p>
                          <p className="text-[10px] text-neutral-400 font-medium">Focusing</p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* In-Room Chat */}
              <div className="space-y-2.5 pt-2 border-t border-white/10">
                <h4 className="text-xs font-bold text-white/80 flex items-center gap-1.5">
                  <MessageSquare className="w-3.5 h-3.5 text-neutral-400" />
                  <span>Room Chat Stream</span>
                </h4>

                <div className="h-40 overflow-y-auto bg-black/50 border border-white/10 rounded-xl p-3.5 space-y-2.5 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
                  {messages.length === 0 ? (
                    <div className="h-full flex flex-col items-center justify-center text-center py-4 text-white/30 space-y-1">
                      <MessageSquare className="w-5 h-5 text-white/20" />
                      <p className="text-xs font-semibold">No room messages yet</p>
                      <p className="text-[10px]">Send an encouraging note to your co-workers!</p>
                    </div>
                  ) : (
                    messages.map((m) => (
                      <div key={m.id} className="text-xs bg-white/[0.03] p-2 rounded-lg border border-white/5">
                        <span className="font-bold text-neutral-300">{m.user.name}: </span>
                        <span className="text-white/80">{m.text}</span>
                      </div>
                    ))
                  )}
                </div>

                <form onSubmit={handleSendChat} className="flex gap-2">
                  <input
                    type="text"
                    placeholder="Send a cheer or chat message..."
                    value={chatInput}
                    onChange={(e) => setChatInput(e.target.value)}
                    className="flex-1 bg-white/[0.04] border border-white/10 rounded-xl px-3.5 py-2 text-xs text-white placeholder:text-white/30 focus:outline-none focus:border-white/30"
                  />
                  <button
                    type="submit"
                    disabled={!chatInput.trim()}
                    className="bg-white hover:bg-white/90 text-slate-900 px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1 transition-all disabled:opacity-40"
                  >
                    <Send className="w-3.5 h-3.5" />
                  </button>
                </form>
              </div>
            </div>
          ) : (
            /* BROWSE ALL ROOMS VIEW */
            <>
              {/* Controls & Filter Bar */}
              <div className="px-6 py-3.5 border-b border-white/10 bg-white/[0.01] flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
                {/* Stream Category Tabs Capsule */}
                <div className="flex items-center bg-white/5 p-1 rounded-xl border border-white/10 overflow-x-auto [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
                  {STREAM_TABS.map((tab) => {
                    const isSelected = selectedStream === tab.id;
                    return (
                      <button
                        key={tab.id}
                        onClick={() => setSelectedStream(tab.id)}
                        className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                          isSelected
                            ? 'bg-white/20 text-white font-bold shadow-xs'
                            : 'text-white/60 hover:text-white hover:bg-white/5'
                        }`}
                      >
                        {tab.label}
                      </button>
                    );
                  })}
                </div>

                {/* Actions: Search & Create Room */}
                <div className="flex items-center gap-2">
                  <div className="relative flex-1 sm:w-44">
                    <Search className="w-3.5 h-3.5 text-white/40 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="text"
                      placeholder="Search rooms..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full bg-white/[0.04] border border-white/10 focus:border-white/30 rounded-lg pl-8 pr-3 py-1.5 text-xs text-white placeholder:text-white/30 focus:outline-none transition-colors"
                    />
                  </div>

                  <button
                    onClick={() => setIsCreateModalOpen(true)}
                    className="bg-white hover:bg-white/90 text-black font-semibold px-3.5 py-1.5 rounded-lg text-xs flex items-center gap-1.5 transition-all cursor-pointer shrink-0 shadow-sm"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Create Room</span>
                  </button>
                </div>
              </div>

              {/* Body without visible scrollbar */}
              <div className="p-6 overflow-y-auto max-h-[calc(85vh-130px)] [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
                {isLoading ? (
                  <div className="flex items-center justify-center py-16 text-white/40 text-xs gap-2 font-medium">
                    <RefreshCw className="w-4 h-4 animate-spin text-white/60" />
                    <span>Loading active focus rooms...</span>
                  </div>
                ) : filteredRooms.length === 0 ? (
                  <div className="text-center py-16 bg-white/[0.02] border border-white/10 rounded-2xl p-8 space-y-3">
                    <Users className="w-8 h-8 mx-auto text-white/20" />
                    <div className="space-y-1">
                      <h3 className="font-bold text-sm text-white">No Focus Rooms Found</h3>
                      <p className="text-xs text-white/40 font-medium">
                        Be the first to launch a room for your study stream.
                      </p>
                    </div>
                    <button
                      onClick={() => setIsCreateModalOpen(true)}
                      className="bg-white text-black font-semibold px-4 py-2 rounded-lg text-xs hover:bg-white/90 transition-colors cursor-pointer inline-flex items-center gap-1.5"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Host a Room</span>
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    {filteredRooms.map((room) => (
                      <RoomCard key={room._id} room={room} onJoin={handleJoin} />
                    ))}
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </div>

      {/* Inner Create Room Modal */}
      <CreateRoomModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        onSuccess={() => setViewMode('active')}
      />
    </>
  );
};
