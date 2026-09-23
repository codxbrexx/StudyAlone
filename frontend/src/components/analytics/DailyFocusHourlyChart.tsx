import { useState } from 'react';
import { ChevronLeft, ChevronRight, BarChart3 } from 'lucide-react';
import type { PomodoroSession } from '@/store/useHistoryStore';

interface DailyFocusHourlyChartProps {
  sessions: PomodoroSession[];
  /** Initial date to display. Defaults to today. */
  initialDate?: Date;
}

/** Bucket focus minutes for each of the 24 hours in a given day. */
function bucketByHour(sessions: PomodoroSession[], date: Date): number[] {
  const dateStr = date.toLocaleDateString('en-CA');
  return Array.from({ length: 24 }, (_, hour) =>
    sessions.reduce((acc, s) => {
      if (
        s.type !== 'pomodoro' ||
        new Date(s.startTime).toLocaleDateString('en-CA') !== dateStr
      ) {
        return acc;
      }
      return new Date(s.startTime).getHours() === hour
        ? acc + Math.round((s.duration || 0) / 60)
        : acc;
    }, 0)
  );
}

const TIME_LABELS: { hour: number; label: string }[] = [
  { hour: 0, label: '12AM' },
  { hour: 4, label: '4AM' },
  { hour: 8, label: '8AM' },
  { hour: 12, label: '12PM' },
  { hour: 16, label: '4PM' },
  { hour: 20, label: '8PM' },
];

export function DailyFocusHourlyChart({
  sessions,
  initialDate,
}: DailyFocusHourlyChartProps) {
  const [selectedDate, setSelectedDate] = useState<Date>(
    initialDate ?? new Date()
  );

  const isToday =
    selectedDate.toDateString() === new Date().toDateString();

  const handlePrev = () =>
    setSelectedDate((prev) => {
      const d = new Date(prev);
      d.setDate(d.getDate() - 1);
      return d;
    });

  const handleNext = () =>
    setSelectedDate((prev) => {
      const d = new Date(prev);
      d.setDate(d.getDate() + 1);
      return d;
    });

  const handleToday = () => setSelectedDate(new Date());

  const hourlyMinutes = bucketByHour(sessions, selectedDate);
  const totalMins = hourlyMinutes.reduce((a, b) => a + b, 0);
  const totalHours = Math.floor(totalMins / 60);
  const totalRemMins = totalMins % 60;
  const maxMins = Math.max(...hourlyMinutes, 60);

  const dateLabel = selectedDate.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });

  return (
    <div className="bg-[#1e1e1f] border border-[#343435] rounded-2xl p-5 shadow-sm space-y-4 font-sans text-white">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-[#343435] pb-3">
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-xl bg-[#282829] text-neutral-300 border border-[#343435]">
            <BarChart3 className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-white">Daily Focus Activity</h3>
            <p className="text-[11px] text-neutral-400 font-medium">24-hour focus distribution</p>
          </div>
        </div>

        {/* Day navigation */}
        <div className="flex items-center gap-1.5">
          <button
            id="daily-chart-prev-day"
            onClick={handlePrev}
            className="p-1.5 rounded-lg bg-[#282829] border border-[#343435] text-neutral-400 hover:text-white hover:border-[#4a4a4c] transition-colors cursor-pointer"
            title="Previous Day"
          >
            <ChevronLeft className="w-3.5 h-3.5" />
          </button>

          <span className="text-xs font-semibold text-neutral-300 min-w-[90px] text-center">
            {dateLabel}
          </span>

          <button
            id="daily-chart-next-day"
            onClick={handleNext}
            className="p-1.5 rounded-lg bg-[#282829] border border-[#343435] text-neutral-400 hover:text-white hover:border-[#4a4a4c] transition-colors cursor-pointer"
            title="Next Day"
          >
            <ChevronRight className="w-3.5 h-3.5" />
          </button>

          {!isToday && (
            <button
              id="daily-chart-today"
              onClick={handleToday}
              className="px-2.5 py-1 rounded-lg bg-[#282829] border border-[#343435] text-[10px] font-bold text-neutral-400 hover:text-white hover:border-[#4a4a4c] transition-colors cursor-pointer"
            >
              Today
            </button>
          )}
        </div>
      </div>

      {/* Total time summary */}
      <div className="flex items-center justify-between text-xs">
        <span className="text-neutral-500 font-medium">Total focused</span>
        <span className="font-bold font-mono text-neutral-200">
          {totalHours}h {totalRemMins}m
        </span>
      </div>

      {/* Bar chart */}
      <div className="flex gap-2 items-end">
        {/* Y-axis labels */}
        <div className="flex flex-col justify-between text-[10px] text-neutral-600 text-right shrink-0 w-7 font-mono h-24 py-0.5">
          <span>{maxMins}m</span>
          <span>{Math.round(maxMins / 2)}m</span>
          <span>0m</span>
        </div>

        <div className="flex-1 min-w-0 space-y-1.5">
          {/* Bars */}
          <div className="h-24 flex items-end justify-between gap-px pt-2 border-b border-[#343435] px-0.5">
            {hourlyMinutes.map((mins, h) => {
              const heightPct =
                mins > 0 ? Math.max((mins / maxMins) * 100, 8) : 0;
              return (
                <div
                  key={h}
                  className="flex-1 flex flex-col justify-end items-center group relative h-full"
                >
                  <div
                    style={{ height: `${heightPct}%` }}
                    className={`w-full max-w-[5px] rounded-t transition-all duration-200 ${
                      mins > 0
                        ? 'bg-emerald-500 group-hover:bg-emerald-400'
                        : 'bg-[#343435] h-px'
                    }`}
                  />
                  {/* Hover tooltip */}
                  {mins > 0 && (
                    <div className="absolute -top-8 left-1/2 -translate-x-1/2 hidden group-hover:block bg-[#1e1e1f] border border-[#343435] text-white text-[9px] px-1.5 py-0.5 rounded font-mono whitespace-nowrap z-20 shadow-lg">
                      {String(h).padStart(2, '0')}:00 - {mins}m
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* X-axis labels */}
          <div className="flex justify-between text-[10px] text-neutral-600 px-0.5 font-mono">
            {TIME_LABELS.map(({ label }) => (
              <span key={label}>{label}</span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
