import { useEffect, useRef } from 'react';
import {
  Trophy,
  Flame,
  Crown,
  Award,
  Globe,
  Laptop,
  Stethoscope,
  TrendingUp,
  Star,
  Clock,
  Lock,
  ArrowUpRight,
  ArrowDownRight,
  Minus,
  Target,
} from 'lucide-react';
import { useLeaderboardStore } from '@/store/useLeaderboardStore';
import { useAuth } from '@/context/AuthContext';
import { LevelBadge } from '@/components/gamification/LevelBadge';
import { ProfileFrame } from '@/components/gamification/ProfileFrame';
import {
  getLevelFromXP,
  getLevelDef,
  getRankColor,
  calculateDynamicSaturation,
  getRankTier,
} from '@/utils/levelUtils';

const STREAMS = [
  { id: 'global', label: 'Global', icon: Globe },
  { id: 'engineering', label: 'Engineering', icon: Laptop },
  { id: 'medical', label: 'Medical', icon: Stethoscope },
  { id: 'commerce', label: 'Commerce', icon: TrendingUp },
  { id: 'competitive', label: 'Competitive', icon: Trophy },
];

const STREAM_PILL_STYLES: Record<string, { bg: string; text: string; border: string; icon: any }> = {
  Engineering: { bg: 'bg-blue-500/20', text: 'text-blue-300', border: 'border-blue-500/30', icon: Laptop },
  Medical: { bg: 'bg-emerald-500/20', text: 'text-emerald-300', border: 'border-emerald-500/30', icon: Stethoscope },
  Commerce: { bg: 'bg-purple-500/20', text: 'text-purple-300', border: 'border-purple-500/30', icon: TrendingUp },
  Competitive: { bg: 'bg-rose-500/20', text: 'text-rose-300', border: 'border-rose-500/30', icon: Trophy },
  Global: { bg: 'bg-indigo-500/20', text: 'text-indigo-300', border: 'border-indigo-500/30', icon: Globe },
};

export function LeaderboardPage() {
  const { user } = useAuth();
  const {
    period,
    stream,
    rankings,
    totalParticipants,
    userRank,
    isLoading,
    setPeriod,
    setStream,
    fetchLeaderboard,
  } = useLeaderboardStore();

  const userRankRef = useRef<HTMLTableRowElement>(null);

  useEffect(() => {
    fetchLeaderboard();
  }, [fetchLeaderboard]);

  const scrollToMyRank = () => {
    userRankRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const currentUserId = user?._id;

  const displayRows = rankings.map((r) => {
    const isYou = Boolean(currentUserId && r.userId === currentUserId.toString());
    return {
      rank: r.rank,
      userId: r.userId,
      name: r.name,
      isYou,
      isHost: Boolean(r.isHost),
      stream: r.stream || 'Engineering',
      xp: r.xp || 0,
      focusTime: r.focusedTime || '0m',
      sessions: r.sessions || 0,
      trend: r.trend === 'up' ? 1 : r.trend === 'down' ? 1 : 0,
      trendDir: r.trend || 'neutral',
      picture: r.picture || r.avatar || 'https://github.com/shadcn.png',
    };
  });

  // Calculate dynamic top stream and logged hours from real rankings
  const topStreamName = (() => {
    if (rankings.length === 0) return stream !== 'global' ? stream.charAt(0).toUpperCase() + stream.slice(1) : 'Engineering';
    const counts: Record<string, number> = {};
    rankings.forEach((r) => {
      const s = r.stream || 'Engineering';
      counts[s] = (counts[s] || 0) + 1;
    });
    return Object.entries(counts).sort((a, b) => b[1] - a[1])[0]?.[0] || 'Engineering';
  })();

  const totalLoggedHours = rankings.length > 0
    ? Math.round(rankings.reduce((acc, r) => acc + (r.rawMinutes || 0), 0) / 60)
    : 0;

  return (
    <div className="max-w-7xl w-full min-w-0 mx-auto space-y-6 pt-4 sm:pt-6 p-4 md:p-6 pb-24 font-sans text-white overflow-x-hidden">
      {/* Hero Banner Header Card */}
      <div className="relative overflow-hidden rounded-2xl bg-[#1e1e1f] border border-[#343435] p-6 sm:p-8 shadow-2xl">
        <div className="flex flex-col lg:flex-row items-center justify-between gap-6 relative z-10">
          {/* Left Text Header */}
          <div className="space-y-3 max-w-xl text-center lg:text-left">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 text-white text-xs font-semibold border border-white/10 shadow-md">
              <Trophy className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
              <span>Live Study Rankings & Stream Leaderboards</span>
            </div>

            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-white">
              Stream Leaderboards
            </h1>
            <p className="text-xs sm:text-sm text-neutral-300 font-medium leading-relaxed">
              Track global study momentum and compete with peers across Engineering, Medical, Commerce, and Competitive cohorts.
            </p>
          </div>

          {/* Right Live Stream Stats Grid */}
          <div className="grid grid-cols-2 gap-3 sm:gap-4 w-full sm:w-auto shrink-0">
            <div className="bg-[#282829] border border-[#343435] rounded-2xl p-4 flex flex-col items-center justify-center min-w-[120px] shadow-lg">
              <div className="flex items-center gap-1.5 text-amber-400 mb-1">
                <Flame className="w-4 h-4 fill-amber-400" />
                <span className="text-xs font-bold uppercase tracking-wider">Top Stream</span>
              </div>
              <p className="text-base sm:text-lg font-extrabold text-white">{topStreamName}</p>
              <p className="text-[11px] text-white/50 font-medium">{totalLoggedHours}h logged</p>
            </div>

            <div className="bg-[#282829] border border-[#343435] rounded-2xl p-4 flex flex-col items-center justify-center min-w-[120px] shadow-lg">
              <div className="flex items-center gap-1.5 text-blue-400 mb-1">
                <Globe className="w-4 h-4" />
                <span className="text-xs font-bold uppercase tracking-wider">Active Cohort</span>
              </div>
              <p className="text-base sm:text-lg font-extrabold text-white">
                {(totalParticipants || rankings.length).toLocaleString()}
              </p>
              <p className="text-[11px] text-white/50 font-medium">
                {(totalParticipants || rankings.length) === 1 ? 'Student' : 'Students'}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Filter Controls Row */}
      <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4 w-full min-w-0">
        {/* Left Timeframe Selector */}
        <div className="inline-flex p-1 bg-[#1e1e1f] border border-[#343435] rounded-2xl shadow-2xl gap-1 overflow-x-auto max-w-full scrollbar-none shrink-0">
          {[
            { id: 'weekly', label: 'Weekly XP' },
            { id: 'monthly', label: 'Monthly XP' },
            { id: 'alltime', label: 'All-Time Legends' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setPeriod(tab.id as any)}
              className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer shrink-0 ${
                period === tab.id
                  ? 'bg-white text-black font-bold shadow-md'
                  : 'text-white/60 hover:text-white hover:bg-[#282829]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Right Stream Filter Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 md:pb-0 scrollbar-none max-w-full min-w-0">
          {STREAMS.map((s) => {
            const Icon = s.icon;
            const isSelected = stream === s.id;
            return (
              <button
                key={s.id}
                onClick={() => setStream(s.id)}
                className={`px-3.5 py-2 rounded-xl text-xs font-medium transition-all border shrink-0 flex items-center gap-1.5 cursor-pointer ${
                  isSelected
                    ? 'bg-white text-black border-white font-bold shadow-md'
                    : 'bg-[#282829] border-[#343435] text-white/60 hover:bg-[#39393a] hover:text-white'
                }`}
              >
                <Icon className={`w-3.5 h-3.5 ${isSelected ? 'text-black' : 'text-white/60'}`} />
                <span>{s.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Leaderboard Table Card */}
      <div className="bg-[#1e1e1f] border border-[#343435] rounded-2xl shadow-2xl overflow-hidden">
        {/* Table Header Row */}
        <div className="p-4 sm:p-5 border-b border-white/10 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Award className="w-4 h-4 text-white/80" />
            <h2 className="text-base font-bold text-white">Leaderboard Rankings</h2>
          </div>

          <div className="flex items-center gap-3">
            <span className="text-xs text-white/40 font-normal hidden sm:inline">
              Showing top 50 competitors
            </span>
            <button
              onClick={scrollToMyRank}
              className="border border-white/10 text-white bg-white/5 hover:bg-white/10 px-3.5 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1 transition-colors cursor-pointer"
            >
              <Target className="w-3.5 h-3.5" />
              <span>My Rank</span>
            </button>
          </div>
        </div>

        {/* Table Grid Content */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-white/10 text-white/40 font-bold uppercase tracking-wider text-[10px] bg-white/[0.02]">
                <th className="py-3 px-2 sm:px-5 w-12 sm:w-16">Rank</th>
                <th className="py-3 px-2 sm:px-5">Student</th>
                <th className="hidden md:table-cell py-3 px-2 sm:px-5">Stream</th>
                <th className="py-3 px-2 sm:px-5">XP Earned</th>
                <th className="py-3 px-2 sm:px-5">Focus Time</th>
                <th className="hidden sm:table-cell py-3 px-2 sm:px-5">Sessions</th>
                <th className="py-3 px-2 sm:px-5 text-center">Trend</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10 text-white">
              {isLoading ? (
                <tr>
                  <td colSpan={7} className="py-16 px-4 text-center">
                    <div className="flex flex-col items-center justify-center space-y-3">
                      <div className="w-6 h-6 border-2 border-amber-400 border-t-transparent rounded-full animate-spin" />
                      <p className="text-xs text-white/50 font-medium">Loading live rankings...</p>
                    </div>
                  </td>
                </tr>
              ) : displayRows.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-16 px-4 text-center">
                    <div className="flex flex-col items-center justify-center max-w-sm mx-auto space-y-3">
                      <div className="w-12 h-12 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center text-amber-400">
                        <Trophy className="w-6 h-6 opacity-60" />
                      </div>
                      <p className="text-sm font-bold text-white">No Study Sessions Logged Yet</p>
                      <p className="text-xs text-white/50 leading-relaxed">
                        Be the first learner to complete a focus session and claim the #1 spot on the StudyAlone leaderboard!
                      </p>
                    </div>
                  </td>
                </tr>
              ) : (
                displayRows.map((row, idx) => {
                  const streamStyle = STREAM_PILL_STYLES[row.stream] || STREAM_PILL_STYLES['Engineering'];
                  const StreamIcon = streamStyle.icon;

                  return (
                    <tr
                      key={`${row.userId || row.name || 'student'}-${row.rank}-${idx}`}
                      ref={row.isYou ? userRankRef : undefined}
                      className={`hover:bg-white/5 transition-colors ${
                        row.isYou ? 'bg-white/[0.04] font-semibold' : ''
                      }`}
                    >
                      {/* Rank */}
                      <td className="py-3 px-2 sm:px-5">
                        {row.rank === 1 ? (
                          <span className="w-6 h-6 sm:w-7 sm:h-7 rounded-full bg-amber-400/20 text-amber-300 font-bold flex items-center justify-center text-xs border border-amber-400/30">
                            🥇
                          </span>
                        ) : row.rank === 2 ? (
                          <span className="w-6 h-6 sm:w-7 sm:h-7 rounded-full bg-white/10 text-white font-bold flex items-center justify-center text-xs border border-white/20">
                            🥈
                          </span>
                        ) : row.rank === 3 ? (
                          <span className="w-6 h-6 sm:w-7 sm:h-7 rounded-full bg-amber-700/20 text-amber-400 font-bold flex items-center justify-center text-xs border border-amber-700/30">
                            🥉
                          </span>
                        ) : (
                          <span className="font-bold text-white/70 text-xs sm:pl-2">
                            {row.rank}
                          </span>
                        )}
                      </td>

                      {/* Student Avatar + Name + Badges */}
                      <td className="py-3 px-2 sm:px-5">
                        {(() => {
                          const userLevel = (row as any).level || getLevelFromXP(row.xp || 0).level;
                          const levelDef = getLevelDef(userLevel);
                          const rowRankColor = getRankColor(userLevel, row.xp);
                          const rowSat = calculateDynamicSaturation(userLevel, row.xp);
                          const tierInfo = getRankTier(userLevel);
                          const frameId =
                            row.rank === 1
                              ? 'vanguard_crown'
                              : row.rank === 2
                              ? 'elite_aura'
                              : row.rank === 3
                              ? 'streak_halo'
                              : userLevel >= 5
                              ? 'starter'
                              : 'default';

                          return (
                            <div className="flex items-center gap-2 sm:gap-3">
                              <ProfileFrame frameId={frameId} className="w-7 h-7 sm:w-8 sm:h-8 shrink-0">
                                <img
                                  src={row.picture}
                                  alt={row.name}
                                  className="w-full h-full object-cover"
                                />
                              </ProfileFrame>
                              <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap">
                                <span
                                  className="font-bold text-xs transition-colors"
                                  style={{ color: rowRankColor }}
                                  title={`Level ${levelDef.level} ${levelDef.title} (${tierInfo.name} · ${rowSat}% saturation)`}
                                >
                                  {row.name}
                                </span>

                                <LevelBadge level={userLevel} size="xs" />

                                {row.isYou && (
                                  <span className="bg-white/10 text-white text-[9px] sm:text-[10px] font-bold px-1.5 sm:px-2 py-0.5 rounded-full border border-white/10">
                                    You
                                  </span>
                                )}

                                {row.isHost && (
                                  <span className="bg-amber-400/20 text-amber-300 border border-amber-400/30 text-[9px] sm:text-[10px] font-bold px-1.5 sm:px-2 py-0.5 rounded-full flex items-center gap-1">
                                    <Crown className="w-2.5 h-2.5 sm:w-3 sm:h-3 text-amber-300 fill-amber-300" />
                                    Host
                                  </span>
                                )}
                              </div>
                            </div>
                          );
                        })()}
                      </td>

                      {/* Stream Pill */}
                      <td className="hidden md:table-cell py-3 px-2 sm:px-5">
                        <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border ${streamStyle.bg} ${streamStyle.text} ${streamStyle.border}`}>
                          <StreamIcon className="w-3 h-3" />
                          <span>{row.stream}</span>
                        </span>
                      </td>

                      {/* XP Earned */}
                      <td className="py-3 px-2 sm:px-5 font-mono font-bold text-white text-xs whitespace-nowrap">
                        {(row.xp || 0).toLocaleString()} XP
                      </td>

                      {/* Focus Time */}
                      <td className="py-3 px-2 sm:px-5 text-xs text-white/70 font-medium whitespace-nowrap">
                        {row.focusTime}
                      </td>

                      {/* Sessions */}
                      <td className="hidden sm:table-cell py-3 px-2 sm:px-5 text-xs text-white/70 font-medium pl-6">
                        {row.sessions}
                      </td>

                      {/* Trend */}
                      <td className="py-3 px-2 sm:px-5 text-center">
                        {row.trendDir === 'up' ? (
                          <span className="inline-flex items-center gap-0.5 text-emerald-400 font-bold text-xs">
                            <ArrowUpRight className="w-3.5 h-3.5" />
                            {row.trend}
                          </span>
                        ) : row.trendDir === 'down' ? (
                          <span className="inline-flex items-center gap-0.5 text-rose-400 font-bold text-xs">
                            <ArrowDownRight className="w-3.5 h-3.5" />
                            {row.trend}
                          </span>
                        ) : (
                          <span className="text-white/40 font-bold text-xs">
                            <Minus className="w-3.5 h-3.5 mx-auto" />
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Bottom 4 Dashboard User Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1: Your Rank */}
        <div className="bg-[#1e1e1f] border border-[#343435] rounded-2xl p-5 shadow-2xl flex items-center gap-4">
          <div className="w-11 h-11 rounded-2xl bg-amber-400/20 text-amber-300 flex items-center justify-center shrink-0 border border-amber-400/30">
            <Star className="w-5 h-5 fill-amber-400 text-amber-400" />
          </div>
          <div>
            <p className="text-[11px] text-white/40 font-semibold uppercase tracking-wider">Your Rank</p>
            <p className="text-2xl font-extrabold text-white font-mono">
              {userRank ? `#${userRank.rank}` : '-'}
            </p>
            <p className="text-xs text-white/50 font-normal">
              {userRank
                ? `Ranked among ${totalParticipants || rankings.length} peers`
                : 'Start a session to rank'}
            </p>
          </div>
        </div>

        {/* Card 2: XP This Period */}
        <div className="bg-[#1e1e1f] border border-[#343435] rounded-2xl p-5 shadow-2xl flex items-center gap-4">
          <div className="w-11 h-11 rounded-2xl bg-white/10 text-white flex items-center justify-center shrink-0 border border-white/10">
            <Lock className="w-5 h-5 text-white" />
          </div>
          <div>
            <p className="text-[11px] text-white/40 font-semibold uppercase tracking-wider">
              {period === 'weekly' ? 'XP This Week' : period === 'monthly' ? 'XP This Month' : 'Total XP'}
            </p>
            <p className="text-2xl font-extrabold text-white font-mono">
              {userRank
                ? (userRank.xp || 0).toLocaleString()
                : (user?.xp?.total || 0).toLocaleString()}
            </p>
            <p className="text-xs text-emerald-400 font-semibold">
              Level {user?.xp?.level || 1} Scholar
            </p>
          </div>
        </div>

        {/* Card 3: Focus Time */}
        <div className="bg-[#1e1e1f] border border-[#343435] rounded-2xl p-5 shadow-2xl flex items-center gap-4">
          <div className="w-11 h-11 rounded-2xl bg-blue-500/20 text-blue-300 flex items-center justify-center shrink-0 border border-blue-500/30">
            <Clock className="w-5 h-5 text-blue-400" />
          </div>
          <div>
            <p className="text-[11px] text-white/40 font-semibold uppercase tracking-wider">Focus Time</p>
            <p className="text-2xl font-extrabold text-white font-mono">
              {userRank?.focusedTime || '0m'}
            </p>
            <p className="text-xs text-emerald-400 font-semibold">
              {userRank?.sessions || 0} completed {(userRank?.sessions || 0) === 1 ? 'session' : 'sessions'}
            </p>
          </div>
        </div>

        {/* Card 4: Current Streak */}
        <div className="bg-[#1e1e1f] border border-[#343435] rounded-2xl p-5 shadow-2xl flex items-center gap-4">
          <div className="w-11 h-11 rounded-2xl bg-emerald-500/20 text-emerald-300 flex items-center justify-center shrink-0 border border-emerald-500/30">
            <Flame className="w-5 h-5 fill-emerald-400 text-emerald-400" />
          </div>
          <div>
            <p className="text-[11px] text-white/40 font-semibold uppercase tracking-wider">Current Streak</p>
            <p className="text-2xl font-extrabold text-white font-mono">
              {user?.currentStreak || user?.streak || 0} {(user?.currentStreak || user?.streak || 0) === 1 ? 'day' : 'days'}
            </p>
            <p className="text-xs text-emerald-400 font-semibold">
              Best: {Math.max(user?.currentStreak || 0, user?.longestStreak || 0)} days
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
