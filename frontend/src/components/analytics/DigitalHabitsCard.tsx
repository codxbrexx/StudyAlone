import { useMemo } from 'react';
import { Globe, Zap, TrendingUp, Clock } from 'lucide-react';
import type { PomodoroSession } from '@/store/useHistoryStore';

interface DigitalHabitsCardProps {
  sessions: PomodoroSession[];
}

/** Format an hour (0-23) into a human-readable label. */
function formatHourLabel(hour: number): string {
  if (hour === 0) return '12 AM';
  if (hour < 12) return `${hour} AM`;
  if (hour === 12) return '12 PM';
  return `${hour - 12} PM`;
}

export function DigitalHabitsCard({ sessions }: DigitalHabitsCardProps) {
  const stats = useMemo(() => {
    const focusSessions = sessions.filter((s) => s.type === 'pomodoro');
    const allSessions = sessions;

    const totalFocusSec = focusSessions.reduce(
      (acc, s) => acc + (s.duration || 0),
      0
    );
    const totalAllSec = allSessions.reduce(
      (acc, s) => acc + (s.duration || 0),
      0
    );

    const focusEfficiency =
      totalAllSec > 0 ? Math.round((totalFocusSec / totalAllSec) * 100) : 0;

    // Hour bucket with most cumulative focus minutes
    const hourBuckets = Array(24).fill(0) as number[];
    focusSessions.forEach((s) => {
      const h = new Date(s.startTime).getHours();
      hourBuckets[h] += Math.round((s.duration || 0) / 60);
    });
    const topHour = hourBuckets.indexOf(Math.max(...hourBuckets));
    const topHourMins = hourBuckets[topHour];

    const avgSessionMins =
      focusSessions.length > 0
        ? Math.round(totalFocusSec / 60 / focusSessions.length)
        : 0;

    return { focusEfficiency, topHour, topHourMins, avgSessionMins, focusSessions: focusSessions.length };
  }, [sessions]);

  return (
    <div className="bg-[#0B0E14] border border-[#1E2430] rounded-2xl p-5 shadow-sm space-y-4 font-sans text-white">
      {/* Header */}
      <div className="flex items-center gap-2 border-b border-[#1E2430] pb-3">
        <div className="p-2 rounded-xl bg-[#161B26] text-neutral-300 border border-[#232B3E]">
          <Globe className="w-4 h-4" />
        </div>
        <div>
          <h3 className="text-sm font-bold text-white">Digital Habits</h3>
          <p className="text-[11px] text-neutral-400 font-medium">
            Focus patterns from your session history
          </p>
        </div>
      </div>

      {/* Metrics */}
      <div className="grid grid-cols-3 gap-3">
        <div className="bg-[#0D1117] border border-[#1E2430] rounded-xl p-3 space-y-1 hover:border-[#2D3748] transition-colors">
          <div className="flex items-center gap-1.5 text-emerald-400">
            <TrendingUp className="w-3.5 h-3.5" />
            <span className="text-[10px] font-bold uppercase tracking-wider">Efficiency</span>
          </div>
          <div className="text-2xl font-black font-mono text-white">
            {stats.focusEfficiency}
            <span className="text-xs font-sans font-medium text-neutral-400">%</span>
          </div>
          <div className="text-[10px] text-neutral-500">Focus vs total time</div>
        </div>

        <div className="bg-[#0D1117] border border-[#1E2430] rounded-xl p-3 space-y-1 hover:border-[#2D3748] transition-colors">
          <div className="flex items-center gap-1.5 text-amber-400">
            <Zap className="w-3.5 h-3.5" />
            <span className="text-[10px] font-bold uppercase tracking-wider">Peak Hour</span>
          </div>
          <div className="text-lg font-black font-mono text-white leading-tight">
            {stats.topHourMins > 0 ? formatHourLabel(stats.topHour) : '--'}
          </div>
          <div className="text-[10px] text-neutral-500">
            {stats.topHourMins > 0 ? `${stats.topHourMins}m logged` : 'No data yet'}
          </div>
        </div>

        <div className="bg-[#0D1117] border border-[#1E2430] rounded-xl p-3 space-y-1 hover:border-[#2D3748] transition-colors">
          <div className="flex items-center gap-1.5 text-sky-400">
            <Clock className="w-3.5 h-3.5" />
            <span className="text-[10px] font-bold uppercase tracking-wider">Avg Session</span>
          </div>
          <div className="text-2xl font-black font-mono text-white">
            {stats.avgSessionMins}
            <span className="text-xs font-sans font-medium text-neutral-400">m</span>
          </div>
          <div className="text-[10px] text-neutral-500">
            {stats.focusSessions} sessions total
          </div>
        </div>
      </div>

      {/* Extension CTA */}
      <div className="flex items-center justify-between pt-1 border-t border-[#1E2430]">
        <div className="space-y-0.5">
          <p className="text-xs font-semibold text-neutral-300">Companion Extension</p>
          <p className="text-[10px] text-neutral-500">
            Auto-track browser tabs and block distractions
          </p>
        </div>
        <a
          id="digital-habits-install-extension"
          href="https://chromewebstore.google.com"
          target="_blank"
          rel="noopener noreferrer"
          className="bg-[#161B26] hover:bg-[#202736] border border-[#232B3E] hover:border-[#2D3748] text-neutral-300 text-[10px] font-bold px-3 py-1.5 rounded-lg transition-all shrink-0 cursor-pointer"
        >
          Install
        </a>
      </div>
    </div>
  );
}
