import { useEffect } from 'react';
import { useTimerStore } from '@/store/useTimerStore';
import { useAuth } from '@/context/AuthContext';
import { Flame, Play, Pause } from 'lucide-react';

/** Formats seconds into MM:SS */
const fmt = (secs: number) => {
  const m = Math.floor(Math.abs(secs) / 60);
  const s = Math.abs(secs) % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
};

const MODE_LABEL: Record<string, string> = {
  pomodoro: 'Focus',
  'short-break': 'Short Break',
  'long-break': 'Long Break',
  stopwatch: 'Stopwatch',
};

const MODE_COLOR: Record<string, string> = {
  pomodoro: 'text-white',
  'short-break': 'text-white/70',
  'long-break': 'text-white/70',
  stopwatch: 'text-white/80',
};

export function FocusWidgetPage() {
  const { timeLeft, isActive, totalDuration, mode, toggleTimer, tick } = useTimerStore();
  const { user } = useAuth();

  // Run the timer tick if active
  useEffect(() => {
    if (!isActive) return;
    const id = setInterval(() => tick(), 1000);
    return () => clearInterval(id);
  }, [isActive, tick]);

  const progress = totalDuration > 0 ? (timeLeft / totalDuration) : 0;
  const circumference = 2 * Math.PI * 120;
  const offset = circumference * (1 - Math.min(1, Math.max(0, progress)));

  const streak = user?.currentStreak ?? 0;
  const modeLabel = MODE_LABEL[mode] ?? 'Focus';
  const modeTextColor = MODE_COLOR[mode] ?? 'text-white';

  return (
    <div
      className="min-h-screen min-h-dvh w-full flex flex-col items-center justify-center bg-[#1e1e1f] select-none"
      style={{ fontFamily: "'Inter', sans-serif" }}
    >
      {/* App Label */}
      <p className="text-white/30 text-xs tracking-[0.25em] uppercase font-medium mb-10">
        StudyAlone
      </p>

      {/* Mode label */}
      <p className={`text-sm font-semibold tracking-widest uppercase mb-6 ${modeTextColor} opacity-80`}>
        {modeLabel}
      </p>

      {/* Circular countdown ring */}
      <div className="relative flex items-center justify-center mb-8">
        <svg
          width="280"
          height="280"
          viewBox="0 0 280 280"
          className="-rotate-90"
          aria-hidden
        >
          {/* Track */}
          <circle
            cx="140"
            cy="140"
            r="120"
            fill="none"
            stroke="rgba(255,255,255,0.07)"
            strokeWidth="6"
          />
          {/* Progress arc */}
          <circle
            cx="140"
            cy="140"
            r="120"
            fill="none"
            stroke="rgba(255,255,255,0.85)"
            strokeWidth="6"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            style={{ transition: 'stroke-dashoffset 1s linear' }}
          />
        </svg>

        {/* Countdown digits */}
        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
          <span
            className="text-white font-bold tracking-tight leading-none tabular-nums"
            style={{ fontSize: '4rem' }}
          >
            {fmt(timeLeft)}
          </span>
        </div>
      </div>

      {/* Start / Pause button */}
      <button
        id="widget-toggle-btn"
        onClick={toggleTimer}
        className={`
          flex items-center gap-2 px-8 py-3.5 rounded-full text-sm font-semibold
          transition-all duration-200 active:scale-95
          ${isActive
            ? 'bg-white/10 hover:bg-white/15 text-white border border-white/20'
            : 'bg-white hover:bg-white/90 text-black shadow-lg'
          }
        `}
      >
        {isActive ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
        {isActive ? 'Pause' : 'Start Focus'}
      </button>

      {/* Streak badge */}
      {streak > 0 && (
        <div className="mt-8 flex items-center gap-1.5 bg-white/[0.05] border border-white/10 rounded-full px-4 py-1.5">
          <Flame className="w-3.5 h-3.5 text-white/70" />
          <span className="text-white/60 text-xs font-medium">
            {streak} day streak
          </span>
        </div>
      )}

      {/* PWA hint */}
      <p className="absolute bottom-6 text-white/20 text-[11px] tracking-wide px-4 text-center">
        Add to Home Screen for a native widget experience
      </p>
    </div>
  );
}
