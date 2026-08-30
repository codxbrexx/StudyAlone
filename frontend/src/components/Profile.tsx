import { useEffect, useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useHistoryStore } from '@/store/useHistoryStore';
import { useBadgeStore } from '@/store/useBadgeStore';
import { motion } from 'framer-motion';
import {
  Flame,
  Clock,
  CheckCircle2,
  Calendar,
  TrendingUp,
  Edit3,
  Share2,
  Check,
  BarChart2,
  MapPin,
} from 'lucide-react';
import { FocusHeatmap } from './FocusHeatmap';
import { EditProfileModal } from './deepstudy/EditProfileModal';
import { getLevelInfo, getProgressPercent } from '@/utils/levelUtils';
import { computeStreak } from '@/utils/streakUtils';
import { toast } from 'sonner';

export function Profile() {
  const { user } = useAuth();
  const { sessions } = useHistoryStore();
  const { xpSummary, fetchXpSummary } = useBadgeStore();

  const [copiedLink, setCopiedLink] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);

  useEffect(() => {
    fetchXpSummary();
  }, [fetchXpSummary]);

  // Stats Calculations
  const pomodoroSessions = sessions.filter((s) => s.type === 'pomodoro');
  const totalSessions = pomodoroSessions.length;

  const totalSeconds = pomodoroSessions.reduce((acc, s) => acc + s.duration, 0);
  const totalMinutes = Math.floor(totalSeconds / 60);

  const formatHoursOrMinutes = (mins: number) => {
    if (mins < 60) return `${mins}m`;
    const h = Math.floor(mins / 60);
    const m = mins % 60;
    return m > 0 ? `${h}h ${m}m` : `${h}h`;
  };

  const totalHoursDisplay = formatHoursOrMinutes(totalMinutes);

  // Streak calculations
  const streakData = computeStreak(
    sessions,
    xpSummary?.currentStreak || 0,
    xpSummary?.longestStreak || 0
  );
  const currentStreak = streakData.current;
  const longestStreak = streakData.longest;

  // Unique days active calculation
  const uniqueDays = new Set(
    pomodoroSessions.map((s) => new Date(s.startTime).toLocaleDateString('en-CA'))
  );
  const activeDaysCount = Math.max(1, uniqueDays.size);

  // Daily average minutes
  const avgMinsPerDay = Math.round(totalMinutes / activeDaysCount);
  const dailyAverageDisplay = formatHoursOrMinutes(avgMinsPerDay);

  // This Week pomodoros
  const now = new Date();
  const weekStart = new Date(now);
  weekStart.setDate(now.getDate() - ((now.getDay() + 6) % 7));
  weekStart.setHours(0, 0, 0, 0);

  const thisWeekPomodoros = pomodoroSessions.filter(
    (s) => new Date(s.startTime).getTime() >= weekStart.getTime()
  ).length;

  const userPoints = xpSummary?.totalXP || user?.points || 10;
  const currentLevel = getLevelInfo(userPoints);
  const level = xpSummary?.level || currentLevel.level || 1;
  const currentXp = userPoints;
  const nextLevelXp = xpSummary?.nextLevelXPThreshold || (level * 100);
  const xpToNext = Math.max(0, nextLevelXp - currentXp);
  const progressPercent = xpSummary?.progressPercent ?? getProgressPercent(userPoints);

  const displayName = user?.name || 'Md Mozammil Ali';
  const displayAvatar = user?.picture || '';
  const initials = displayName
    .split(' ')
    .map((n) => n[0])
    .join('')
    .substring(0, 2)
    .toUpperCase();

  const handleCopyLink = () => {
    const link = `${window.location.origin}/profile/${user?._id || 'me'}`;
    navigator.clipboard.writeText(link);
    setCopiedLink(true);
    toast.success('Copied link to clipboard!');
    setTimeout(() => setCopiedLink(false), 2000);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="max-w-5xl mx-auto space-y-6 p-4 md:p-6 pb-24 font-sans text-white select-none"
    >
      <EditProfileModal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
      />

      {/* Outer Card Shell matching the modal design */}
      <div className="bg-[#0b0c0e] border border-white/10 rounded-3xl p-6 md:p-8 shadow-2xl space-y-7">
        {/* Top Bar: Profile Title & Action Pills */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
          <div className="flex items-center gap-3">
            <h1 className="text-lg md:text-xl font-bold tracking-tight text-white">
              {displayName}'s profile
            </h1>
            <button
              onClick={() => setIsEditModalOpen(true)}
              className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 text-xs font-semibold text-white/90 transition-all cursor-pointer shadow-sm hover:scale-105"
            >
              <Edit3 className="w-3.5 h-3.5" />
              <span>Edit</span>
            </button>
            <button
              onClick={handleCopyLink}
              className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 text-xs font-semibold text-white/90 transition-all cursor-pointer shadow-sm hover:scale-105"
            >
              {copiedLink ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Share2 className="w-3.5 h-3.5" />}
              <span>{copiedLink ? 'Copied!' : 'Copy link'}</span>
            </button>
          </div>
        </div>

        {/* User Identity & Level Section */}
        <div className="flex flex-col sm:flex-row items-center sm:items-start gap-5 pt-1">
          {/* Avatar Circle */}
          <div className="w-24 h-24 rounded-full bg-black ring-2 ring-white/20 flex items-center justify-center text-white font-extrabold text-2xl overflow-hidden shrink-0 shadow-2xl">
            {displayAvatar && !displayAvatar.includes('shadcn') ? (
              <img src={displayAvatar} alt={displayName} className="w-full h-full object-cover" />
            ) : (
              <span>{initials}</span>
            )}
          </div>

          {/* User Name & XP Bar */}
          <div className="flex-1 w-full space-y-2 text-center sm:text-left">
            <h2 className="text-2xl md:text-3xl font-extrabold text-white tracking-tight">
              {displayName}
            </h2>

            {/* Level & XP to Next */}
            <div className="space-y-1 max-w-xl">
              <div className="flex items-center justify-between text-xs font-semibold">
                <span className="text-white/90 font-bold">Lv. {level}</span>
                <span className="text-white/50">{xpToNext} XP to next</span>
              </div>

              {/* Progress Line */}
              <div className="w-full bg-white/10 h-1.5 rounded-full overflow-hidden">
                <div
                  className="bg-white/40 h-full rounded-full transition-all duration-500"
                  style={{ width: `${Math.max(5, progressPercent)}%` }}
                />
              </div>
              <div className="text-right text-[10px] font-bold text-white/40 font-mono">
                {currentXp} / {nextLevelXp} XP
              </div>
            </div>

            {/* Coins / Points Row */}
            <div className="pt-1 text-xs font-bold text-white/70 flex items-center justify-center sm:justify-start gap-1.5">
              <span>Your coins:</span>
              <span className="text-white font-extrabold text-sm">{userPoints}</span>
            </div>
          </div>
        </div>

        {/* --- STATS SECTION --- */}
        <div className="space-y-4 pt-2">
          <div className="flex items-center gap-2">
            <BarChart2 className="w-5 h-5 text-white/90" />
            <h2 className="text-xl font-extrabold text-white tracking-tight">Stats</h2>
          </div>

          {/* 6 Vibrant Gradient Stat Cards Grid */}
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {/* 1. Current Streak */}
            <div className="relative overflow-hidden bg-gradient-to-br from-[#FF5E36] to-[#FF2E00] p-4 sm:p-5 rounded-2xl text-white shadow-xl flex flex-col justify-between h-32 md:h-36 transition-transform hover:scale-[1.02]">
              <div className="flex items-start justify-between">
                <span className="text-xs font-bold tracking-wide text-white/90">Current Streak</span>
                <Flame className="w-6 h-6 text-white/40 fill-white/20" />
              </div>
              <div>
                <div className="text-3xl md:text-4xl font-black text-white leading-none font-sans">
                  {currentStreak}
                </div>
                <span className="text-[10px] md:text-[11px] font-extrabold text-white/80 uppercase tracking-wider block mt-1.5">
                  DAYS
                </span>
              </div>
            </div>

            {/* 2. Best Streak */}
            <div className="relative overflow-hidden bg-gradient-to-br from-[#FF5E36] to-[#FF2E00] p-4 sm:p-5 rounded-2xl text-white shadow-xl flex flex-col justify-between h-32 md:h-36 transition-transform hover:scale-[1.02]">
              <div className="flex items-start justify-between">
                <span className="text-xs font-bold tracking-wide text-white/90">Best Streak</span>
                <Flame className="w-6 h-6 text-white/40 fill-white/20" />
              </div>
              <div>
                <div className="text-3xl md:text-4xl font-black text-white leading-none font-sans">
                  {longestStreak}
                </div>
                <span className="text-[10px] md:text-[11px] font-extrabold text-white/80 uppercase tracking-wider block mt-1.5">
                  DAYS
                </span>
              </div>
            </div>

            {/* 3. Total Hours */}
            <div className="relative overflow-hidden bg-gradient-to-br from-[#00D26A] to-[#00A854] p-4 sm:p-5 rounded-2xl text-white shadow-xl flex flex-col justify-between h-32 md:h-36 transition-transform hover:scale-[1.02]">
              <div className="flex items-start justify-between">
                <span className="text-xs font-bold tracking-wide text-white/90">Total hours</span>
                <Clock className="w-6 h-6 text-white/40" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <div className="text-2xl md:text-3xl font-black text-white leading-none font-sans">
                    {totalHoursDisplay}
                  </div>
                  <span className="px-2 py-0.5 rounded-full bg-amber-400 text-black text-[10px] font-extrabold italic shadow-sm">
                    Plus
                  </span>
                </div>
              </div>
            </div>

            {/* 4. Pomodoros Completed */}
            <div className="relative overflow-hidden bg-gradient-to-br from-[#8A5CF6] to-[#6D28D9] p-4 sm:p-5 rounded-2xl text-white shadow-xl flex flex-col justify-between h-32 md:h-36 transition-transform hover:scale-[1.02]">
              <div className="flex items-start justify-between">
                <span className="text-xs font-bold tracking-wide text-white/90">
                  Pomodoros Completed
                </span>
                <CheckCircle2 className="w-6 h-6 text-white/40" />
              </div>
              <div>
                <div className="text-3xl md:text-4xl font-black text-white leading-none font-sans">
                  {totalSessions}
                </div>
              </div>
            </div>

            {/* 5. This Week */}
            <div className="relative overflow-hidden bg-gradient-to-br from-[#00B2FF] to-[#0072FF] p-4 sm:p-5 rounded-2xl text-white shadow-xl flex flex-col justify-between h-32 md:h-36 transition-transform hover:scale-[1.02]">
              <div className="flex items-start justify-between">
                <span className="text-xs font-bold tracking-wide text-white/90">This Week</span>
                <Calendar className="w-6 h-6 text-white/40" />
              </div>
              <div>
                <div className="text-3xl md:text-4xl font-black text-white leading-none font-sans">
                  {thisWeekPomodoros}
                </div>
                <span className="text-[10px] md:text-[11px] font-extrabold text-white/80 uppercase tracking-wider block mt-1.5">
                  POMODOROS
                </span>
              </div>
            </div>

            {/* 6. Daily Average */}
            <div className="relative overflow-hidden bg-gradient-to-br from-[#00C6FF] to-[#0072FF] p-4 sm:p-5 rounded-2xl text-white shadow-xl flex flex-col justify-between h-32 md:h-36 transition-transform hover:scale-[1.02]">
              <div className="flex items-start justify-between">
                <span className="text-xs font-bold tracking-wide text-white/90">Daily average</span>
                <TrendingUp className="w-6 h-6 text-white/40" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <div className="text-2xl md:text-3xl font-black text-white leading-none font-sans">
                    {dailyAverageDisplay}
                  </div>
                  <span className="px-2 py-0.5 rounded-full bg-amber-400 text-black text-[10px] font-extrabold italic shadow-sm">
                    Plus
                  </span>
                </div>
                <span className="text-[10px] md:text-[11px] font-extrabold text-white/80 uppercase tracking-wider block mt-1.5">
                  LAST {activeDaysCount} DAYS
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* --- HEATMAP SECTION --- */}
        <div className="space-y-4 pt-4">
          <div className="flex items-center gap-2">
            <MapPin className="w-5 h-5 text-white/90" />
            <h2 className="text-xl font-extrabold text-white tracking-tight">Heatmap</h2>
          </div>

          <FocusHeatmap />
        </div>
      </div>
    </motion.div>
  );
}
