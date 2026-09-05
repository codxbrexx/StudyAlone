import { motion } from 'framer-motion';
import { CalendarIcon } from 'lucide-react';
import { CalendarView } from './calendar/CalendarView';

export function Calendar() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-7xl mx-auto space-y-6 p-4 md:p-6 pb-24 font-sans text-white"
      className="max-w-7xl mx-auto space-y-6 pt-4 sm:pt-6 p-4 md:p-6 pb-24 font-sans text-white"
    >
      {/* Hero Header Card */}
      <div className="bg-[#0b0b0d] border border-white/10 rounded-2xl p-6 sm:p-8 shadow-2xl flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
      <div className="bg-[#0c0e14]/35 backdrop-blur-2xl border border-white/20 rounded-2xl p-6 sm:p-8 shadow-2xl flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-xs font-bold">
            <CalendarIcon className="w-3.5 h-3.5" />
            <span>Schedule & Milestones</span>
          </div>
          <h1 className="text-2xl font-extrabold tracking-tight text-white">
            Interactive Focus Calendar
          </h1>
          <p className="text-xs text-white/50 font-medium max-w-xl">
            Plan study sprints, track task deadlines, schedule deep work blocks, and earn XP towards gamification ranks.
          </p>
        </div>

        <div className="flex items-center gap-2 bg-white/5 border border-white/10 px-4 py-2 rounded-xl text-xs font-bold text-white/80">
          <span>Gamified Deep Work Planner</span>
        </div>
      </div>

      {/* Main Unified Calendar Engine */}
      <CalendarView />
    </motion.div>
  );
}
