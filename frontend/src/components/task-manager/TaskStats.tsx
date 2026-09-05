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
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3 font-sans text-white">
      {/* Active Tasks Card */}
      <div className="bg-white/[0.02] border border-white/10 rounded-xl p-3.5 flex items-center justify-between">
      <div className="bg-white/[0.04] backdrop-blur-md border border-white/10 rounded-2xl p-4 flex items-center justify-between shadow-lg">
        <div>
          <p className="text-[11px] font-medium text-white/50">Active Tasks</p>
          <h3 className="text-xl font-extrabold text-white mt-0.5">{activeCount}</h3>
          <h3 className="text-2xl font-extrabold text-white mt-0.5">{activeCount}</h3>
        </div>
        <div className="p-2 text-white/60">
          <Target className="w-4 h-4" />
        <div className="p-2.5 rounded-xl bg-purple-500/10 text-purple-300 border border-purple-500/20">
          <Target className="w-5 h-5" />
        </div>
      </div>

      {/* Completed Tasks Card */}
      <div className="bg-white/[0.02] border border-white/10 rounded-xl p-3.5 flex items-center justify-between">
      <div className="bg-white/[0.04] backdrop-blur-md border border-white/10 rounded-2xl p-4 flex items-center justify-between shadow-lg">
        <div>
          <p className="text-[11px] font-medium text-white/50">Completed</p>
          <h3 className="text-xl font-extrabold text-white mt-0.5">{completedCount}</h3>
          <h3 className="text-2xl font-extrabold text-white mt-0.5">{completedCount}</h3>
        </div>
        <div className="p-2 text-white/60">
          <CheckCircle2 className="w-4 h-4" />
        <div className="p-2.5 rounded-xl bg-emerald-500/10 text-emerald-300 border border-emerald-500/20">
          <CheckCircle2 className="w-5 h-5" />
        </div>
      </div>

      {/* Sessions Progress Card */}
      <div className="bg-white/[0.02] border border-white/10 rounded-xl p-3.5 md:col-span-2 flex flex-col justify-between space-y-2">
      <div className="bg-white/[0.04] backdrop-blur-md border border-white/10 rounded-2xl p-4 md:col-span-2 flex flex-col justify-between space-y-2.5 shadow-lg">
        <div className="flex items-center justify-between text-xs">
          <div className="flex items-center gap-1.5 text-white/50 font-medium">
            <Trophy className="w-3.5 h-3.5 text-white/60" />
            <span>Pomodoro Progress</span>
          </div>
          <span className="font-mono text-white/80 text-[11px]">
            {finishedPomodoros} / {totalPomodoros} Sessions ({Math.round(progress)}%)
          </span>
        </div>

        <div className="h-1.5 w-full bg-white/10 rounded-full overflow-hidden">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${progress}%` }}
            transition={{ duration: 0.5, ease: 'easeOut' }}
            className="h-full bg-white rounded-full"
          />
        </div>
      </div>
    </div>
  );
}
