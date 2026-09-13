import { useHistoryStore } from '@/store/useHistoryStore';
import { useBadgeStore } from '@/store/useBadgeStore';
import { computeStreak } from '@/utils/streakUtils';
import { useMemo } from 'react';
import { Flame } from 'lucide-react';

const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export const StreakCard = () => {
  const { sessions } = useHistoryStore();
  const { xpSummary } = useBadgeStore();

  const streakData = useMemo(
    () =>
      computeStreak(
        sessions,
        xpSummary?.currentStreak || 0,
        xpSummary?.longestStreak || 0
      ),
    [sessions, xpSummary]
  );

  const { current, longest, todayCompleted: todayDone, focusDaysSet: focusDays, weeklyActiveCount: weeklyCount } = streakData;

  const today = new Date();
  const todayKey = today.toLocaleDateString('en-CA');
  const weekStart = new Date(today);
  weekStart.setDate(today.getDate() - ((today.getDay() + 6) % 7));

  const weekDays = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(weekStart);
    d.setDate(weekStart.getDate() + i);
    return d;
  });

  return (
    <div className="bg-white border border-slate-200/80 rounded-2xl p-3.5 sm:p-5 shadow-2xs space-y-3 sm:space-y-4 font-sans text-slate-900">
      <div className="flex items-center justify-between border-b border-slate-100 pb-2.5 sm:pb-3">
        <h3 className="font-bold text-xs sm:text-sm text-slate-900 flex items-center gap-2">
          <Flame className="w-4 h-4 text-amber-500" />
          Focus Streak
        </h3>
        <span className="text-[10px] sm:text-xs font-semibold text-slate-400">Streak Stats</span>
      </div>

      {/* Streak count banner */}
      <div className="flex items-center justify-between p-3 bg-gradient-to-r from-amber-500/10 via-orange-500/5 to-transparent rounded-2xl border border-amber-500/20">
        <div className="flex items-center gap-2.5 sm:gap-3">
          <div className="p-2 sm:p-2.5 bg-amber-500 text-white rounded-xl shadow-xs shrink-0">
            <Flame className="w-5 h-5 fill-white" />
          </div>
          <div>
            <div className="flex items-baseline gap-1">
              <span className="text-2xl sm:text-3xl font-extrabold font-mono text-slate-900 leading-none">
                {current}
              </span>
              <span className="text-xs font-bold text-amber-700">Days</span>
            </div>
            <p className="text-[10px] font-semibold text-slate-500">Current Streak</p>
          </div>
        </div>
        <div className="text-right">
          <span className="text-xs font-mono font-bold text-slate-700 block">{longest}d</span>
          <span className="text-[10px] text-slate-400 font-medium">Record</span>
        </div>
      </div>

      {/* Week dots */}
      <div className="flex items-center justify-between pt-1 px-1">
        {weekDays.map((d, i) => {
          const key = d.toLocaleDateString('en-CA');
          const done = focusDays.has(key);
          const isToday = key === todayKey;
          return (
            <div key={i} className="flex flex-col items-center gap-1">
              <span className="text-[9px] sm:text-[10px] font-bold text-slate-400 uppercase">
                {WEEKDAYS[i].slice(0, 2)}
              </span>
              <div
                className={`w-5 h-5 sm:w-6 sm:h-6 rounded-full flex items-center justify-center transition-all ${
                  done
                    ? 'bg-[#6E36E4] text-white shadow-2xs'
                    : isToday
                      ? 'border-2 border-[#6E36E4] border-dashed bg-purple-50'
                      : 'bg-slate-100'
                }`}
              >
                {done && <span className="text-[9px] font-bold">✓</span>}
              </div>
            </div>
          );
        })}
      </div>

      {/* Stats */}
      <div className="space-y-2 border-t border-slate-100 pt-3 text-xs font-semibold">
        <div className="flex justify-between items-center text-slate-600">
          <span>Today's Status</span>
          <span
            className={`text-[11px] font-bold px-2 py-0.5 rounded-full border ${
              todayDone
                ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                : 'bg-amber-50 text-amber-700 border-amber-200'
            }`}
          >
            {todayDone ? '✓ Session Done' : '○ In Progress'}
          </span>
        </div>
        <div className="flex justify-between items-center text-slate-600">
          <span>Weekly Activity</span>
          <span className="font-mono font-bold text-slate-900 bg-slate-100 px-2 py-0.5 rounded-md text-[11px]">
            {weeklyCount} / 7 Days
          </span>
        </div>
      </div>
    </div>
  );
};
