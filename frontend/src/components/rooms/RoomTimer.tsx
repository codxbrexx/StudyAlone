import { Play, Pause, RotateCcw, Flame, Zap, ShieldCheck } from 'lucide-react';
import { useRoomStore } from '@/store/useRoomStore';
import { useAuth } from '@/context/AuthContext';

export function RoomTimer() {
  const { timer, startRoomTimer, pauseRoomTimer, activeRoom } = useRoomStore();
  const { user } = useAuth();

  const isHost = activeRoom?.host?._id === user?._id || (activeRoom?.host as any) === user?._id;

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const progressPercent = Math.max(
    0,
    Math.min(100, ((timer.totalDuration - timer.timeLeft) / timer.totalDuration) * 100)
  );

  // SVG parameters matching TimerDisplay
  const r = 44;
  const circumference = 2 * Math.PI * r;
  const offset = circumference * (1 - progressPercent / 100);

  return (
    <div className="relative flex flex-col items-center justify-center p-5 sm:p-6 bg-[#141417] border border-white/10 rounded-2xl shadow-xl space-y-4 overflow-hidden text-white font-sans">
      {/* Top Mode & Live Sync Badges */}
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-1.5 px-3 py-1 rounded-full border border-white/10 bg-white/5 text-neutral-300 text-[11px] font-bold uppercase tracking-wider">
          <Flame className="w-3.5 h-3.5 text-neutral-400" />
          <span>{timer.mode} Session</span>
        </div>

        <div className="flex items-center gap-1.5 px-3 py-1 rounded-full border border-white/10 bg-white/5 text-neutral-300 text-[11px] font-bold">
          <span className="w-2 h-2 rounded-full bg-white/70" />
          <span>Synced Live</span>
        </div>
      </div>

      {/* Perfectly Proportioned Compact Circular Timer */}
      <div className="relative flex items-center justify-center w-48 h-48 sm:w-56 sm:h-56">
        <svg className="absolute inset-0 w-full h-full -rotate-90" viewBox="0 0 100 100">
          {/* Background Track */}
          <circle
            cx="50"
            cy="50"
            r={r}
            stroke="rgba(255, 255, 255, 0.08)"
            strokeWidth="5"
            fill="none"
          />
          {/* Progress Ring */}
          <circle
            cx="50"
            cy="50"
            r={r}
            stroke="#FFFFFF"
            strokeWidth="5"
            fill="none"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            strokeLinecap="round"
            style={{ filter: 'drop-shadow(0 0 4px rgba(255, 255, 255, 0.3))' }}
            className="transition-all duration-500 ease-linear"
          />
        </svg>

        {/* Inner Text Display */}
        <div className="relative z-10 flex flex-col items-center justify-center select-none">
          <span className="font-mono text-3xl sm:text-4xl font-extrabold tracking-tight tabular-nums text-white leading-none">
            {formatTime(timer.timeLeft)}
          </span>
          <span className="text-[10px] font-extrabold uppercase tracking-[0.2em] text-neutral-400 mt-1.5">
            {timer.isActive ? 'FOCUSING' : 'PAUSED'}
          </span>
        </div>
      </div>

      {/* XP Bonus Banner */}
      <div className="flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-white/5 border border-white/10 text-neutral-300 text-xs font-semibold">
        <Zap className="w-3.5 h-3.5 text-neutral-400" />
        <span>Co-working Bonus: Earn +15 XP on session complete</span>
      </div>

      {/* Control Buttons */}
      <div className="flex items-center gap-2.5 pt-1">
        {isHost ? (
          <>
            {timer.isActive ? (
              <button
                onClick={pauseRoomTimer}
                className="bg-white/10 border border-white/15 hover:bg-white/20 text-white font-bold px-5 py-2 rounded-xl text-xs flex items-center gap-2 cursor-pointer transition-colors"
              >
                <Pause className="w-3.5 h-3.5 fill-current" />
                <span>Pause Session</span>
              </button>
            ) : (
              <button
                onClick={() => startRoomTimer(25)}
                className="bg-white text-slate-900 hover:bg-white/90 font-bold px-5 py-2 rounded-xl text-xs flex items-center gap-2 cursor-pointer transition-colors"
              >
                <Play className="w-3.5 h-3.5 fill-current" />
                <span>{timer.timeLeft === timer.totalDuration ? 'Start Focus Session' : 'Resume Session'}</span>
              </button>
            )}

            <button
              onClick={() => startRoomTimer(25)}
              title="Reset Timer to 25m"
              className="bg-white/5 border border-white/10 hover:bg-white/10 text-white p-2 rounded-xl text-xs cursor-pointer transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </>
        ) : (
          <div className="flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-white/5 text-neutral-400 text-xs font-semibold border border-white/10">
            <ShieldCheck className="w-3.5 h-3.5 text-neutral-400" />
            <span>Host controls room timer parameters</span>
          </div>
        )}
      </div>
    </div>
  );
}
