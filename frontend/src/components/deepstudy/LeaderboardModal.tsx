import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Globe,
  Users,
  ChevronLeft,
  ChevronRight,
  Gift,
  Info,
  Clock,
  TrendingUp,
  TrendingDown,
  Minus,
  X,
  Check,
  Trophy,
  Building2,
  Laptop,
  Stethoscope,
  Target,
  ArrowRight,
  type LucideIcon,
} from 'lucide-react';
import { useLeaderboardStore } from '@/store/useLeaderboardStore';
import type { Trend, LeaderboardUser } from '@/store/useLeaderboardStore';
import { SendGiftModal } from './SendGiftModal';
import { UserProfileModal } from './UserProfileModal';
import { useAuth } from '@/context/AuthContext';
import { useNavigate } from 'react-router-dom';
import api from '@/services/api';

interface LeaderboardModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const TrendBadge = ({ trend }: { trend?: Trend }) => {
  if (trend === 'up') return <TrendingUp className="w-3.5 h-3.5 text-emerald-400 shrink-0" />;
  if (trend === 'down') return <TrendingDown className="w-3.5 h-3.5 text-rose-400 shrink-0" />;
  return <Minus className="w-3 h-3 text-white/30 shrink-0" />;
};

interface HubUser {
  rank: number;
  userId: string;
  name: string;
  picture: string;
  xp: number;
  level: number;
  focusMinutes: number;
}

interface HubData {
  stream: string;
  collectiveMinutes: number;
  activeUsers: number;
  goalMinutes: number;
  top: HubUser[];
}

interface GlobalHubData {
  collectiveMinutes: number;
  activeUsers: number;
  goalMinutes: number;
}

const STREAM_CONFIG: Record<string, { label: string; icon: LucideIcon }> = {
  engineering: { label: 'Engineering', icon: Laptop },
  medical: { label: 'Medical', icon: Stethoscope },
  commerce: { label: 'Commerce', icon: TrendingUp },
  competitive: { label: 'Competitive', icon: Trophy },
  custom: { label: 'Other', icon: Globe },
};

const STREAM_KEYS = ['engineering', 'medical', 'commerce', 'competitive', 'custom'];

function fmtMinutes(mins: number): string {
  if (mins < 60) return `${mins}m`;
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return m === 0 ? `${h}h` : `${h}h ${m}m`;
}

function MiniProgressBar({ value, max }: { value: number; max: number }) {
  const pct = Math.min(100, Math.round((value / Math.max(1, max)) * 100));
  return (
    <div className="relative w-full h-1 bg-white/[0.08] rounded-full overflow-hidden mt-1.5">
      <div
        className="absolute left-0 top-0 h-full bg-white/60 rounded-full transition-all duration-700"
        style={{ width: `${pct}%` }}
      />
    </div>
  );
}

export const LeaderboardModal: React.FC<LeaderboardModalProps> = ({ isOpen, onClose }) => {
  const {
    scope,
    timeframe,
    selectedDate,
    isRulesModalOpen,
    rankings: storeRankings,
    userRank: storeUserRank,
    isLoading,
    setScope,
    setTimeframe,
    navigateDate,
    setIsRulesModalOpen,
    fetchLeaderboard,
  } = useLeaderboardStore();

  const [giftTargetUser, setGiftTargetUser] = useState<LeaderboardUser | null>(null);
  const [selectedProfileUser, setSelectedProfileUser] = useState<LeaderboardUser | null>(null);
  const navigate = useNavigate();
  // Bug fix: useAuth() used to be called AFTER the `if (!isOpen) return null;`
  // early return below. Hooks must run unconditionally in the same order on
  // every render (Rules of Hooks) — while closed, this component skipped the
  // useAuth() hook entirely; the moment it opened, that call appeared out of
  // nowhere and every hook after it shifted into the wrong slot. React's
  // internal hook list is order-indexed, not name-indexed, so this silently
  // corrupts state for any hook declared later than this one, and React logs
  // "change in the order of Hooks" the first time a closed instance opens.
  const { user } = useAuth();

  const [activeTab, setActiveTab] = useState<'rankings' | 'hubs'>('rankings');
  const [hubs, setHubs] = useState<HubData[]>([]);
  const [hubsGlobal, setHubsGlobal] = useState<GlobalHubData | null>(null);
  const [hubsLoading, setHubsLoading] = useState(false);
  const [activeStream, setActiveStream] = useState<string>('engineering');

  useEffect(() => {
    if (isOpen) {
      fetchLeaderboard();
    }
  }, [isOpen, fetchLeaderboard]);

  useEffect(() => {
    if (!isOpen || activeTab !== 'hubs') return;
    const load = async () => {
      setHubsLoading(true);
      try {
        const { data } = await api.get('/leaderboard/hubs');
        if (data?.success) {
          setHubs(data.data.hubs ?? []);
          setHubsGlobal(data.data.global ?? null);
          const sorted = (data.data.hubs ?? []).slice().sort(
            (a: HubData, b: HubData) => b.collectiveMinutes - a.collectiveMinutes,
          );
          if (sorted.length > 0) setActiveStream((sorted as HubData[])[0].stream);
        }
      } catch {
        setHubs(STREAM_KEYS.map((stream) => ({
          stream,
          collectiveMinutes: 0,
          activeUsers: 0,
          goalMinutes: 8000,
          top: [],
        })));
      } finally {
        setHubsLoading(false);
      }
    };
    load();
  }, [isOpen, activeTab]);

  if (!isOpen) return null;

  const displayedRankings = storeRankings;

  const currentUserPosition: LeaderboardUser | null = storeUserRank || (user ? {
    rank: 0,
    userId: (user as any)._id || (user as any).userId || 'current_user',
    name: user.name || 'User',
    avatar: user.picture || 'https://github.com/shadcn.png',
    focusedTime: '0h 0m',
    gifts: 0,
    trend: 'neutral',
  } : null);

  const formatDateDisplay = () => {
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const m = months[selectedDate.getMonth()];
    const d = selectedDate.getDate();
    const y = selectedDate.getFullYear();

    if (timeframe === 'daily') {
      return `${d} ${m} ${y}`;
    }
    if (timeframe === 'weekly') {
      const end = new Date(selectedDate);
      end.setDate(selectedDate.getDate() + 6);
      return `${d} ${m} - ${end.getDate()} ${months[end.getMonth()]} ${y}`;
    }
    return `${m} ${y}`;
  };

  return (
    <>
      <AnimatePresence>
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {/* Backdrop (clean transparent, no dark shade or dimming) */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-transparent"
          />

          {/* Main Modal Window (max-w-3xl width as requested) */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 15 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 15 }}
            transition={{ duration: 0.2 }}
            className="relative w-full max-w-3xl bg-[#0B0E14] border border-[#1E2430] rounded-2xl p-3.5 sm:p-6 shadow-2xl text-white font-sans select-none overflow-hidden space-y-3 sm:space-y-4 z-10"
            style={{ maxWidth: '48rem' }}
          >
            {/* Top-level Tab Switcher: Live Rankings vs Campus Hubs */}
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1 bg-white/5 border border-white/10 p-1 rounded-full text-xs font-semibold">
                <button
                  type="button"
                  onClick={() => setActiveTab('rankings')}
                  className={`flex items-center gap-1.5 px-3 sm:px-4 py-1 sm:py-1.5 rounded-full transition-all cursor-pointer ${
                    activeTab === 'rankings'
                      ? 'bg-white text-black font-extrabold shadow-md'
                      : 'text-white/60 hover:text-white'
                  }`}
                >
                  <Trophy className="w-3.5 h-3.5" />
                  <span>Live Rankings</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('hubs')}
                  className={`flex items-center gap-1.5 px-3 sm:px-4 py-1 sm:py-1.5 rounded-full transition-all cursor-pointer ${
                    activeTab === 'hubs'
                      ? 'bg-white text-black font-extrabold shadow-md'
                      : 'text-white/60 hover:text-white'
                  }`}
                >
                  <Building2 className="w-3.5 h-3.5" />
                  <span>Campus Hubs</span>
                </button>
              </div>

              <button
                type="button"
                onClick={onClose}
                className="text-white/50 hover:text-white transition-colors p-1.5 rounded-lg hover:bg-white/10 cursor-pointer"
                title="Close"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {activeTab === 'rankings' ? (
              <>
            {/* Header Navigation Controls */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2 sm:gap-3">
              {/* Top Row on Mobile: Scope Switcher + Info button */}
              <div className="flex items-center justify-between gap-2">
                {/* Left Scope Switcher (Global vs Friends) */}
                <div className="flex items-center gap-1 bg-white/5 border border-white/10 p-1 rounded-full text-xs font-semibold">
                  <button
                    type="button"
                    onClick={() => setScope('global')}
                    className={`flex items-center gap-1.5 px-3 sm:px-4 py-1 sm:py-1.5 rounded-full transition-all cursor-pointer ${
                      scope === 'global'
                        ? 'bg-white text-black font-extrabold shadow-md'
                        : 'text-white/60 hover:text-white'
                    }`}
                  >
                    <Globe className="w-3.5 h-3.5" />
                    <span>Global</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setScope('friends')}
                    className={`flex items-center gap-1.5 px-3 sm:px-4 py-1 sm:py-1.5 rounded-full transition-all cursor-pointer ${
                      scope === 'friends'
                        ? 'bg-white text-black font-extrabold shadow-md'
                        : 'text-white/60 hover:text-white'
                    }`}
                  >
                    <Users className="w-3.5 h-3.5" />
                    <span>Friends</span>
                  </button>
                </div>

                {/* Mobile action icon */}
                <div className="flex items-center gap-1 sm:hidden">
                  <button
                    type="button"
                    onClick={() => setIsRulesModalOpen(true)}
                    className="text-white/50 hover:text-white transition-colors p-1.5 rounded-lg hover:bg-white/10 cursor-pointer"
                    title="Leaderboard Rules"
                  >
                    <Info className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Right Controls: Timeframe Pills, Info (Desktop) */}
              <div className="flex items-center justify-between sm:justify-end gap-2">
                <div className="flex items-center gap-1 bg-white/5 border border-white/10 p-1 rounded-xl text-[10px] sm:text-[11px] font-bold w-full sm:w-auto justify-center">
                  {(['daily', 'weekly', 'monthly'] as const).map((tf) => (
                    <button
                      key={tf}
                      type="button"
                      onClick={() => setTimeframe(tf)}
                      className={`flex-1 sm:flex-none px-2.5 sm:px-3 py-1 rounded-lg uppercase tracking-wider transition-all cursor-pointer ${
                        timeframe === tf
                          ? 'bg-white text-black font-extrabold shadow-sm'
                          : 'text-white/50 hover:text-white'
                      }`}
                    >
                      {tf}
                    </button>
                  ))}
                </div>

                {/* Desktop action icon */}
                <div className="hidden sm:flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setIsRulesModalOpen(true)}
                    className="text-white/50 hover:text-white transition-colors p-1.5 rounded-lg hover:bg-white/10 cursor-pointer"
                    title="Leaderboard Rules"
                  >
                    <Info className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>

            {/* Date Selector Row */}
            <div className="flex items-center justify-center gap-3 py-1">
              <button
                type="button"
                onClick={() => navigateDate('prev')}
                className="p-1 rounded-lg text-white/50 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
                title="Previous Period"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <span className="text-xs font-bold text-white bg-white/5 border border-white/10 px-6 py-1.5 rounded-full shadow-inner tracking-wide">
                {formatDateDisplay()}
              </span>
              <button
                type="button"
                onClick={() => navigateDate('next')}
                className="p-1 rounded-lg text-white/50 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
                title="Next Period"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            {/* Leaderboard Table Container (Stable Height & Smooth Transitions) */}
            <div className="relative min-h-[320px] max-h-[380px] overflow-y-auto pr-1 space-y-1.5 scrollbar-none [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
              {/* Subtle Top Loading Line for Background Refetches (No Content Jumping) */}
              {isLoading && (
                <div className="absolute top-0 left-0 right-0 z-20 h-0.5 bg-white/20 animate-pulse" />
              )}

              {/* Table Header */}
              <div className="grid grid-cols-12 text-[11px] font-bold text-white/40 px-4 py-1 border-b border-white/5 select-none sticky top-0 bg-[#0b0c0e] z-10">
                <span className="col-span-1">#</span>
                <span className="col-span-8">User</span>
                <span className="col-span-3 flex items-center justify-end pr-2">
                  <Clock className="w-3.5 h-3.5" />
                </span>
              </div>

              {/* Animated Content Wrapper */}
              <AnimatePresence mode="wait">
                <motion.div
                  key={`${scope}-${timeframe}-${selectedDate.toISOString()}`}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.15, ease: 'easeOut' }}
                  className="space-y-1"
                >
                  {displayedRankings.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-16 text-white/40 space-y-2">
                      <Users className="w-8 h-8 text-white/20" />
                      <span className="text-xs font-semibold">No rankings available in this view yet</span>
                    </div>
                  ) : (
                    displayedRankings.map((user) => (
                      <div
                        key={user.userId + user.rank}
                        className="grid grid-cols-12 items-center px-4 py-3 rounded-2xl hover:bg-white/5 transition-all border-b border-white/5 text-xs text-white group"
                      >
                        {/* Rank & Trend */}
                        <div className="col-span-1 flex items-center gap-1.5 font-extrabold">
                          <TrendBadge trend={user.trend} />
                          <span className={user.rank === 1 ? 'text-amber-400 font-black' : 'text-white'}>
                            {user.rank}
                          </span>
                        </div>

                        {/* User Info (Clicking opens User Profile Modal!) */}
                        <div
                          onClick={() => setSelectedProfileUser(user)}
                          className="col-span-8 flex items-center gap-3 overflow-hidden cursor-pointer group/user"
                        >
                          <img
                            src={user.avatar || user.picture || 'https://github.com/shadcn.png'}
                            alt={user.name}
                            className="w-9 h-9 rounded-full object-cover shrink-0 transition-all"
                          />
                          <div className="space-y-0.5 overflow-hidden">
                            <div className="flex items-center gap-1.5 font-bold truncate">
                              {user.flag && <span className="text-sm shrink-0">{user.flag}</span>}
                              <span className="truncate text-white group-hover/user:text-emerald-400 transition-colors">
                                {user.name}
                              </span>
                            </div>
                            {user.bio && (
                              <p className="text-[11px] text-white/50 truncate font-normal">
                                {user.bio}
                              </p>
                            )}
                          </div>
                        </div>

                        {/* Focused Time & Gift Icon Button */}
                        <div className="col-span-3 flex items-center justify-end gap-3 font-semibold">
                          <span className="text-white/90 font-bold">{user.focusedTime}</span>
                          <button
                            type="button"
                            onClick={() => setGiftTargetUser(user)}
                            className="text-white/40 hover:text-amber-400 transition-colors p-1.5 flex items-center gap-1 cursor-pointer rounded-lg hover:bg-white/10"
                            title={`Send gift to ${user.name}`}
                          >
                            <Gift className="w-4 h-4 text-amber-400" />
                            {user.gifts && user.gifts > 0 ? (
                              <span className="text-xs font-bold text-white/80">{user.gifts}</span>
                            ) : null}
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Sticky Current User Row Footer Bar */}
            {currentUserPosition && (
              <div
                onClick={() => setSelectedProfileUser(currentUserPosition)}
                className="mt-2 bg-[#1a1d24] border border-white/10 hover:border-white/20 rounded-2xl p-3 flex items-center justify-between text-xs font-bold text-white shadow-xl cursor-pointer group/me transition-all"
              >
                <div className="flex items-center gap-3">
                  <span className="text-white/60 pl-2 font-black">{currentUserPosition.rank || '-'}</span>
                  <img
                    src={currentUserPosition.avatar || currentUserPosition.picture || 'https://github.com/shadcn.png'}
                    alt={currentUserPosition.name}
                    className="w-8 h-8 rounded-full object-cover"
                  />
                  <span className="text-white font-bold group-hover/me:text-emerald-400 transition-colors">
                    {currentUserPosition.name}
                  </span>
                </div>
                <div className="flex items-center gap-4 pr-2 font-bold">
                  <span>{currentUserPosition.focusedTime}</span>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setGiftTargetUser(currentUserPosition);
                    }}
                    className="flex items-center gap-1 hover:text-amber-400 transition-colors cursor-pointer"
                  >
                    <Gift className="w-4 h-4 text-amber-400" />
                    {currentUserPosition.gifts ? <span>{currentUserPosition.gifts}</span> : null}
                  </button>
                </div>
              </div>
            )}
              </>
            ) : (
              <div className="flex flex-col min-h-[380px] max-h-[440px] overflow-y-auto pr-1 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
                {/* Global summary */}
                {hubsGlobal && (
                  <div className="pb-3 border-b border-white/10 shrink-0">
                    <div className="flex items-center gap-6">
                      <div>
                        <p className="text-white/35 text-[10px] uppercase tracking-widest font-medium mb-0.5">
                          Global Today
                        </p>
                        <p className="text-white text-base font-bold tabular-nums">
                          {fmtMinutes(hubsGlobal.collectiveMinutes)}
                        </p>
                      </div>
                      <div>
                        <p className="text-white/35 text-[10px] uppercase tracking-widest font-medium mb-0.5">
                          Students Active
                        </p>
                        <p className="text-white text-base font-bold tabular-nums">
                          {hubsGlobal.activeUsers}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => { onClose(); navigate('/hubs'); }}
                        className="ml-auto flex items-center gap-1 text-[11px] text-white/40 hover:text-white/70 transition-colors cursor-pointer"
                      >
                        Full View <ArrowRight className="w-3 h-3" />
                      </button>
                    </div>
                    <MiniProgressBar value={hubsGlobal.collectiveMinutes} max={hubsGlobal.goalMinutes} />
                  </div>
                )}

                {/* Stream selector pills */}
                <div className="flex items-center gap-1.5 py-3 overflow-x-auto border-b border-white/10 shrink-0 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
                  {STREAM_KEYS.map((stream) => {
                    const cfg = STREAM_CONFIG[stream];
                    const Icon = cfg.icon;
                    const hub = hubs.find((h) => h.stream === stream);
                    return (
                      <button
                        key={stream}
                        type="button"
                        onClick={() => setActiveStream(stream)}
                        className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border transition-all duration-150 shrink-0 cursor-pointer ${
                          activeStream === stream
                            ? 'bg-white text-black border-transparent'
                            : 'bg-white/5 text-white/50 border-white/10 hover:text-white/70'
                        }`}
                      >
                        <Icon className="w-3 h-3" />
                        {cfg.label}
                        {hub && hub.activeUsers > 0 && (
                          <span className="text-[9px] opacity-60 tabular-nums">{hub.activeUsers}</span>
                        )}
                      </button>
                    );
                  })}
                </div>

                {/* Hub detail */}
                <div className="flex-1 py-4 space-y-4">
                  {hubsLoading ? (
                    <div className="space-y-3">
                      {[...Array(3)].map((_, i) => (
                        <div key={i} className="h-12 bg-white/5 rounded-xl animate-pulse" />
                      ))}
                    </div>
                  ) : (() => {
                    const activeHub = hubs.find((h) => h.stream === activeStream);
                    if (!activeHub) {
                      return <p className="text-white/30 text-sm text-center py-8">No data available</p>;
                    }
                    return (
                      <>
                        {/* Collective goal */}
                        <div className="bg-white/[0.03] border border-white/10 rounded-xl p-4">
                          <div className="flex items-center justify-between mb-1">
                            <span className="text-white/40 text-[11px] flex items-center gap-1">
                              <Target className="w-3 h-3" /> Community Goal Today
                            </span>
                            <span className="text-white/40 text-[11px] tabular-nums">
                              {Math.min(100, Math.round((activeHub.collectiveMinutes / Math.max(1, activeHub.goalMinutes)) * 100))}%
                            </span>
                          </div>
                          <MiniProgressBar value={activeHub.collectiveMinutes} max={activeHub.goalMinutes} />
                          <div className="flex justify-between mt-1.5">
                            <span className="text-white/30 text-[10px] tabular-nums">
                              {fmtMinutes(activeHub.collectiveMinutes)} focused
                            </span>
                            <span className="text-white/20 text-[10px] tabular-nums">
                              goal: {fmtMinutes(activeHub.goalMinutes)}
                            </span>
                          </div>
                        </div>

                        {/* Active users stat */}
                        <div className="flex items-center gap-1.5">
                          <Users className="w-3 h-3 text-white/30" />
                          <span className="text-white/40 text-xs">
                            {activeHub.activeUsers} student{activeHub.activeUsers !== 1 ? 's' : ''} focused today
                          </span>
                        </div>

                        {/* Top students */}
                        <div>
                          <p className="text-white/30 text-[10px] uppercase tracking-widest font-medium mb-2">
                            Top Students
                          </p>
                          {activeHub.top.length > 0 ? (
                            <div className="space-y-2.5">
                              {activeHub.top.map((u) => (
                                <div key={u.userId ?? u.name} className="flex items-center gap-2.5">
                                  <span className="text-white/25 text-[11px] w-4 text-right tabular-nums shrink-0">
                                    {u.rank}
                                  </span>
                                  <img
                                    src={u.picture || 'https://github.com/shadcn.png'}
                                    alt={u.name}
                                    className="w-6 h-6 rounded-full object-cover border border-white/10 shrink-0"
                                    onError={(e) => { (e.target as HTMLImageElement).src = 'https://github.com/shadcn.png'; }}
                                  />
                                  <span className="text-white/70 text-xs font-medium flex-1 truncate">
                                    {u.name}
                                  </span>
                                  <span className="text-white/30 text-[11px] tabular-nums flex items-center gap-1 shrink-0">
                                    <Clock className="w-3 h-3" /> {fmtMinutes(u.focusMinutes)}
                                  </span>
                                </div>
                              ))}
                            </div>
                          ) : (
                            <p className="text-white/20 text-xs py-3 text-center">
                              No sessions today yet — be first in your stream!
                            </p>
                          )}
                        </div>
                      </>
                    );
                  })()}
                </div>
              </div>
            )}
          </motion.div>

          {/* Leaderboard Rules Modal Popup */}
          <AnimatePresence>
            {isRulesModalOpen && (
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ duration: 0.15 }}
                className="fixed inset-0 z-50 flex items-center justify-center p-4"
              >
                <div
                  className="fixed inset-0 bg-black/70"
                  onClick={() => setIsRulesModalOpen(false)}
                />
                <div className="relative w-full max-w-sm bg-[#16181d] border border-white/10 rounded-2xl p-5 shadow-2xl text-white font-sans space-y-4 z-10">
                  <div className="flex items-center justify-between pb-2 border-b border-white/10">
                    <h3 className="font-bold text-base text-white">Leaderboard Rules</h3>
                    <button
                      type="button"
                      onClick={() => setIsRulesModalOpen(false)}
                      className="text-white/50 hover:text-white p-1 rounded-lg transition-colors cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  <ul className="space-y-2 text-xs text-white/80 list-disc list-inside leading-relaxed font-medium">
                    <li>Max 1 hour per Pomodoro session.</li>
                    <li>Only one Pomodoro session will be counted at a time.</li>
                    <li>Stopwatch mode is capped at 25 minutes per session.</li>
                    <li>All session times are calculated using UTC time, regardless of your local timezone.</li>
                  </ul>

                  <div className="pt-2">
                    <button
                      type="button"
                      onClick={() => setIsRulesModalOpen(false)}
                      className="w-full py-2 bg-white/10 hover:bg-white/20 text-white font-semibold rounded-xl text-xs transition-colors border border-white/10 flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <span>Understand</span>
                      <Check className="w-3.5 h-3.5 text-emerald-400" />
                    </button>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </AnimatePresence>

      {/* User Profile Modal Overlay */}
      <UserProfileModal
        isOpen={!!selectedProfileUser}
        user={selectedProfileUser}
        onClose={() => setSelectedProfileUser(null)}
        onOpenSendGift={(targetU) => setGiftTargetUser(targetU)}
      />

      {/* Send Gift Modal Overlay */}
      <SendGiftModal
        isOpen={!!giftTargetUser}
        targetUser={giftTargetUser}
        onClose={() => setGiftTargetUser(null)}
      />
    </>
  );
};
