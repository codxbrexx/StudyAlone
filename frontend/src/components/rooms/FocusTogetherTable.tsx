import React, { useState } from 'react';
import { Plus, Search, X, ArrowRight, RefreshCw, Radio, Sparkles } from 'lucide-react';
import type { FocusRoom } from '@/store/useRoomStore';

interface FocusTogetherTableProps {
  rooms: FocusRoom[];
  onJoin: (roomId: string) => void;
  onCreateClick: () => void;
  onClose?: () => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  isLoading?: boolean;
}

export const FocusTogetherTable: React.FC<FocusTogetherTableProps> = ({
  rooms,
  onJoin,
  onCreateClick,
  onClose,
  searchQuery,
  onSearchChange,
  isLoading = false,
}) => {
  const [selectedTag, setSelectedTag] = useState<string>('All');
  const tags = ['All', 'Coding', 'Exam Prep', 'Silent Study', 'Pomodoro'];

  const filteredRooms = rooms.filter((r) => {
    const hostName = r.host?.name || '';
    const q = searchQuery.toLowerCase();
    const matchesQuery =
      r.name.toLowerCase().includes(q) ||
      (r.description && r.description.toLowerCase().includes(q)) ||
      hostName.toLowerCase().includes(q);

    const matchesTag =
      selectedTag === 'All' ||
      (r.name && r.name.toLowerCase().includes(selectedTag.toLowerCase())) ||
      (r.description && r.description.toLowerCase().includes(selectedTag.toLowerCase()));

    return matchesQuery && matchesTag;
  });

  return (
    <div className="w-full max-w-5xl mx-auto bg-[#0d0f12]/80 backdrop-blur-2xl border border-white/10 rounded-2xl shadow-2xl overflow-hidden font-sans text-white p-6 sm:p-8 space-y-6">
    <div className="w-full max-w-5xl mx-auto bg-[#0c0e14]/35 backdrop-blur-2xl border border-white/20 rounded-2xl shadow-2xl overflow-hidden font-sans text-white p-6 sm:p-8 space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2.5">
            <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-purple-400" />
              Focus Rooms
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-neutral-300 font-medium">
            Join a live study room and stay accountable together
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <button
            onClick={onCreateClick}
            className="bg-purple-600 hover:bg-purple-500 text-white font-bold px-4 py-2 rounded-xl text-xs flex items-center gap-1.5 shadow-lg transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4 stroke-[2.5]" />
            <span>Create Room</span>
          </button>

          {onClose && (
            <button
              onClick={onClose}
              className="text-neutral-400 hover:text-white transition-colors cursor-pointer p-1.5 rounded-lg hover:bg-white/10"
              title="Close"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>
      </div>

      {/* Filter Row: Search & Tag Filter Chips */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search rooms or hosts..."
            className="w-full bg-white/10 border border-white/15 focus:border-white/40 rounded-xl pl-9 pr-4 py-2 text-xs text-white placeholder:text-neutral-400 focus:outline-none transition-all font-medium backdrop-blur-md"
          />
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0 no-scrollbar">
          {tags.map((t) => (
            <button
              key={t}
              onClick={() => setSelectedTag(t)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                selectedTag === t
                  ? 'bg-white text-black font-bold shadow-sm'
                  : 'bg-white/5 hover:bg-white/10 text-white/70 hover:text-white border border-white/10'
              }`}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      {/* Table Section */}
      <div className="overflow-x-auto [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
        <table className="w-full text-left border-separate border-spacing-y-2.5">
          <thead>
            <tr className="text-xs font-semibold text-neutral-400 border-b border-white/10">
              <th className="pb-2 px-4 w-[30%] font-semibold">Room Name</th>
              <th className="pb-2 px-4 w-[28%] font-semibold hidden sm:table-cell">Status & Topic</th>
              <th className="pb-2 px-4 w-[18%] font-semibold">Members</th>
              <th className="pb-2 px-4 w-[14%] font-semibold hidden sm:table-cell">Host</th>
              <th className="pb-2 px-4 w-[10%] text-right font-semibold"></th>
            </tr>
          </thead>

          <tbody>
            {isLoading ? (
              <tr>
                <td colSpan={5} className="py-12 text-center text-xs text-neutral-400 font-medium">
                  <div className="flex items-center justify-center gap-2">
                    <RefreshCw className="w-4 h-4 animate-spin text-neutral-300" />
                    <span>Loading focus rooms...</span>
                  </div>
                </td>
              </tr>
            ) : filteredRooms.length === 0 ? (
              <tr>
                <td colSpan={5} className="py-12 text-center text-xs text-neutral-400 font-medium">
                  No focus rooms match your criteria. Click &ldquo;Create Room&rdquo; to start one!
                </td>
              </tr>
            ) : (
              filteredRooms.map((room) => {
                const participants = room.participants || [];
                const avatars = participants.slice(0, 3);
                const hostName = room.host?.name || 'Anonymous Scholar';

                return (
                  <tr
                    key={room._id}
                    className="bg-white/[0.04] hover:bg-white/[0.08] transition-all rounded-xl border border-white/10 group backdrop-blur-md"
                  >
                    {/* Name */}
                    <td className="py-3.5 px-4 rounded-l-xl font-bold text-sm text-white tracking-tight">
                      <div className="space-y-0.5">
                        <div className="flex items-center gap-2">
                          <span className="truncate">{room.name}</span>
                          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse shrink-0" />
                        </div>
                        <p className="text-[11px] text-white/50 font-normal sm:hidden truncate">
                          {room.description || 'Live Focus Session'}
                        </p>
                      </div>
                    </td>

                    {/* Status & Topic */}
                    <td className="py-3.5 px-4 text-xs text-neutral-300 font-medium max-w-[220px] truncate hidden sm:table-cell">
                      <div className="flex items-center gap-2">
                        <span className="inline-flex items-center gap-1 bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 px-2 py-0.5 rounded-full text-[10px] font-bold">
                          <Radio className="w-3 h-3 animate-pulse" />
                          Live
                        </span>
                        <span className="truncate text-white/70">{room.description || 'Silent Study'}</span>
                      </div>
                    </td>

                    {/* Members */}
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-2">
                        <div className="flex items-center -space-x-2">
                          {avatars.length > 0 ? (
                            avatars.map((p, idx) => (
                              <div key={idx} className="relative">
                                <img
                                  src={p.user?.picture || 'https://github.com/shadcn.png'}
                                  alt={p.user?.name || 'Member'}
                                  className="w-7 h-7 rounded-full object-cover border-2 border-black/60"
                                />
                              </div>
                            ))
                          ) : (
                            <div className="w-7 h-7 rounded-full bg-white/10 flex items-center justify-center text-[10px] font-bold text-neutral-300 border-2 border-black/60">
                              0
                            </div>
                          )}
                          {participants.length > 3 && (
                            <div className="w-7 h-7 rounded-full bg-white/10 flex items-center justify-center text-[9px] font-bold text-neutral-200 border-2 border-black/60">
                              +{participants.length - 3}
                            </div>
                          )}
                        </div>
                        <span className="text-[11px] text-white/40 font-mono hidden md:inline">
                          ({participants.length})
                        </span>
                      </div>
                    </td>

                    {/* Host */}
                    <td className="py-3.5 px-4 text-xs font-medium text-neutral-300 truncate max-w-[120px] hidden sm:table-cell">
                      {hostName}
                    </td>

                    {/* Action */}
                    <td className="py-3.5 px-4 rounded-r-xl text-right">
                      <button
                        onClick={() => onJoin(room._id)}
                        className="bg-white/15 hover:bg-white/25 border border-white/20 text-white font-semibold px-4 py-1.5 rounded-xl text-xs inline-flex items-center gap-1 cursor-pointer transition-all hover:scale-105 active:scale-95 shadow-sm"
                      >
                        <span>Join</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
