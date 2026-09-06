import { useState, Suspense, lazy } from 'react';
import { motion } from 'framer-motion';
import { TrendingUp } from 'lucide-react';
import { useHistoryStore } from '@/store/useHistoryStore';
import { useSettingsStore } from '@/store/useSettingsStore';
import { AnalyticsStats } from './analytics/AnalyticsStats';
import { FocusHeatmap } from './FocusHeatmap';
import { LoadingSpinner } from './ui/LoadingSpinner';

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
  const { sessions, clockEntries } = useHistoryStore();
  const { settings } = useSettingsStore();
  const [selectedPeriod, setSelectedPeriod] = useState<'Week' | 'Month' | 'Year'>('Week');

  const today = new Date();
  const todayStr = today.toDateString();
  const todaySessions = sessions.filter((s) => new Date(s.startTime).toDateString() === todayStr);
  const todayPomodoros = todaySessions.filter((s) => s.type === 'pomodoro').length;

  const periodDays = selectedPeriod === 'Week' ? 7 : selectedPeriod === 'Month' ? 30 : 365;
  const periodCutoff = new Date(today.getTime() - periodDays * 24 * 60 * 60 * 1000);
  const periodSessions = sessions.filter((s) => new Date(s.startTime) >= periodCutoff);
  const periodPomodoros = periodSessions.filter((s) => s.type === 'pomodoro').length;

  const periodFocusSeconds = periodSessions
    .filter((s) => s.type === 'pomodoro')
    .reduce((acc, s) => acc + s.duration, 0);
  const periodBreakSeconds = periodSessions
    .filter((s) => s.type !== 'pomodoro')
    .reduce((acc, s) => acc + s.duration, 0);
  const totalActivitySeconds = periodFocusSeconds + periodBreakSeconds;
  const focusEfficiency = totalActivitySeconds > 0
    ? Math.round((periodFocusSeconds / totalActivitySeconds) * 100)
    : 100;

  const getLongestStreak = () => {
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
  };

  const getWeeklyHeatmap = () => {
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    return days.map((day, index) => {
      const date = new Date(today);
      date.setDate(today.getDate() - today.getDay() + index);
      const count = sessions.filter(
        (s) => new Date(s.startTime).toDateString() === date.toDateString() && s.type === 'pomodoro'
      ).length;
      return { day, count, fullDate: date.toDateString() };
    });
  };

  const getCategoryDistribution = () => {
    const categories = sessions
    const targetSessions = periodSessions.length > 0 ? periodSessions : sessions;
    const categories = targetSessions
      .filter((s) => s.type === 'pomodoro' && s.tag)
      .reduce((acc, s) => { acc[s.tag!] = (acc[s.tag!] || 0) + 1; return acc; }, {} as Record<string, number>);
    return Object.entries(categories)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value);
  };

  const getFocusBreakData = () => {
    const last7Days = Array.from({ length: 7 }, (_, i) => {
      const date = new Date(today);
      date.setDate(today.getDate() - 6 + i);
      return date.toDateString();
    });
    return last7Days.map((dateStr) => {
      const daySessions = sessions.filter((s) => new Date(s.startTime).toDateString() === dateStr);
      const focus = Math.floor(
        daySessions.filter((s) => s.type === 'pomodoro').reduce((acc, s) => acc + s.duration, 0) / 60
      );
      const breaks = Math.floor(
        daySessions.filter((s) => s.type !== 'pomodoro').reduce((acc, s) => acc + s.duration, 0) / 60
      );
      return { day: new Date(dateStr).toLocaleDateString('en-US', { weekday: 'short' }), focus, break: breaks };
    });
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
  };

  const getTotalWorkHours = () => {
    const total = clockEntries.reduce((acc, entry) => {
      if (entry.clockOut) return acc + new Date(entry.clockOut).getTime() - new Date(entry.clockIn).getTime();
      return acc;
    }, 0);
    return Math.floor(total / (1000 * 60 * 60));
  };

  const completionRate = settings.dailyGoal > 0 ? Math.round((todayPomodoros / settings.dailyGoal) * 100) : 0;
  const COLORS = ['#6E36E4', '#10b981', '#3b82f6', '#f59e0b', '#ec4899'];
  const heatmapData = getWeeklyHeatmap();
  const categoryData = getCategoryDistribution();
  const focusBreakData = getFocusBreakData();
  const totalWorkHours = getTotalWorkHours();
  const longestStreak = getLongestStreak();

  const fallback = (
    <div className="h-[300px] flex items-center justify-center bg-[#0c0e14]/35 backdrop-blur-2xl border border-white/20 rounded-2xl shadow-2xl">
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
      <div className="bg-[#0c0e14]/35 backdrop-blur-2xl border border-white/20 rounded-2xl p-6 sm:p-8 shadow-2xl flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-purple-500/20 text-purple-300 border border-purple-500/30 text-xs font-semibold">
            <TrendingUp className="w-3.5 h-3.5" />
            <span>Productivity Intelligence</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-white">
            Analytics & Performance Insights
          </h1>
          <p className="text-xs text-neutral-300 font-medium max-w-xl">
            Track daily goal completion, focus time volume, streaks, and category distribution across your study sessions.
          </p>
        </div>

        <div className="bg-white/5 p-1.5 rounded-xl border border-white/10 flex items-center gap-1 shrink-0">
          {(['Week', 'Month', 'Year'] as const).map((period) => (
            <button
              key={period}
              onClick={() => setSelectedPeriod(period)}
              className={`px-4 py-1.5 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                selectedPeriod === period
                  ? 'bg-white text-black shadow-md border border-white/20'
                  : 'text-neutral-300 hover:text-white hover:bg-white/10'
              }`}
            >
              {period}
            </button>
          ))}
        </div>
      </div>

      <AnalyticsStats
        todayPomodoros={todayPomodoros}
        dailyGoal={settings.dailyGoal}
        completionRate={completionRate}
        longestStreak={longestStreak}
        totalWorkHours={totalWorkHours}
        periodSessions={periodPomodoros}
        focusEfficiency={focusEfficiency}
        selectedPeriod={selectedPeriod}
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Suspense fallback={fallback}><FocusActivityChart data={focusBreakData} /></Suspense>
        <Suspense fallback={fallback}>
          <FocusActivityChart
            data={focusBreakData}
            periodLabel={selectedPeriod === 'Week' ? 'the past 7 days' : selectedPeriod === 'Month' ? 'the past 30 days' : 'the past 12 months'}
          />
        </Suspense>
        <Suspense fallback={fallback}><WeeklyIntensityChart data={heatmapData} /></Suspense>
        <Suspense fallback={fallback}><CategoryDistributionChart data={categoryData} colors={COLORS} /></Suspense>
      </div>

      {/* 52-Week Consistency Heatmap */}
      <FocusHeatmap variant="dark" />
    </motion.div>
  );
}
