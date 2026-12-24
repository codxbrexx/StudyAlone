import { useMemo, useState, Suspense, lazy } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { TrendingUp, Download, Clock, ArrowUpRight, Play, Square } from 'lucide-react';
import { useHistoryStore } from '@/store/useHistoryStore';
import { useSettingsStore } from '@/store/useSettingsStore';
import { AnalyticsStats } from './analytics/AnalyticsStats';
import { FocusHeatmap } from './FocusHeatmap';
import { LoadingSpinner } from './ui/LoadingSpinner';
import { DailyFocusHourlyChart } from './analytics/DailyFocusHourlyChart';
import { DigitalHabitsCard } from './analytics/DigitalHabitsCard';
import { AiInsightsPanel } from './dashboard/AiInsightsPanel';
import { exportSessionsCSV } from '@/utils/csvExport';
import { toast } from 'sonner';

const FocusActivityChart = lazy(() =>
  import('./analytics/FocusActivityChart').then((m) => ({ default: m.FocusActivityChart }))
);
const WeeklyIntensityChart = lazy(() =>
  import('./analytics/WeeklyIntensityChart').then((m) => ({ default: m.WeeklyIntensityChart }))
);
const CategoryDistributionChart = lazy(() =>
  import('./analytics/CategoryDistributionChart').then((m) => ({
    default: m.CategoryDistributionChart,
  }))
);

export function Analytics() {
  const navigate = useNavigate();
  const { sessions, clockEntries, addClockEntry, updateClockEntry } = useHistoryStore();
  const { settings } = useSettingsStore();
  const [selectedPeriod, setSelectedPeriod] = useState<'Week' | 'Month' | 'Year'>('Week');

  const today = new Date();
  const todayStr = today.toDateString();

  // All of these scan the full sessions/clockEntries arrays. Without useMemo
  // they re-ran on every render — including unrelated re-renders from other
  // store updates — which is what made this page feel slow and janky once a
  // user had a non-trivial amount of history.
  const todayPomodoros = useMemo(
    () =>
      sessions.filter(
        (s) => s.type === 'pomodoro' && new Date(s.startTime).toDateString() === todayStr
      ).length,
    [sessions, todayStr]
  );

  const periodSessions = useMemo(() => {
    const periodDays = selectedPeriod === 'Week' ? 7 : selectedPeriod === 'Month' ? 30 : 365;
    const periodCutoff = new Date(today.getTime() - periodDays * 24 * 60 * 60 * 1000);
    return sessions.filter((s) => new Date(s.startTime) >= periodCutoff);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- `today` is a fresh Date() each render; only these two should retrigger this.
  }, [sessions, selectedPeriod]);

  const longestStreak = useMemo(() => {
    const dates = [...new Set(sessions.map((s) => new Date(s.startTime).toDateString()))];
    let maxStreak = 0;
    let currentStreak = 0;
    const sortedDates = dates.sort((a, b) => new Date(a).getTime() - new Date(b).getTime());
    if (sortedDates.length > 0) currentStreak = 1;
    for (let i = 1; i < sortedDates.length; i++) {
      const dayDiff = Math.floor(
        (new Date(sortedDates[i]).getTime() - new Date(sortedDates[i - 1]).getTime()) /
          (1000 * 60 * 60 * 24)
      );
      if (dayDiff === 1) { currentStreak++; }
      else { maxStreak = Math.max(maxStreak, currentStreak); currentStreak = 1; }
    }
    return Math.max(maxStreak, currentStreak);
  }, [sessions]);

  const heatmapData = useMemo(() => {
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    return days.map((day, index) => {
      const date = new Date(today);
      date.setDate(today.getDate() - today.getDay() + index);
      const count = sessions.filter(
        (s) => new Date(s.startTime).toDateString() === date.toDateString() && s.type === 'pomodoro'
      ).length;
      return { day, count, fullDate: date.toDateString() };
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps -- `today` is a fresh Date() each render; only `sessions` should retrigger this.
  }, [sessions]);

  const categoryData = useMemo(() => {
    const targetSessions = periodSessions.length > 0 ? periodSessions : sessions;
    const categories = targetSessions
      .filter((s) => s.type === 'pomodoro' && s.tag)
      .reduce((acc, s) => { acc[s.tag!] = (acc[s.tag!] || 0) + 1; return acc; }, {} as Record<string, number>);
    return Object.entries(categories)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value);
  }, [periodSessions, sessions]);

  const focusBreakData = useMemo(() => {
    if (selectedPeriod === 'Week') {
      const days = Array.from({ length: 7 }, (_, i) => {
        const d = new Date(today);
        d.setDate(today.getDate() - 6 + i);
        return d;
      });
      return days.map((date) => {
        const dateStr = date.toDateString();
        const daySessions = sessions.filter((s) => new Date(s.startTime).toDateString() === dateStr);
        const focus = Math.floor(
          daySessions.filter((s) => s.type === 'pomodoro').reduce((acc, s) => acc + s.duration, 0) / 60
        );
        const breaks = Math.floor(
          daySessions.filter((s) => s.type !== 'pomodoro').reduce((acc, s) => acc + s.duration, 0) / 60
        );
        return { day: date.toLocaleDateString('en-US', { weekday: 'short' }), focus, break: breaks };
      });
    } else if (selectedPeriod === 'Month') {
      return Array.from({ length: 4 }, (_, i) => {
        const endDaysAgo = (3 - i) * 7;
        const startDaysAgo = endDaysAgo + 7;
        const startDate = new Date(today.getTime() - startDaysAgo * 24 * 60 * 60 * 1000);
        const endDate = new Date(today.getTime() - endDaysAgo * 24 * 60 * 60 * 1000);
        const weekSessions = sessions.filter((s) => {
          const t = new Date(s.startTime);
          return t >= startDate && t < endDate;
        });
        const focus = Math.floor(
          weekSessions.filter((s) => s.type === 'pomodoro').reduce((acc, s) => acc + s.duration, 0) / 60
        );
        const breaks = Math.floor(
          weekSessions.filter((s) => s.type !== 'pomodoro').reduce((acc, s) => acc + s.duration, 0) / 60
        );
        return { day: `Week ${i + 1}`, focus, break: breaks };
      });
    } else {
      return Array.from({ length: 12 }, (_, i) => {
        const monthDate = new Date(today.getFullYear(), today.getMonth() - 11 + i, 1);
        const nextMonthDate = new Date(today.getFullYear(), today.getMonth() - 10 + i, 1);
        const monthSessions = sessions.filter((s) => {
          const t = new Date(s.startTime);
          return t >= monthDate && t < nextMonthDate;
        });
        const focus = Math.floor(
          monthSessions.filter((s) => s.type === 'pomodoro').reduce((acc, s) => acc + s.duration, 0) / 60
        );
        const breaks = Math.floor(
          monthSessions.filter((s) => s.type !== 'pomodoro').reduce((acc, s) => acc + s.duration, 0) / 60
        );
        return { day: monthDate.toLocaleDateString('en-US', { month: 'short' }), focus, break: breaks };
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- `today` is a fresh Date() each render; only these two should retrigger this.
  }, [sessions, selectedPeriod]);

  const totalWorkHours = useMemo(() => {
    const total = clockEntries.reduce((acc, entry) => {
      if (entry.clockOut) return acc + new Date(entry.clockOut).getTime() - new Date(entry.clockIn).getTime();
      return acc;
    }, 0);
    return Math.floor(total / (1000 * 60 * 60));
  }, [clockEntries]);

  const activeClockEntry = clockEntries.find((e) => !e.clockOut);
  const isClockedIn = Boolean(activeClockEntry);

  const todayClockSeconds = useMemo(() => {
    return clockEntries
      .filter((e) => new Date(e.clockIn).toDateString() === todayStr)
      .reduce((acc, entry) => {
        const end = entry.clockOut ? new Date(entry.clockOut).getTime() : Date.now();
        return acc + Math.floor((end - new Date(entry.clockIn).getTime()) / 1000);
      }, 0);
  }, [clockEntries, todayStr]);

  const todayClockHoursDisplay = useMemo(() => {
    const hours = Math.floor(todayClockSeconds / 3600);
    const mins = Math.floor((todayClockSeconds % 3600) / 60);
    return hours > 0 ? `${hours}h ${mins}m` : `${mins}m`;
  }, [todayClockSeconds]);

  const handleToggleClock = async () => {
    if (!isClockedIn) {
      await addClockEntry({
        clockIn: new Date(),
        date: new Date().toLocaleDateString('en-CA'),
        breakTime: 0,
      });
      toast.success('Clocked in successfully!');
    } else if (activeClockEntry) {
      await updateClockEntry(activeClockEntry.id, {
        clockOut: new Date(),
        breakTime: 0,
      });
      toast.info('Clocked out successfully!');
    }
  };

  const completionRate = settings.dailyGoal > 0 ? Math.round((todayPomodoros / settings.dailyGoal) * 100) : 0;
  const COLORS = ['#6E36E4', '#10b981', '#3b82f6', '#f59e0b', '#ec4899'];

  const fallback = (
    <div className="h-[300px] flex items-center justify-center bg-[#1e1e1f] border border-[#343435] rounded-2xl shadow-sm">
      <LoadingSpinner />
    </div>
  );

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
      className="max-w-7xl mx-auto space-y-6 pt-4 sm:pt-6 p-4 md:p-6 pb-24 font-sans text-white"
    >
      {/* Hero Banner */}
      <div className="bg-[#1e1e1f] border border-[#343435] rounded-2xl p-6 sm:p-8 shadow-sm flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#282829] text-neutral-300 border border-[#343435] text-xs font-semibold">
            <TrendingUp className="w-3.5 h-3.5 text-neutral-300" />
            <span>Productivity Intelligence</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-white">
            Analytics & Performance Insights
          </h1>
          <p className="text-xs text-neutral-400 font-medium max-w-xl">
            Track daily goal completion, focus time volume, streaks, and category distribution across your study sessions.
          </p>
        </div>

        <div className="flex items-center gap-3 flex-wrap">
          {/* Export CSV */}
          <button
            id="analytics-export-csv"
            onClick={() => {
              exportSessionsCSV(sessions, clockEntries);
              toast.success('Session history exported as CSV');
            }}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#282829] border border-[#343435] text-neutral-300 text-xs font-semibold hover:border-[#4a4a4c] hover:text-white transition-colors cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            Export CSV
          </button>

          <div className="bg-[#282829] p-1.5 rounded-xl border border-[#343435] flex items-center gap-1 shrink-0">
            {(['Week', 'Month', 'Year'] as const).map((period) => (
              <button
                key={period}
                onClick={() => setSelectedPeriod(period)}
                className={`px-4 py-1.5 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                  selectedPeriod === period
                    ? 'bg-white text-black shadow-sm'
                    : 'text-neutral-400 hover:text-white hover:bg-[#343435]'
                }`}
              >
                {period}
              </button>
            ))}
          </div>
        </div>
      </div>

      <AnalyticsStats
        todayPomodoros={todayPomodoros}
        dailyGoal={settings.dailyGoal}
        completionRate={completionRate}
        longestStreak={longestStreak}
        totalWorkHours={totalWorkHours}
      />

      {/* Clock In / Out Quick Card */}
      <div className="relative overflow-hidden bg-[#1e1e1f] border border-[#343435] rounded-2xl p-5 sm:p-6 shadow-sm">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-white/10 pb-4">
          <div className="flex items-center gap-3.5">
            <div className={`w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 ${
              isClockedIn ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 shadow-[0_0_12px_rgba(16,185,129,0.2)]' : 'bg-white/5 text-neutral-400 border border-white/10'
            }`}>
              <Clock className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="text-base font-bold text-white">Work Clock & Time Tracking</h3>
                <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider ${
                  isClockedIn
                    ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 animate-pulse'
                    : 'bg-white/10 text-neutral-400 border border-white/10'
                }`}>
                  {isClockedIn ? '● Clocked In' : 'Clocked Out'}
                </span>
              </div>
              <p className="text-xs text-neutral-400 mt-1">
                {isClockedIn
                  ? `Shift active since ${new Date(activeClockEntry!.clockIn).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`
                  : 'Start your shift to record dedicated study time, track billable focus, and generate work logs.'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 w-full sm:w-auto">
            <button
              onClick={handleToggleClock}
              className={`flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer shadow-md ${
                isClockedIn
                  ? 'bg-rose-600 hover:bg-rose-500 text-white shadow-rose-950/40'
                  : 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-emerald-950/40'
              }`}
            >
              {isClockedIn ? (
                <>
                  <Square className="w-3.5 h-3.5 fill-current" />
                  <span>Clock Out</span>
                </>
              ) : (
                <>
                  <Play className="w-3.5 h-3.5 fill-current" />
                  <span>Clock In</span>
                </>
              )}
            </button>

            <button
              onClick={() => navigate('/clock')}
              className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-white text-xs font-semibold transition-all cursor-pointer"
            >
              <span>Clock In/Out Page</span>
              <ArrowUpRight className="w-3.5 h-3.5 text-neutral-400" />
            </button>
          </div>
        </div>

        {/* Stats Row */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-4 text-xs">
          <div className="bg-[#282829] rounded-xl p-3 border border-[#343435]">
            <span className="text-neutral-400 block text-[11px] font-medium">Today Shift</span>
            <span className="text-white font-extrabold text-sm mt-0.5 block">{todayClockHoursDisplay}</span>
          </div>
          <div className="bg-[#282829] rounded-xl p-3 border border-[#343435]">
            <span className="text-neutral-400 block text-[11px] font-medium">All-time Hours</span>
            <span className="text-white font-extrabold text-sm mt-0.5 block">{totalWorkHours}h</span>
          </div>
          <div className="bg-[#282829] rounded-xl p-3 border border-[#343435]">
            <span className="text-neutral-400 block text-[11px] font-medium">Completed Shifts</span>
            <span className="text-white font-extrabold text-sm mt-0.5 block">{clockEntries.filter((e) => e.clockOut).length}</span>
          </div>
          <div className="bg-[#282829] rounded-xl p-3 border border-[#343435]">
            <span className="text-neutral-400 block text-[11px] font-medium">Export Ready</span>
            <span className="text-emerald-400 font-extrabold text-sm mt-0.5 block">CSV & Timesheet</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Suspense fallback={fallback}><FocusActivityChart data={focusBreakData} /></Suspense>
        <Suspense fallback={fallback}><WeeklyIntensityChart data={heatmapData} /></Suspense>
        <Suspense fallback={fallback}><CategoryDistributionChart data={categoryData} colors={COLORS} /></Suspense>
      </div>

      {/* 24-Hour Daily Focus Activity */}
      <DailyFocusHourlyChart sessions={sessions} />

      {/* AI Productivity Diagnostics & Performance Insights */}
      <AiInsightsPanel />

      {/* Digital Habits & Companion Extension */}
      <DigitalHabitsCard sessions={sessions} />

      {/* 52-Week Consistency Heatmap */}
      <FocusHeatmap variant="dark" />
    </motion.div>
  );
}
