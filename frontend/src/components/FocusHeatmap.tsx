import { useState, useEffect, useMemo } from 'react';

import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Flame } from 'lucide-react';
import api from '../services/api';
import { format, subDays, eachDayOfInterval, startOfToday, isSameMonth, getDay } from 'date-fns';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';

import { useHistoryStore } from '@/store/useHistoryStore';

interface HeatmapData {
  date: string;
  count: number;
}

const CELL_SIZE = 14;
const CELL_GAP = 4;
const WEEKS_TO_SHOW = 52;

interface FocusHeatmapProps {
  variant?: 'dark' | 'light';
  userId?: string;
  colorScheme?: 'emerald' | 'purple';
  className?: string;
}

export function FocusHeatmap({
  variant = 'dark',
  userId,
  colorScheme = 'emerald',
  className = 'order-last lg:col-span-3',
}: FocusHeatmapProps) {
  const isLight = variant === 'light';
  const isPurple = colorScheme === 'purple';
  const [data, setData] = useState<HeatmapData[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const { sessions, clockEntries } = useHistoryStore();

  useEffect(() => {
    const fetchHeatmap = async () => {
      try {
        const url = userId ? `/analytics/heatmap?userId=${userId}` : '/analytics/heatmap';
        const { data } = await api.get(url);
        setData(data);
      } catch (error) {
        console.error('Failed to fetch heatmap data', error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchHeatmap();
  }, [userId]);

  // 1. Prepare Data Map - real backend data merged with local live sessions without double counting
  const dataMap = useMemo(() => {
    const map = new Map<string, number>();

    if (data.length > 0) {
      data.forEach((d) => map.set(d.date, d.count));

      // If user has recorded local sessions today since heatmap was fetched
      if (!userId) {
        const todayStr = format(new Date(), 'yyyy-MM-dd');
        const localTodayCount = sessions.filter(
          (s) =>
            s.startTime &&
            format(new Date(s.startTime), 'yyyy-MM-dd') === todayStr &&
            (s.type === 'pomodoro' || (s as any).type === 'focus')
        ).length;
        const currentCount = map.get(todayStr) || 0;
        if (localTodayCount > currentCount) {
          map.set(todayStr, localTodayCount);
        }
      }
    } else if (!userId) {
      // Offline / guest mode: aggregate directly from local historyStore
      sessions.forEach((s) => {
        if (s.startTime && (s.type === 'pomodoro' || (s as any).type === 'focus')) {
          const dStr = format(new Date(s.startTime), 'yyyy-MM-dd');
          map.set(dStr, (map.get(dStr) || 0) + 1);
        }
      });
      clockEntries.forEach((c) => {
        if (c.clockIn) {
          const dStr = format(new Date(c.clockIn), 'yyyy-MM-dd');
          map.set(dStr, (map.get(dStr) || 0) + 1);
        }
      });
    }

    return map;
  }, [data, userId, sessions, clockEntries]);

  const totalActiveDays = useMemo(() => {
    let count = 0;
    dataMap.forEach((val) => {
      if (val > 0) count++;
    });
    return count;
  }, [dataMap]);

  const totalFocusCount = useMemo(() => {
    let count = 0;
    dataMap.forEach((val) => {
      count += val;
    });
    return count;
  }, [dataMap]);

  const { weeks, monthLabels } = useMemo(() => {
    const today = startOfToday();
    const totalDays = WEEKS_TO_SHOW * 7;
    const startDate = subDays(today, totalDays);
    const gridStart = subDays(startDate, getDay(startDate));

    const days = eachDayOfInterval({ start: gridStart, end: today });

    const weeksArr: Date[][] = [];
    let currentWeek: Date[] = [];

    days.forEach((day) => {
      if (currentWeek.length === 7) {
        weeksArr.push(currentWeek);
        currentWeek = [];
      }
      currentWeek.push(day);
    });
    if (currentWeek.length > 0) weeksArr.push(currentWeek);

    const labels: { label: string; weekIndex: number }[] = [];
    weeksArr.forEach((week, index) => {
      const firstDay = week[0];
      if (index === 0 || !isSameMonth(firstDay, weeksArr[index - 1][0])) {
        if (index < weeksArr.length - 2) {
          labels.push({
            label: format(firstDay, 'MMM'),
            weekIndex: index,
          });
        }
      }
    });

    return { weeks: weeksArr, monthLabels: labels };
  }, []);

  // 3. Styling Logic - Theme-aware tiles
  const getIntensityClass = (count: number) => {
    if (isPurple) {
      if (count === 0) return 'bg-white/5 border border-white/5';
      if (count === 1) return 'bg-purple-900/60 border border-purple-800/40';
      if (count <= 3) return 'bg-purple-700 border border-purple-600/50 shadow-[0_0_8px_rgba(168,85,247,0.3)]';
      return 'bg-purple-500 border border-purple-400 shadow-[0_0_12px_rgba(192,132,252,0.6)]';
    }
    if (count === 0) return 'bg-white/5 border border-white/5';
    if (count === 1) return 'bg-emerald-500/20 border border-emerald-500/30';
    if (count <= 3) return 'bg-emerald-500/50 border border-emerald-500/60 shadow-[0_0_8px_rgba(16,185,129,0.3)]';
    return 'bg-emerald-400 border border-emerald-300 shadow-[0_0_12px_rgba(52,211,153,0.6)]';
  };

  if (isLoading) {
    return (
      <Card
        className={`${
          isLight
            ? 'bg-white border border-slate-200/80 shadow-2xs'
            : 'bg-[#0c0e14]/90 backdrop-blur-2xl border border-white/10 shadow-2xl'
        } ${className}`}
      >
        <CardContent className="h-48 flex items-center justify-center">
          <div className="flex flex-col gap-2 w-full max-w-md animate-pulse">
            <div className={`h-4 w-32 rounded mb-4 ${isLight ? 'bg-slate-200' : 'bg-white/10'}`} />
            <div className={`h-28 w-full rounded-lg ${isLight ? 'bg-slate-100' : 'bg-white/5'}`} />
          </div>
        </CardContent>
      </Card>
    );
  }

  const flameColorClass = isPurple
    ? 'text-purple-400 fill-purple-400/20'
    : isLight
      ? 'text-emerald-600 fill-emerald-500/20'
      : 'text-emerald-400 fill-emerald-400/20';

  const activeBadgeClass = isPurple
    ? 'bg-purple-500/10 text-purple-300 border-purple-500/25'
    : isLight
      ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
      : 'bg-emerald-500/10 text-emerald-300 border-emerald-500/25';

  return (
    <Card
      className={`${
        isLight
          ? 'bg-white border border-slate-200/80 shadow-2xs font-sans text-slate-900'
          : 'bg-[#0c0e14]/35 backdrop-blur-2xl border border-white/20 shadow-2xl font-sans text-white'
      } ${className}`}
    >
      <CardHeader className={`p-4 sm:p-6 pb-4 border-b ${isLight ? 'border-slate-100' : 'border-white/10'}`}>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className={`flex items-center gap-2 text-base font-bold ${isLight ? 'text-slate-900' : 'text-white'}`}>
              <Flame className={`h-5 w-5 ${flameColorClass}`} />
              Consistency
            </CardTitle>
            <p className={`text-xs font-normal mt-1 pl-7 ${isLight ? 'text-slate-500 font-medium' : 'text-white/50'}`}>
              Your focus history over the last year
            </p>
          </div>

          {/* Stats & Modern Legend */}
          <div className="flex items-center gap-3">
            <div className="hidden sm:flex items-center gap-3 text-xs font-semibold">
              <span className={`px-2.5 py-1 rounded-full border ${activeBadgeClass}`}>
                <strong>{totalActiveDays}</strong> Active Days
              </span>
              <span className={`px-2.5 py-1 rounded-full border ${isLight ? 'bg-slate-100 text-slate-700 border-slate-200' : 'bg-white/5 text-white/80 border-white/10'}`}>
                <strong>{totalFocusCount}</strong> Sessions Logged
              </span>
            </div>

            {/* Modern Legend */}
            <div className={`flex items-center gap-2 text-[10px] px-3 py-1.5 rounded-full border ${isLight ? 'text-slate-500 bg-slate-50 border-slate-200' : 'text-white/60 bg-white/5 border-white/10'}`}>
              <span>Less</span>
              <div className={`w-2.5 h-2.5 rounded-[2px] ${getIntensityClass(0)}`} />
              <div className={`w-2.5 h-2.5 rounded-[2px] ${getIntensityClass(1)}`} />
              <div className={`w-2.5 h-2.5 rounded-[2px] ${getIntensityClass(3)}`} />
              <div className={`w-2.5 h-2.5 rounded-[2px] ${getIntensityClass(10)}`} />
              <span>More</span>
            </div>
          </div>
        </div>
      </CardHeader>

      <CardContent className="p-4 sm:p-6 pt-6 overflow-hidden">
        <div className="flex gap-4">
          {/* Fixed Day Labels */}
          <div className={`flex flex-col justify-between pt-[23px] pb-[6px] text-[10px] font-medium h-[126px] ${isLight ? 'text-slate-400' : 'text-white/40'}`}>
            <span>Mon</span>
            <span>Wed</span>
            <span>Fri</span>
          </div>

          {/* Scrollable Grid */}
          <div className="flex-1 overflow-x-auto pb-2 scrollbar-hide">
            <div className="flex flex-col gap-1 min-w-max">
              {/* Month Labels Layer */}
              <div className={`relative h-6 w-full text-[11px] font-medium ${isLight ? 'text-slate-400' : 'text-white/50'}`}>
                {monthLabels.map((m, i) => (
                  <span
                    key={i}
                    className="absolute transform transition-colors hover:text-white cursor-default whitespace-nowrap"
                    style={{
                      left: `${m.weekIndex * (CELL_SIZE + CELL_GAP)}px`,
                    }}
                  >
                    {m.label}
                  </span>
                ))}
              </div>

              {/* The Grid */}
              <div className="flex" style={{ gap: `${CELL_GAP}px` }}>
                {weeks.map((week, wIndex) => (
                  <div key={wIndex} className="flex flex-col" style={{ gap: `${CELL_GAP}px` }}>
                    {week.map((day) => {
                      const dateStr = format(day, 'yyyy-MM-dd');
                      const count = dataMap.get(dateStr) || 0;

                      return (
                        <TooltipProvider key={dateStr}>
                          <Tooltip delayDuration={0}>
                            <TooltipTrigger asChild>
                              <div
                                style={{ width: CELL_SIZE, height: CELL_SIZE }}
                                className={`rounded-[3px] transition-all duration-300 hover:scale-125 hover:z-10 ${getIntensityClass(count)}`}
                              />
                            </TooltipTrigger>
                            <TooltipContent
                              side="top"
                              className="bg-[#141417] border-white/10 text-white text-xs py-1 px-2 shadow-xl"
                            >
                              <span className={`font-bold ${isPurple ? 'text-purple-400' : 'text-emerald-400'}`}>
                                {count} sessions
                              </span>
                              <span className="text-white/60">
                                {' '}
                                on {format(day, 'MMM do')}
                              </span>
                            </TooltipContent>
                          </Tooltip>
                        </TooltipProvider>
                      );
                    })}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
