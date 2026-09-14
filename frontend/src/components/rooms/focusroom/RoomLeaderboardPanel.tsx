import React, { useEffect } from 'react';
import { Trophy, Medal, Flame, Zap, RefreshCw } from 'lucide-react';
import { GlassPanel } from './GlassPanel';
import { useRoomStore } from '@/store/useRoomStore';
import { useAuth } from '@/context/AuthContext';

const FALLBACK_AVATAR = 'https://github.com/shadcn.png';

export const RoomLeaderboardPanel: React.FC = () => {
  const { user } = useAuth();
  const activeRoom = useRoomStore((s) => s.activeRoom);
  const leaderboard = useRoomStore((s) => s.roomLeaderboard);
  const fetchRoomLeaderboard = useRoomStore((s) => s.fetchRoomLeaderboard);

  useEffect(() => {
    if (activeRoom?._id) {
      fetchRoomLeaderboard(activeRoom._id);
    }
  }, [activeRoom?._id, fetchRoomLeaderboard]);

  const displayList = leaderboard.length > 0
    ? leaderboard
    : (activeRoom?.participants || []).map((p, idx) => ({
        rank: idx + 1,
        user: {
          _id: p.user._id,
          name: p.user.name,
          picture: p.user.picture,
          level: p.level || 1,
          streak: p.streak || 1,
          badges: [],
        },
        status: p.status || ('idle' as const),
        focusMinutes: p.focusMinutes || 0,
        xpEarned: p.xp || 0,
        joinedAt: p.joinedAt,
      }));

  const getRankBadge = (rank: number) => {
    switch (rank) {
      case 1:
        return (
          <span className="w-5 h-5 rounded-full bg-amber-400/20 text-amber-300 border border-amber-400/40 flex items-center justify-center text-[11px] font-bold shrink-0 shadow-[0_0_8px_rgba(251,191,36,0.3)]">
            🥇
          </span>
        );
      case 2:
        return (
          <span className="w-5 h-5 rounded-full bg-slate-300/20 text-slate-200 border border-slate-300/40 flex items-center justify-center text-[11px] font-bold shrink-0">
            🥈
          </span>
        );
      case 3:
        return (
          <span className="w-5 h-5 rounded-full bg-amber-700/25 text-amber-500 border border-amber-600/40 flex items-center justify-center text-[11px] font-bold shrink-0">
            🥉
          </span>
        );
      default:
        return (
          <span className="w-5 h-5 rounded-full bg-white/5 text-white/50 flex items-center justify-center text-[10px] font-medium shrink-0">
            #{rank}
          </span>
        );
    }
  };

  return (
    <GlassPanel
      title="Room Standings"
      icon={Trophy}
      meta={<span className="text-[10px] text-white/50">{displayList.length} members</span>}
      action={
        <button
          type="button"
          onClick={() => activeRoom?._id && fetchRoomLeaderboard(activeRoom._id)}
          className="text-white/40 hover:text-white/80 p-1 rounded-lg hover:bg-white/5 transition-colors cursor-pointer"
          title="Refresh Standings"
        >
          <RefreshCw className="w-3.5 h-3.5" />
        </button>
      }
      className="flex flex-col max-h-[360px] overflow-hidden"
    >
      <div className="p-3.5 space-y-2 flex-1 overflow-y-auto scrollbar-thin scrollbar-thumb-white/10">
        {displayList.length === 0 ? (
          <div className="text-center py-6 text-white/40 text-xs">
            <Medal className="w-6 h-6 mx-auto mb-1.5 opacity-40 text-amber-400" />
            No study sessions logged yet in this room.
          </div>
        ) : (
          displayList.map((entry) => {
            const isMe = entry.user._id === user?._id;
            return (
              <div
                key={entry.user._id}
                className={`flex items-center justify-between p-2 rounded-xl transition-colors ${
                  isMe
                    ? 'bg-violet-500/15 border border-violet-500/30 shadow-sm'
                    : 'bg-white/5 border border-white/5 hover:bg-white/10'
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  {getRankBadge(entry.rank)}

                  <div className="relative shrink-0">
                    <img
                      src={entry.user.picture || FALLBACK_AVATAR}
                      alt={entry.user.name}
                      className="w-7 h-7 rounded-full object-cover border border-white/10"
                    />
                    {entry.status === 'focusing' && (
                      <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 bg-emerald-500 rounded-full border border-[#0d1117]" />
                    )}
                  </div>

                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-white/90 truncate flex items-center gap-1.5">
                      {entry.user.name}
                      {isMe && (
                        <span className="text-[9px] bg-violet-500/30 text-violet-300 font-bold px-1.5 py-0.2 rounded-md">
                          YOU
                        </span>
                      )}
                    </p>
                    <div className="flex items-center gap-2 text-[10px] text-white/50">
                      <span>Lvl {entry.user.level || 1}</span>
                      {entry.user.streak ? (
                        <span className="flex items-center gap-0.5 text-orange-400">
                          <Flame className="w-2.5 h-2.5" />
                          {entry.user.streak}d
                        </span>
                      ) : null}
                    </div>
                  </div>
                </div>

                {/* Stats */}
                <div className="text-right shrink-0">
                  <div className="text-xs font-bold text-white/95 flex items-center justify-end gap-1">
                    <Flame className="w-3 h-3 text-amber-400" />
                    {entry.focusMinutes || 0}m
                  </div>
                  <div className="text-[10px] text-violet-400 font-medium flex items-center justify-end gap-0.5">
                    <Zap className="w-2.5 h-2.5" />
                    +{entry.xpEarned || 0} XP
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </GlassPanel>
  );
};
