import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Share2, LogOut, Crown, Target, Zap, Sparkles, Users, Flame, Headphones } from 'lucide-react';
import { RoomTimer } from '@/components/rooms/RoomTimer';
import { RoomChat } from '@/components/rooms/RoomChat';
import { ParticipantList } from '@/components/rooms/ParticipantList';
import { useRoomStore } from '@/store/useRoomStore';
import { useAuth } from '@/context/AuthContext';
import { toast } from 'sonner';

export function FocusRoomPage() {
  const { roomId } = useParams<{ roomId: string }>();
  const navigate = useNavigate();
  const { activeRoom, joinRoom, leaveRoom, isLoading, error } = useRoomStore();
  const { user } = useAuth();
  const [userGoal, setUserGoal] = useState('');
  const [currentGoal, setCurrentGoal] = useState('');

  useEffect(() => {
    if (roomId && (!activeRoom || activeRoom._id !== roomId)) {
      joinRoom(roomId);
    }
  }, [roomId, activeRoom, joinRoom]);

  const handleLeave = () => {
    leaveRoom();
    navigate('/rooms');
  };

  const handleShareRoom = () => {
    if (!activeRoom) return;
    const inviteCode = (activeRoom as any).accessCode || activeRoom._id;
    navigator.clipboard.writeText(inviteCode);
    toast.success(`Room Code "${inviteCode}" copied to clipboard! Share it with your friends.`);
  };

  const handleSetGoal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!userGoal.trim()) return;
    setCurrentGoal(userGoal.trim());
    toast.success(`Goal set: "${userGoal.trim()}"`);
  };

  if (isLoading || !activeRoom) {
    return (
      <div className="p-16 text-center text-slate-500 font-medium flex flex-col items-center justify-center space-y-3 font-sans">
        <div className="w-8 h-8 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin" />
        <p className="text-xs">Connecting to live focus room...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-16 text-center space-y-4 max-w-md mx-auto font-sans">
        <div className="p-4 rounded-2xl bg-red-50 text-red-600 text-xs font-semibold border border-red-200">
          {error}
        </div>
        <button
          onClick={() => navigate('/rooms')}
          className="bg-indigo-600 text-white hover:bg-indigo-700 font-semibold px-4 py-2 rounded-xl text-xs"
        >
          Back to Focus Rooms
        </button>
      </div>
    );
  }

  const isHost = activeRoom.host?._id === user?._id || (activeRoom.host as any) === user?._id;
  const participants = activeRoom.participants || [];

  return (
    <div className="min-h-screen bg-[#0c0c0e] text-white p-4 sm:p-6 font-sans space-y-5">
      <div className="max-w-7xl mx-auto space-y-5 pb-16">
        {/* Top Header Navigation Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-[#141417] p-4 sm:p-5 rounded-2xl border border-white/10 shadow-xl">
          <div className="flex items-center gap-3">
            <button
              onClick={handleLeave}
              className="p-2 rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 text-white transition-colors cursor-pointer"
              title="Back to Rooms"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>

            <div className="space-y-0.5">
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-lg sm:text-xl font-bold text-white tracking-tight">
                  {activeRoom.name}
                </h1>

                {isHost && (
                  <span className="bg-amber-500/10 text-amber-300 border border-amber-500/30 px-2.5 py-0.5 rounded-full text-xs font-semibold flex items-center gap-1">
                    <Crown className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
                    Room Host
                  </span>
                )}

                {activeRoom.stream && (
                  <span className="bg-white/10 text-neutral-300 border border-white/10 px-2.5 py-0.5 rounded-full text-xs font-semibold uppercase tracking-wider">
                    {activeRoom.stream}
                  </span>
                )}
              </div>

              {activeRoom.description && (
                <p className="text-xs text-white/60 font-medium">
                  {activeRoom.description}
                </p>
              )}
            </div>
          </div>

          {/* Action Controls & Live Status */}
          <div className="flex items-center gap-2.5 flex-wrap">
            <div className="bg-white/10 text-neutral-300 border border-white/10 px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5">
              <Users className="w-3.5 h-3.5 text-neutral-400" />
              <span>{participants.length} Active Scholars</span>
            </div>

            <button
              onClick={handleShareRoom}
              className="border border-white/10 bg-white/10 hover:bg-white/20 text-white rounded-xl px-3.5 py-2 text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <Share2 className="w-3.5 h-3.5 text-white/70" />
              <span>Invite</span>
            </button>

            <button
              onClick={handleLeave}
              className="bg-white hover:bg-white/90 text-slate-900 rounded-xl px-3.5 py-2 text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Leave Room</span>
            </button>
          </div>
        </div>

        {/* Live Joined Participants Hall Banner - Sleek Dark Card */}
        <div className="bg-[#141417] text-white rounded-2xl p-5 border border-white/10 shadow-xl">
          <div className="flex items-center justify-between mb-3.5 pb-2.5 border-b border-white/10">
            <div className="flex items-center gap-2">
              <Users className="w-4 h-4 text-neutral-400" />
              <h2 className="text-sm font-bold text-white tracking-tight">Co-Working Study Hall</h2>
            </div>
            <span className="text-[11px] text-neutral-400 font-medium flex items-center gap-1">
              <Sparkles className="w-3 h-3 text-neutral-400" />
              Synchronized Session
            </span>
          </div>

          {/* Participant Cards Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
            {participants.map((p, idx) => {
              const isMe = p.user?._id === user?._id;
              const isRoomHost = (p.user as any)?._id === activeRoom.host?._id || (p.user as any) === activeRoom.host?._id;

              return (
                <div
                  key={p.user?._id || idx}
                  className={`p-3 rounded-xl border flex flex-col items-center text-center space-y-1.5 relative transition-all ${
                    isMe
                      ? 'bg-white/10 border-white/25 ring-1 ring-white/20'
                      : isRoomHost
                      ? 'bg-amber-500/10 border-amber-400/30'
                      : 'bg-white/[0.03] border-white/10 hover:border-white/20'
                  }`}
                >
                  {/* Host Crown Icon */}
                  {isRoomHost && (
                    <Crown className="w-3.5 h-3.5 text-amber-400 fill-amber-400 absolute top-2 right-2" />
                  )}

                  <div className="relative">
                    <img
                      src={p.user?.picture || 'https://github.com/shadcn.png'}
                      alt={p.user?.name || 'User'}
                      className="w-10 h-10 rounded-full object-cover border border-white/20 shadow-xs"
                    />
                  </div>

                  <div className="min-w-0 w-full">
                    <p className="text-xs font-bold text-white truncate">
                      {p.user?.name || 'Scholar'}
                    </p>
                    <span className="text-[10px] text-neutral-400 font-medium inline-flex items-center gap-1">
                      <Flame className="w-2.5 h-2.5 text-neutral-400" />
                      Studying
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Main Grid Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Left Column (8 cols): Synchronized Timer & Goal Accountability */}
          <div className="lg:col-span-8 space-y-5">
            {/* Synchronized Room Timer */}
            <RoomTimer />

            {/* Session Goal Accountability Card */}
            <div className="bg-[#141417] border border-white/10 rounded-2xl p-5 shadow-xl space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-white font-bold text-xs">
                  <Target className="w-4 h-4 text-neutral-300" />
                  <span>Session Goal & Accountability</span>
                </div>
                <span className="bg-white/10 text-neutral-300 px-2.5 py-0.5 rounded-full text-[11px] font-semibold flex items-center gap-1 border border-white/10">
                  <Zap className="w-3 h-3 text-neutral-400" />
                  +15 XP Active
                </span>
              </div>

              {currentGoal ? (
                <div className="p-3 bg-white/5 border border-white/10 rounded-xl flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-neutral-400" />
                    <span className="text-xs font-semibold text-white/80">
                      Current Focus Goal: <span className="text-white font-bold">{currentGoal}</span>
                    </span>
                  </div>
                  <button
                    onClick={() => setCurrentGoal('')}
                    className="text-xs text-white/50 hover:text-white font-semibold"
                  >
                    Change
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSetGoal} className="flex items-center gap-2">
                  <input
                    type="text"
                    value={userGoal}
                    onChange={(e) => setUserGoal(e.target.value)}
                    placeholder="What are you studying in this session? (e.g., Solving 5 LeetCode Graph problems)"
                    className="bg-white/5 border border-white/10 text-white placeholder:text-white/40 rounded-xl px-3.5 py-2 text-xs w-full focus:outline-none focus:border-white/30 font-medium"
                  />
                  <button
                    type="submit"
                    disabled={!userGoal.trim()}
                    className="bg-white hover:bg-white/90 text-slate-900 font-bold px-4 py-2 rounded-xl text-xs transition-all disabled:opacity-40 cursor-pointer shrink-0"
                  >
                    Set Goal
                  </button>
                </form>
              )}
            </div>
          </div>

          {/* Right Column (4 cols): Full Height Room Chat Panel & Co-Worker List */}
          <div className="lg:col-span-4 space-y-5">
            <div className="sticky top-4 h-[calc(100vh-140px)] min-h-[520px]">
              <RoomChat
                participants={activeRoom.participants}
                hostId={activeRoom.host?._id || (activeRoom.host as any)}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

