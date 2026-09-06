import { Target, CheckCircle2, Trophy } from 'lucide-react';
import { motion } from 'framer-motion';

interface TaskStatsProps {
  activeCount: number;
  completedCount: number;
  progress: number;
  finishedPomodoros: number;
  totalPomodoros: number;
}

export function TaskStats({
  activeCount,
  completedCount,
  progress,
  finishedPomodoros,
  totalPomodoros,
}: TaskStatsProps) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 font-sans text-white">
      {/* Active Tasks Card */}
      <div className="bg-[#0c0e14]/35 backdrop-blur-2xl border border-white/20 rounded-2xl p-4 flex items-center justify-between shadow-xl">
        <div>
          <p className="text-[11px] font-semibold text-white/50 uppercase tracking-wider">Active Tasks</p>
          <div className="flex items-baseline gap-2 mt-0.5">
            <h3 className="text-2xl font-extrabold text-white font-mono">{activeCount}</h3>
            <span className="text-[11px] text-white/40 font-medium">to complete</span>
          </div>
        </div>
        <div className="w-10 h-10 rounded-xl bg-purple-500/15 text-purple-300 border border-purple-500/30 flex items-center justify-center shrink-0">
          <Target className="w-5 h-5" />
        </div>
      </div>

      {/* Completed Tasks Card */}
      <div className="bg-[#0c0e14]/35 backdrop-blur-2xl border border-white/20 rounded-2xl p-4 flex items-center justify-between shadow-xl">
        <div>
          <p className="text-[11px] font-semibold text-white/50 uppercase tracking-wider">Completed</p>
          <div className="flex items-baseline gap-2 mt-0.5">
            <h3 className="text-2xl font-extrabold text-white font-mono">{completedCount}</h3>
            <span className="text-[11px] text-emerald-400/80 font-medium">done</span>
          </div>
        </div>
        <div className="w-10 h-10 rounded-xl bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 flex items-center justify-center shrink-0">
          <CheckCircle2 className="w-5 h-5" />
        </div>
      </div>

      {/* Sessions Progress Card */}
      <div className="bg-[#0c0e14]/35 backdrop-blur-2xl border border-white/20 rounded-2xl p-4 flex flex-col justify-between space-y-2 shadow-xl">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5 text-white/50 text-[11px] font-semibold uppercase tracking-wider">
            <Trophy className="w-3.5 h-3.5 text-amber-400" />
            <span>Focus Progress</span>
          </div>
          <span className="font-mono text-white text-xs font-bold">
            {Math.round(progress)}%
          </span>
        </div>

        <div className="h-2 w-full bg-white/10 rounded-full overflow-hidden">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${Math.min(progress, 100)}%` }}
            transition={{ duration: 0.5, ease: 'easeOut' }}
            className="h-full bg-gradient-to-r from-purple-500 to-emerald-400 rounded-full"
          />
        </div>

        <div className="flex items-center justify-between text-[11px] text-white/40 font-mono">
          <span>{finishedPomodoros} of {totalPomodoros} sessions</span>
          <span>{totalPomodoros > 0 ? `${totalPomodoros - finishedPomodoros} left` : '0 left'}</span>
        </div>
      </div>
    </div>
  );
}
