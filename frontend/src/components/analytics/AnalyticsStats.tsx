import { motion } from 'framer-motion';
import { Target, Zap, Activity } from 'lucide-react';

interface AnalyticsStatsProps {
  todayPomodoros: number;
  dailyGoal: number;
  completionRate: number;
  longestStreak: number;
  totalWorkHours: number;
}

export function AnalyticsStats({
  todayPomodoros,
  dailyGoal,
  completionRate,
  longestStreak,
  totalWorkHours,
}: AnalyticsStatsProps) {
  const item = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0 },
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-3 sm:gap-4 font-sans text-white">
      {/* Sessions Today & Goal */}
      <motion.div variants={item}>
        <div className="bg-[#0B0E14] border border-[#1E2430] rounded-2xl p-4 sm:p-6 shadow-sm space-y-3 sm:space-y-4 hover:border-[#2D3748] transition-colors">
          <div className="flex items-center justify-between">
            <div className="p-2 sm:p-2.5 bg-[#161B26] text-neutral-300 rounded-xl border border-[#232B3E]">
              <Target className="w-4 h-4 sm:w-5 sm:h-5" />
            </div>
            <span className="text-[11px] sm:text-xs font-semibold px-2.5 py-1 rounded-full border bg-[#161B26] text-neutral-300 border-[#232B3E]">
              {completionRate}% Goal
            </span>
          </div>
          <div>
            <div className="text-2xl sm:text-3xl font-bold font-mono text-white">
              {todayPomodoros}
            </div>
            <div className="text-xs text-neutral-400 font-medium flex items-center justify-between mt-1">
              <span>Sessions Today</span>
              <span className="font-semibold text-neutral-300">Goal: {dailyGoal}</span>
            </div>
          </div>
          <div className="w-full h-1.5 sm:h-2 bg-[#161B26] rounded-full overflow-hidden">
            <div
              className="h-full bg-neutral-300 transition-all duration-1000"
              style={{ width: `${Math.min(completionRate, 100)}%` }}
            />
          </div>
        </div>
      </motion.div>

      {/* Day Streak */}
      <motion.div variants={item}>
        <div className="bg-[#0B0E14] border border-[#1E2430] rounded-2xl p-4 sm:p-6 shadow-sm space-y-3 sm:space-y-4 hover:border-[#2D3748] transition-colors">
          <div className="flex items-center justify-between">
            <div className="p-2 sm:p-2.5 bg-[#161B26] text-neutral-300 rounded-xl border border-[#232B3E]">
              <Zap className="w-4 h-4 sm:w-5 sm:h-5" />
            </div>
            <span className="text-[11px] sm:text-xs font-semibold px-2.5 py-1 rounded-full bg-[#161B26] text-neutral-300 border border-[#232B3E]">
              Best Streak
            </span>
          </div>
          <div>
            <div className="text-2xl sm:text-3xl font-bold font-mono text-white">
              {longestStreak} <span className="text-xs sm:text-sm font-sans font-medium text-neutral-400">Days</span>
            </div>
            <div className="text-xs text-neutral-400 font-medium mt-1">Consecutive Activity</div>
          </div>
          <div className="w-full h-1.5 sm:h-2 bg-[#161B26] rounded-full overflow-hidden">
            <div
              className="h-full bg-neutral-300 transition-all duration-1000"
              style={{ width: `${Math.min((longestStreak / 30) * 100, 100)}%` }}
            />
          </div>
        </div>
      </motion.div>

      {/* Total Work Hours */}
      <motion.div variants={item}>
        <div className="bg-[#0B0E14] border border-[#1E2430] rounded-2xl p-4 sm:p-6 shadow-sm space-y-3 sm:space-y-4 hover:border-[#2D3748] transition-colors">
          <div className="flex items-center justify-between">
            <div className="p-2 sm:p-2.5 bg-[#161B26] text-neutral-300 rounded-xl border border-[#232B3E]">
              <Activity className="w-4 h-4 sm:w-5 sm:h-5" />
            </div>
            <span className="text-[11px] sm:text-xs font-semibold px-2.5 py-1 rounded-full bg-[#161B26] text-neutral-300 border border-[#232B3E]">
              Logged Time
            </span>
          </div>
          <div>
            <div className="text-2xl sm:text-3xl font-bold font-mono text-white">
              {totalWorkHours}<span className="text-xs sm:text-sm font-sans font-medium text-neutral-400">h</span>
            </div>
            <div className="text-xs text-neutral-400 font-medium mt-1">Total Work Hours</div>
          </div>
          <div className="w-full h-1.5 sm:h-2 bg-[#161B26] rounded-full overflow-hidden">
            <div
              className="h-full bg-neutral-300 transition-all duration-1000"
              style={{ width: '75%' }}
            />
          </div>
        </div>
      </motion.div>
    </div>
  );
}
