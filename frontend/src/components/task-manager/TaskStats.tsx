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
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 font-sans text-white">
      {/* Active Tasks Card */}
      <div className="bg-[#0b0b0d] border border-white/10 rounded-2xl p-5 shadow-xl flex items-center justify-between">
        <div className="space-y-1">
          <p className="text-[11px] font-bold text-white/50 uppercase tracking-wider">
            Active Tasks
          </p>
          <h3 className="text-3xl font-extrabold text-white">{activeCount}</h3>
        </div>
        <div className="p-3 bg-purple-500/20 text-purple-300 rounded-xl border border-purple-500/30">
          <Target className="w-5 h-5" />
        </div>
      </div>

      {/* Completed Tasks Card */}
      <div className="bg-[#0b0b0d] border border-white/10 rounded-2xl p-5 shadow-xl flex items-center justify-between">
        <div className="space-y-1">
          <p className="text-[11px] font-bold text-white/50 uppercase tracking-wider">
            Completed
          </p>
          <h3 className="text-3xl font-extrabold text-white">{completedCount}</h3>
        </div>
        <div className="p-3 bg-emerald-500/20 text-emerald-400 rounded-xl border border-emerald-500/30">
          <CheckCircle2 className="w-5 h-5" />
        </div>
      </div>

      {/* Productivity Velocity Card */}
      <div className="bg-[#0b0b0d] border border-white/10 rounded-2xl p-5 shadow-xl md:col-span-2 flex flex-col justify-between space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Trophy className="w-4 h-4 text-emerald-400" />
            <span className="text-[11px] font-bold text-white/50 uppercase tracking-wider">
              Productivity Velocity
            </span>
          </div>
          <span className="text-xs font-bold font-mono text-emerald-400">
            {finishedPomodoros} / {totalPomodoros} Sessions ({Math.round(progress)}%)
          </span>
        </div>

        <div className="h-2 w-full bg-white/10 rounded-full overflow-hidden">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${progress}%` }}
            transition={{ duration: 1, ease: 'easeOut' }}
            className="h-full bg-emerald-500 rounded-full shadow-xs"
          />
        </div>
      </div>
    </div>
  );
}
