import { useState, useEffect, useMemo, useRef } from 'react';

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
  userId,
  className = 'order-last lg:col-span-3',
}: FocusHeatmapProps) {
  const [data, setData] = useState<HeatmapData[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const { sessions, clockEntries } = useHistoryStore();

  useEffect(() => {
    const isGuest = localStorage.getItem('isGuest') === 'true';
    if (isGuest && !userId) {
      setIsLoading(false);
      return;
    }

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

  // Default scroll to the rightmost edge so the most recent weeks and today are visible immediately
  useEffect(() => {
    if (!isLoading && scrollContainerRef.current) {
      const container = scrollContainerRef.current;
      const scrollToRight = () => {
        if (container) {
          container.scrollLeft = container.scrollWidth;
        }
      };

      scrollToRight();
      const raf = requestAnimationFrame(scrollToRight);
      const timer = setTimeout(scrollToRight, 60);

      return () => {
        cancelAnimationFrame(raf);
        clearTimeout(timer);
      };
    }
  }, [isLoading]);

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

  // 3. Styling Logic - GitHub-Style Solid Green Color Scale
  const getIntensityClass = (count: number) => {
    if (count === 0) return 'bg-[#161B22] border border-[#21262D]';
    if (count === 1) return 'bg-[#0E4429] border border-[#006D32]';
    if (count <= 3) return 'bg-[#006D32] border border-[#26A641]';
    if (count <= 6) return 'bg-[#26A641] border border-[#39D353]';
    return 'bg-[#39D353] border border-[#56F070]';
  };

  if (isLoading) {
    return (
      <Card
        className={`bg-[#0B0E14] border border-[#1E2430] shadow-sm ${className}`}
      >
        <CardContent className="h-48 flex items-center justify-center">
          <div className="flex flex-col gap-2 w-full max-w-md animate-pulse">
            <div className="h-4 w-32 rounded mb-4 bg-[#161B26]" />
            <div className="h-28 w-full rounded-lg bg-[#161B26]" />
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card
      className={`bg-[#0B0E14] border border-[#1E2430] shadow-sm font-sans text-white ${className}`}
    >
      <CardHeader className="p-4 sm:p-6 pb-4 border-b border-[#1E2430]">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <CardTitle className="flex items-center gap-2 text-base font-bold text-white">
              <Flame className="h-5 w-5 text-[#39D353] fill-[#39D353]/20" />
              Consistency
            </CardTitle>
            <p className="text-xs font-normal mt-1 pl-7 text-neutral-400">
              Your focus history over the last year
            </p>
          </div>

          {/* Stats & Modern Legend */}
          <div className="flex items-center gap-3">
            <div className="hidden sm:flex items-center gap-3 text-xs font-semibold">
              <span className="px-2.5 py-1 rounded-full border bg-[#161B26] text-neutral-300 border-[#232B3E]">
                <strong className="text-white">{totalActiveDays}</strong> Active Days
              </span>
              <span className="px-2.5 py-1 rounded-full border bg-[#161B26] text-neutral-300 border-[#232B3E]">
                <strong className="text-white">{totalFocusCount}</strong> Sessions Logged
              </span>
            </div>

            {/* Modern Legend */}
            <div className="flex items-center gap-2 text-[10px] px-3 py-1.5 rounded-full border bg-[#161B26] text-neutral-400 border-[#232B3E]">
              <span>Less</span>
              <div className={`w-2.5 h-2.5 rounded-[2px] ${getIntensityClass(0)}`} />
              <div className={`w-2.5 h-2.5 rounded-[2px] ${getIntensityClass(1)}`} />
              <div className={`w-2.5 h-2.5 rounded-[2px] ${getIntensityClass(2)}`} />
              <div className={`w-2.5 h-2.5 rounded-[2px] ${getIntensityClass(4)}`} />
              <div className={`w-2.5 h-2.5 rounded-[2px] ${getIntensityClass(7)}`} />
              <span>More</span>
            </div>
          </div>
        </div>
      </CardHeader>

      <CardContent className="p-4 sm:p-6 pt-6 overflow-hidden">
        <div className="flex gap-4">
          {/* Fixed Day Labels */}
          <div className="flex flex-col justify-between pt-[23px] pb-[6px] text-[10px] font-medium h-[126px] text-neutral-500">
            <span>Mon</span>
            <span>Wed</span>
            <span>Fri</span>
          </div>

          {/* Scrollable Grid */}
          <div
            ref={scrollContainerRef}
            className="flex-1 overflow-x-auto pb-2 custom-scrollbar"
          >
            <div className="flex flex-col gap-1 min-w-max">
              {/* Month Labels Layer */}
              <div className="relative h-6 w-full text-[11px] font-medium text-neutral-400">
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
                                className={`rounded-[3px] transition-all duration-200 hover:scale-125 hover:z-10 ${getIntensityClass(count)}`}
                              />
                            </TooltipTrigger>
                            <TooltipContent
                              side="top"
                              className="bg-[#161B26] border-[#232B3E] text-white text-xs py-1 px-2.5 shadow-xl font-sans"
                            >
                              <span className="font-bold text-[#39D353]">
                                {count} sessions
                              </span>
                              <span className="text-neutral-400">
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
