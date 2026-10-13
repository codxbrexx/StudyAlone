import { useEffect, useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { useHistoryStore } from '@/store/useHistoryStore';
import { useBadgeStore } from '@/store/useBadgeStore';
import { useCurrentPlan } from '@/hooks/useEntitlement';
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
  Sparkles,
  ArrowRight,
  Star,
} from 'lucide-react';
import api from '@/services/api';
import { FocusHeatmap } from './FocusHeatmap';
import { EditProfileModal } from './deepstudy/EditProfileModal';
import { getLevelInfo, getProgressPercent } from '@/utils/levelUtils';
import { computeStreak } from '@/utils/streakUtils';
import { toast } from 'sonner';

export function Profile() {
  const { user } = useAuth();
  const { plan } = useCurrentPlan();
  const { sessions } = useHistoryStore();
  const { xpSummary, fetchXpSummary } = useBadgeStore();

  const [copiedLink, setCopiedLink] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [receivedGifts, setReceivedGifts] = useState<any[]>(user?.receivedGifts || []);

  useEffect(() => {
    fetchXpSummary();
    api.get('/leaderboard/profile/me').then((res) => {
      if (res.data?.success && Array.isArray(res.data?.data?.receivedGifts)) {
        setReceivedGifts(res.data.data.receivedGifts);
      }
    }).catch(() => {});
  }, [fetchXpSummary]);

  // Subscription expiry display — Date.now() is impure (changes every render),
  // so we compute the fallback once via a stable initialiser outside the memo.
  const subscriptionFallbackEnd = user?.subscription?.currentPeriodEnd
    ? new Date(user.subscription.currentPeriodEnd)
    : (() => { const d = new Date(); d.setFullYear(d.getFullYear() + 1); return d; })();
  const expiryDateDisplay = useMemo(() => {
    return subscriptionFallbackEnd.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.subscription?.currentPeriodEnd]);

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
      <div className="bg-[#1e1e1f] border border-[#343435] rounded-3xl p-6 md:p-8 shadow-2xl space-y-7">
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
            <div className="pt-2 flex flex-wrap items-center justify-center sm:justify-start gap-2">
              <div className="text-xs font-bold text-white/90 flex items-center gap-1.5 bg-amber-500/15 border border-amber-500/30 px-3 py-1 rounded-full shadow-sm">
                <span className="text-amber-400">🪙</span>
                <span>Your coins:</span>
                <span className="text-amber-300 font-black text-sm">{user?.points ?? 10}</span>
              </div>
              <span className="text-[10px] font-semibold text-white/50 bg-white/5 border border-white/10 px-2.5 py-0.5 rounded-full">
                🔄 Resets to 10 every week if used
              </span>
            </div>
          </div>
        </div>

        {/* --- SUBSCRIPTION & MEMBERSHIP CARD --- */}
        {(() => {
          const tierTitle =
            plan === 'pro'
              ? 'StudyAlone Pro AI'
              : plan === 'plus'
              ? 'StudyAlone Plus Scholar'
              : 'StudyAlone Free';

          return (
            <div className="relative overflow-hidden rounded-3xl bg-[#282829] border border-[#343435] p-6 md:p-7 shadow-2xl space-y-5">
              {/* Card Header */}
              <div className="relative flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/10 pb-4">
                <div className="flex items-center gap-3.5">
                  <div className="w-11 h-11 rounded-2xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400 font-extrabold shrink-0">
                    <Sparkles className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="text-lg md:text-xl font-black text-white tracking-tight">
                        Membership &amp; Subscription Plan
                      </h3>
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider bg-amber-500/20 text-amber-300 border border-amber-500/40">
                        {plan === 'pro' ? 'Pro Member' : 'Plus Member • 1-Year Free'}
                      </span>
                    </div>
                    <p className="text-xs text-white/60 mt-0.5 font-medium flex items-center gap-1.5">
                      <span>Current Plan:</span>
                      <strong className="text-amber-400 font-bold">{tierTitle}</strong>
                    </p>
                  </div>
                </div>

                <Link
                  to="/plans"
                  className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-white font-bold text-xs transition-all shadow-md shrink-0 cursor-pointer"
                >
                  <span>Explore Plans</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>

              {/* Card Details Grid */}
              <div className="relative grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Duration & Early Bird Term */}
                <div className="bg-[#1e1e1f] border border-[#343435] rounded-2xl p-5 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-white/60 uppercase tracking-wider flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-amber-400" />
                      Plan Validity
                    </span>
                    <span className="text-[10px] font-extrabold text-amber-300 bg-amber-400/15 px-2.5 py-0.5 rounded-full border border-amber-400/30 uppercase">
                      Early Bird Special
                    </span>
                  </div>
                  <div>
                    <div className="text-xl font-black text-white">
                      Valid Till: <span className="text-amber-400">{expiryDateDisplay}</span>
                    </div>
                    <p className="text-xs text-white/70 mt-1 leading-relaxed">
                      You have full 1-year complimentary access to <strong>StudyAlone Plus</strong> from your registration date.
                    </p>
                  </div>
                  <div className="text-[11px] text-white/50 pt-2 border-t border-white/10 flex items-center gap-1.5">
                    <span className="text-amber-400 font-bold">Offer details:</span>
                    <span>Valid for accounts registered on or before <strong>Dec 25, 2026</strong>.</span>
                  </div>
                </div>

                {/* Unlocked Benefits & Next Build */}
                <div className="bg-[#1e1e1f] border border-[#343435] rounded-2xl p-5 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-white/60 uppercase tracking-wider">Included in Your Plus Plan</span>
                    <span className="text-[10px] font-extrabold text-emerald-300 bg-emerald-500/15 px-2 py-0.5 rounded-full border border-emerald-500/30">
                      100% Unlocked
                    </span>
                  </div>
                  <ul className="space-y-2 text-xs text-white/90 font-medium">
                    <li className="flex items-center gap-2">
                      <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                      <span>Unlimited tags, tasks &amp; notes with full history</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                      <span>All ambient soundscapes &amp; personalized study scenes</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                      <span>Ad-free immersion &amp; Plus member profile badge</span>
                    </li>
                    <li className="flex items-center justify-between gap-2 pt-1 border-t border-white/5 text-white/60">
                      <div className="flex items-center gap-2">
                        <Sparkles className="w-3.5 h-3.5 text-amber-400/80 shrink-0" />
                        <span>AI Analytics &amp; Schedule Optimization (Pro)</span>
                      </div>
                      <span className="text-[9px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/40 shrink-0">
                        Building Next
                      </span>
                    </li>
                  </ul>
                </div>
              </div>
            </div>
          );
        })()}
        <div className="space-y-4 pt-2">
          <div className="flex items-center gap-2">
            <BarChart2 className="w-5 h-5 text-white/90" />
            <h2 className="text-xl font-extrabold text-white tracking-tight">Stats</h2>
          </div>

          {/* 6 Clean Professional Stat Cards Grid */}
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {/* 1. Current Streak */}
            <div className="relative overflow-hidden bg-[#1e1e1f] border border-[#343435] hover:border-white/20 p-4 sm:p-5 rounded-2xl text-white shadow-sm flex flex-col justify-between h-32 md:h-36 transition-all">
              <div className="flex items-start justify-between">
                <span className="text-xs font-semibold tracking-wide text-white/60">Current Streak</span>
                <div className="w-8 h-8 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center">
                  <Flame className="w-4 h-4 text-amber-400" />
                </div>
              </div>
              <div>
                <div className="text-3xl md:text-4xl font-black text-white leading-none font-sans">
                  {currentStreak}
                </div>
                <span className="text-[10px] md:text-[11px] font-bold text-white/40 uppercase tracking-wider block mt-1.5">
                  DAYS
                </span>
              </div>
            </div>

            {/* 2. Best Streak */}
            <div className="relative overflow-hidden bg-[#1e1e1f] border border-[#343435] hover:border-white/20 p-4 sm:p-5 rounded-2xl text-white shadow-sm flex flex-col justify-between h-32 md:h-36 transition-all">
              <div className="flex items-start justify-between">
                <span className="text-xs font-semibold tracking-wide text-white/60">Best Streak</span>
                <div className="w-8 h-8 rounded-xl bg-orange-500/10 border border-orange-500/20 flex items-center justify-center">
                  <Flame className="w-4 h-4 text-orange-400" />
                </div>
              </div>
              <div>
                <div className="text-3xl md:text-4xl font-black text-white leading-none font-sans">
                  {longestStreak}
                </div>
                <span className="text-[10px] md:text-[11px] font-bold text-white/40 uppercase tracking-wider block mt-1.5">
                  DAYS
                </span>
              </div>
            </div>

            {/* 3. Total Hours */}
            <div className="relative overflow-hidden bg-[#1e1e1f] border border-[#343435] hover:border-white/20 p-4 sm:p-5 rounded-2xl text-white shadow-sm flex flex-col justify-between h-32 md:h-36 transition-all">
              <div className="flex items-start justify-between">
                <span className="text-xs font-semibold tracking-wide text-white/60">Total Hours</span>
                <div className="w-8 h-8 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center">
                  <Clock className="w-4 h-4 text-emerald-400" />
                </div>
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <div className="text-2xl md:text-3xl font-black text-white leading-none font-sans">
                    {totalHoursDisplay}
                  </div>
                  <span className="px-2 py-0.5 rounded-full bg-amber-400/10 border border-amber-400/30 text-amber-300 text-[10px] font-bold">
                    Plus
                  </span>
                </div>
                <span className="text-[10px] md:text-[11px] font-bold text-white/40 uppercase tracking-wider block mt-1.5">
                  HOURS
                </span>
              </div>
            </div>

            {/* 4. Pomodoros Completed */}
            <div className="relative overflow-hidden bg-[#1e1e1f] border border-[#343435] hover:border-white/20 p-4 sm:p-5 rounded-2xl text-white shadow-sm flex flex-col justify-between h-32 md:h-36 transition-all">
              <div className="flex items-start justify-between">
                <span className="text-xs font-semibold tracking-wide text-white/60">
                  Pomodoros
                </span>
                <div className="w-8 h-8 rounded-xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center">
                  <CheckCircle2 className="w-4 h-4 text-purple-400" />
                </div>
              </div>
              <div>
                <div className="text-3xl md:text-4xl font-black text-white leading-none font-sans">
                  {totalSessions}
                </div>
                <span className="text-[10px] md:text-[11px] font-bold text-white/40 uppercase tracking-wider block mt-1.5">
                  SESSIONS
                </span>
              </div>
            </div>

            {/* 5. This Week */}
            <div className="relative overflow-hidden bg-[#1e1e1f] border border-[#343435] hover:border-white/20 p-4 sm:p-5 rounded-2xl text-white shadow-sm flex flex-col justify-between h-32 md:h-36 transition-all">
              <div className="flex items-start justify-between">
                <span className="text-xs font-semibold tracking-wide text-white/60">This Week</span>
                <div className="w-8 h-8 rounded-xl bg-sky-500/10 border border-sky-500/20 flex items-center justify-center">
                  <Calendar className="w-4 h-4 text-sky-400" />
                </div>
              </div>
              <div>
                <div className="text-3xl md:text-4xl font-black text-white leading-none font-sans">
                  {thisWeekPomodoros}
                </div>
                <span className="text-[10px] md:text-[11px] font-bold text-white/40 uppercase tracking-wider block mt-1.5">
                  POMODOROS
                </span>
              </div>
            </div>

            {/* 6. Daily Average */}
            <div className="relative overflow-hidden bg-[#1e1e1f] border border-[#343435] hover:border-white/20 p-4 sm:p-5 rounded-2xl text-white shadow-sm flex flex-col justify-between h-32 md:h-36 transition-all">
              <div className="flex items-start justify-between">
                <span className="text-xs font-semibold tracking-wide text-white/60">Daily Average</span>
                <div className="w-8 h-8 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center">
                  <TrendingUp className="w-4 h-4 text-indigo-400" />
                </div>
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <div className="text-2xl md:text-3xl font-black text-white leading-none font-sans">
                    {dailyAverageDisplay}
                  </div>
                  <span className="px-2 py-0.5 rounded-full bg-amber-400/10 border border-amber-400/30 text-amber-300 text-[10px] font-bold">
                    Plus
                  </span>
                </div>
                <span className="text-[10px] md:text-[11px] font-bold text-white/40 uppercase tracking-wider block mt-1.5">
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

        {/* --- GIFTS RECEIVED & GIFT CARDS SECTION --- */}
        <div className="space-y-4 pt-4 border-t border-white/10">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="text-xl">🎁</span>
              <div>
                <h2 className="text-xl font-extrabold text-white tracking-tight">Gift Cards & Rewards</h2>
                <p className="text-xs text-white/50">Stickers and gifts sent to you by study peers</p>
              </div>
            </div>
            <span className="bg-white/10 border border-white/15 px-3 py-1 rounded-full text-xs font-extrabold text-white/80">
              Total Gifts: {receivedGifts.length}
            </span>
          </div>

          {receivedGifts.length > 0 ? (
            <div className="flex items-center gap-3.5 overflow-x-auto pb-3 scrollbar-none [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
              {receivedGifts.map((gift, idx) => (
                <div
                  key={gift._id || `${gift.giftId || 'gift'}-${idx}`}
                  className="w-36 h-36 shrink-0 bg-[#ffd166] rounded-2xl p-3 flex flex-col items-center justify-between shadow-lg relative border border-black/10 text-black select-none transition-transform hover:scale-105"
                >
                  <div className="bg-black/20 backdrop-blur-sm border border-black/10 px-2 py-0.5 rounded-full flex items-center gap-1">
                    <span className="text-[10px] font-extrabold">{gift.cost || 1}</span>
                    <Star className="w-3 h-3 text-black fill-black" />
                  </div>
                  <div className="text-4xl filter drop-shadow-md">
                    {gift.emoji || '🍕'}
                  </div>
                  <div className="text-[11px] font-semibold italic text-black/80 text-center">
                    from <span className="font-extrabold text-black">{gift.senderName || 'Peer'}</span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="p-6 rounded-2xl bg-white/5 border border-white/10 text-center space-y-1">
              <p className="text-sm font-semibold text-white/80">No gift cards received yet</p>
              <p className="text-xs text-white/40">Collaborate with friends in focus rooms to send and receive gift stickers!</p>
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
}
