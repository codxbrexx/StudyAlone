import React, { useState } from 'react';
import { toast } from 'sonner';
import { ModalShell } from './ModalShell';
import { Globe, Users, ChevronLeft, ChevronRight, Gift, Info, Clock, TrendingUp, TrendingDown, Minus } from 'lucide-react';

type Trend = 'up' | 'down' | 'neutral';

interface LeaderboardUser {
  rank: number;
  name: string;
  avatar: string;
  flag?: string;
  bio?: string;
  focusedTime: string;
  gifts?: number;
  trend?: Trend;
}

const MOCK_LEADERBOARD: LeaderboardUser[] = [
  {
    rank: 1,
    name: 'Nguyễn Quốc Khánh',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=100&q=80',
    flag: '🇻🇳',
    bio: 'My bio: editbox.store',
    focusedTime: '9h 10m',
    trend: 'neutral',
  },
  {
    rank: 2,
    name: 'Spoorthi',
    avatar: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=100&q=80',
    flag: '🇮🇳',
    bio: '< Inspire >',
    focusedTime: '6h 35m',
    trend: 'up',
  },
  {
    rank: 3,
    name: '✨Sunshine✨',
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=100&q=80',
    flag: '🇸🇬',
    bio: 'You either suffer the grind or suffer regret',
    focusedTime: '5h 16m',
    trend: 'up',
  },
  {
    rank: 4,
    name: 'One step before judge',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=100&q=80',
    focusedTime: '4h 56m',
    trend: 'up',
  },
  {
    rank: 5,
    name: 'kvoizz',
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=100&q=80',
    flag: '🇰🇷',
    bio: '컴퓨터공학 전공',
    focusedTime: '4h 35m',
    gifts: 1,
    trend: 'down',
  },
  {
    rank: 6,
    name: 'YUVI',
    avatar: 'https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?auto=format&fit=crop&w=100&q=80',
    flag: '🇮🇳',
    bio: 'No Social Life!! Holding 12th + NDA + Responsibilities++',
    focusedTime: '4h 14m',
    trend: 'up',
  },
  {
    rank: 7,
    name: 'BloodyGloves',
    avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=100&q=80',
    flag: '🇨🇴',
    bio: 'escape slavery',
    focusedTime: '4h 4m',
    trend: 'neutral',
  },
];

interface LeaderboardModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const TrendIndicator = ({ trend }: { trend?: Trend }) => {
  if (trend === 'up') return <TrendingUp className="w-3.5 h-3.5 text-emerald-400" />;
  if (trend === 'down') return <TrendingDown className="w-3.5 h-3.5 text-red-400" />;
  return <Minus className="w-3 h-3 text-white/30" />;
};

export const LeaderboardModal: React.FC<LeaderboardModalProps> = ({ isOpen, onClose }) => {
  const [scope, setScope] = useState<'global' | 'friends'>('global');
  const [timeframe, setTimeframe] = useState<'daily' | 'weekly' | 'monthly'>('daily');

  return (
    <ModalShell isOpen={isOpen} onClose={onClose} maxWidth="max-w-3xl">
      <div className="space-y-6 pt-1">
        {/* Top Header Row */}
        <div className="flex items-center justify-between">
          {/* Scope Pills */}
          <div className="flex items-center bg-white/5 p-1 rounded-xl border border-white/10">
            <button
              onClick={() => setScope('global')}
              className={`flex items-center gap-2 px-4 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                scope === 'global' ? 'bg-white text-black font-bold' : 'text-white/60 hover:text-white'
              }`}
            >
              <Globe className="w-3.5 h-3.5" />
              <span>Global</span>
            </button>
            <button
              onClick={() => setScope('friends')}
              className={`flex items-center gap-2 px-4 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                scope === 'friends' ? 'bg-white text-black font-bold' : 'text-white/60 hover:text-white'
              }`}
            >
              <Users className="w-3.5 h-3.5" />
              <span>Friends</span>
            </button>
          </div>

          {/* Timeframe Pills & Info */}
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-1 text-[11px] font-bold tracking-wider text-white/50">
              {(['daily', 'weekly', 'monthly'] as const).map((tf) => (
                <button
                  key={tf}
                  onClick={() => setTimeframe(tf)}
                  className={`px-3 py-1.5 rounded-lg uppercase transition-all ${
                    timeframe === tf ? 'bg-white text-black font-extrabold' : 'hover:text-white'
                  }`}
                >
                  {tf}
                </button>
              ))}
            </div>
            <button className="text-white/40 hover:text-white" title="Leaderboard Rules">
              <Info className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Date Selector Row */}
        <div className="flex items-center justify-center gap-4 py-1">
          <button className="p-1 rounded hover:bg-white/10 text-white/70">
            <ChevronLeft className="w-4 h-4" />
          </button>
          <span className="text-xs font-bold text-white bg-white/5 border border-white/10 px-6 py-1.5 rounded-full">
            28 Aug 2026
          </span>
          <button className="p-1 rounded hover:bg-white/10 text-white/70">
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        {/* Leaderboard Table */}
        <div className="space-y-1 max-h-[380px] overflow-y-auto pr-1">
          {/* Table header */}
          <div className="grid grid-cols-12 text-[11px] font-bold text-white/50 px-4 py-2 border-b border-white/10">
            <span className="col-span-1">#</span>
            <span className="col-span-8">User</span>
            <span className="col-span-3 flex items-center justify-end">
              <Clock className="w-3.5 h-3.5" />
            </span>
          </div>

          {MOCK_LEADERBOARD.map((user) => (
            <div
              key={user.rank}
              className="grid grid-cols-12 items-center px-4 py-3 rounded-xl hover:bg-white/5 transition-colors border-b border-white/5 text-xs text-white"
            >
              {/* Rank + trend indicator */}
              <div className="col-span-1 flex items-center gap-1 font-bold text-white/80">
                <TrendIndicator trend={user.trend} />
                <span className={user.rank === 1 ? 'text-yellow-400 font-extrabold' : ''}>
                  {user.rank}
                </span>
              </div>

              {/* User details */}
              <div className="col-span-8 flex items-center gap-3">
                <img
                  src={user.avatar}
                  alt={user.name}
                  className="w-8 h-8 rounded-full object-cover border border-white/20"
                />
                <div className="space-y-0.5 overflow-hidden">
                  <div className="flex items-center gap-1.5 font-bold truncate">
                    {user.flag && <span>{user.flag}</span>}
                    <span className="truncate">{user.name}</span>
                  </div>
                  {user.bio && <p className="text-[10px] text-white/50 truncate">{user.bio}</p>}
                </div>
              </div>

              {/* Duration & Reward */}
              <div className="col-span-3 flex items-center justify-end gap-3 font-semibold">
                <span>{user.focusedTime}</span>
                <button
                  onClick={() => toast.success(`Sent gift to ${user.name}!`)}
                  className="text-white/40 hover:text-yellow-400 transition-colors p-1 flex items-center gap-0.5"
                  title="Send gift"
                >
                  <Gift className="w-3.5 h-3.5" />
                  {user.gifts ? <span className="text-[10px]">{user.gifts}</span> : null}
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </ModalShell>
  );
};
