import { motion } from 'framer-motion';
import { Target, Clock, Flame, CheckCircle2 } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';

interface StatsOverviewProps {
  todayPomodoros: number;
  todayMinutes: number;
  dailyGoal: number;
  pomodoroDuration: number;
  currentStreak: number;
  completedToday: number;
  totalTasks: number;
}

export function StatsOverview({
  todayPomodoros,
  todayMinutes,
  dailyGoal,
  pomodoroDuration,
  currentStreak,
  completedToday,
  totalTasks,
}: StatsOverviewProps) {
  const progressPercentage = dailyGoal > 0 ? Math.min((todayPomodoros / dailyGoal) * 100, 100) : 0;

  const stats = [
    {
      title: "Today's Focus",
      value: todayPomodoros,
      label: 'sessions',
      sub: `Goal: ${dailyGoal}`,
      icon: Target,
      color: 'text-gray-500',
      bg: 'bg-gray-500/10',
      progress: progressPercentage,
    },
    {
      title: 'Time Focused',
      value: (todayMinutes / 60).toFixed(1),
      label: 'hours',
      sub: 'Total today',
      icon: Clock,
      color: 'text-gray-500',
      bg: 'bg-gray-500/10',
      progress: Math.min((todayMinutes / (dailyGoal * pomodoroDuration)) * 100, 100),
    },
    {
      title: 'Current Streak',
      value: currentStreak,
      label: 'days',
      sub: 'Keep it up!',
      icon: Flame,
      color: 'text-gray-500',
      bg: 'bg-gray-500/10',
      progress: Math.min(currentStreak * 10, 100),
    },
    {
      title: 'Tasks Completed',
      value: completedToday,
      label: 'tasks',
      sub: 'Great work!',
      icon: CheckCircle2,
      color: 'text-gray-500',
      bg: 'bg-gray-500/10',
      progress: totalTasks > 0 ? (completedToday / totalTasks) * 100 : 0,
    },
  ];

  return (
    <motion.div
      variants={{
        hidden: { y: 20, opacity: 0 },
        show: { y: 0, opacity: 1, transition: { type: 'spring', stiffness: 300, damping: 24 } },
      }}
      className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6"
    >
      {stats.map((stat, idx) => (
        <motion.div key={idx} transition={{ type: 'spring', stiffness: 300, damping: 24 }}>
          <Card className="bg-[#1e1e1f] border border-[#343435] transition-all duration-300 h-full overflow-hidden relative shadow-sm">
            <CardHeader className="flex flex-row items-center justify-between pb-2 sm:pb-4 space-y-0 relative z-10 px-3.5 sm:px-6 pt-3.5 sm:pt-6">
              <CardTitle className="text-xs sm:text-sm font-semibold text-neutral-400 uppercase tracking-wider truncate mr-1">
                {stat.title}
              </CardTitle>
              <div className="p-1.5 sm:p-2.5 rounded-xl bg-[#282829] border border-[#343435] shrink-0">
                <stat.icon className={`h-4 w-4 sm:h-5 sm:w-5 ${stat.color}`} />
              </div>
            </CardHeader>
            <CardContent className="relative z-10 px-3.5 sm:px-6 pb-3.5 sm:pb-6">
              <div className="flex items-baseline gap-1.5 sm:gap-2 mb-2 sm:mb-4">
                <span className="text-2xl sm:text-4xl md:text-5xl font-black tracking-tighter text-foreground">
                  {stat.value}
                </span>
                <span className="text-xs sm:text-sm text-muted-foreground font-medium uppercase truncate">
                  {stat.label}
                </span>
              </div>
              <div className="space-y-1.5 sm:space-y-2.5">
                <Progress
                  value={stat.progress || 0}
                  className="h-1.5 sm:h-2 bg-muted/50 rounded-full"
                  indicatorClassName={`${stat.color.replace('text-', 'bg-')} shadow-[0_0_10px_currentColor]`}
                />
                <p className="text-[10px] sm:text-xs text-muted-foreground text-right font-medium opacity-80 truncate">
                  {stat.sub}
                </p>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      ))}
    </motion.div>
  );
}
