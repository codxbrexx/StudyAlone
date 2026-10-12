import React, { useState, useEffect, useMemo } from 'react';
import { ModalShell } from './ModalShell';
import { Card, CardContent, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  Clock,
  Calendar,
  ChevronLeft,
  ChevronRight,
  LogIn,
  LogOut,
  Pause,
  ShieldCheck,
  CheckCircle2,
} from 'lucide-react';
import { toast } from 'sonner';
import { useHistoryStore } from '@/store/useHistoryStore';

interface ClockInOutModalProps {
  isOpen: boolean;
  onClose: () => void;
  isClockedIn?: boolean;
  onToggleClockIn?: () => void;
}

export const ClockInOutModal: React.FC<ClockInOutModalProps> = ({
  isOpen,
  onClose,
  isClockedIn: propIsClockedIn,
  onToggleClockIn,
}) => {
  const { clockEntries, addClockEntry, updateClockEntry, fetchHistory } = useHistoryStore();
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [currentTime, setCurrentTime] = useState<Date>(new Date());

  useEffect(() => {
    if (isOpen) {
      fetchHistory();
    }
  }, [isOpen, fetchHistory]);

  // Keep a 1-second interval for real-time timer calculations
  useEffect(() => {
    if (!isOpen) return;
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, [isOpen]);

  const todayStr = useMemo(() => new Date().toLocaleDateString('en-CA'), []);
  const selectedDateStr = useMemo(() => selectedDate.toLocaleDateString('en-CA'), [selectedDate]);
  const isToday = selectedDateStr === todayStr;

  const todayActiveEntry = useMemo(() => {
    return clockEntries.find((e) => !e.clockOut && (e.date === todayStr || !e.date));
  }, [clockEntries, todayStr]);

  const effectiveIsClockedIn = propIsClockedIn ?? Boolean(todayActiveEntry);

  // Calculate elapsed seconds for today's active entry or total today
  const activeElapsedSeconds = useMemo(() => {
    if (!effectiveIsClockedIn || !todayActiveEntry?.clockIn) return 0;
    const startMs = new Date(todayActiveEntry.clockIn).getTime();
    const nowMs = currentTime.getTime();
    return Math.max(0, Math.floor((nowMs - startMs) / 1000));
  }, [effectiveIsClockedIn, todayActiveEntry, currentTime]);

  const handlePrevDay = () => {
    setSelectedDate((prev) => {
      const next = new Date(prev);
      next.setDate(next.getDate() - 1);
      return next;
    });
  };

  const handleNextDay = () => {
    setSelectedDate((prev) => {
      const next = new Date(prev);
      next.setDate(next.getDate() + 1);
      return next;
    });
  };

  const handleClockInAction = () => {
    if (onToggleClockIn) {
      onToggleClockIn();
    } else {
      addClockEntry({
        clockIn: new Date(),
        breakTime: 0,
        date: todayStr,
      });
      toast.success('Clocked In', {
        description: 'Your work session has started',
      });
    }
  };

  const handleClockOutAction = () => {
    if (onToggleClockIn) {
      onToggleClockIn();
    } else if (todayActiveEntry) {
      updateClockEntry(todayActiveEntry.id, {
        clockOut: new Date(),
      });
      toast.success('Clocked Out', {
        description: 'Great work today!',
      });
    }
  };

  const handleTakeBreak = () => {
    if (!effectiveIsClockedIn || !todayActiveEntry) {
      toast.info('Clock in first to take a break');
      return;
    }
    updateClockEntry(todayActiveEntry.id, {
      breakTime: (todayActiveEntry.breakTime || 0) + 5,
    });
    toast.success('Break Started', {
      description: 'Take 5 minutes to recharge',
    });
  };

  // Compute selected day entries and metrics
  const selectedDayEntries = useMemo(() => {
    return clockEntries.filter((e) => (e.date ? e.date === selectedDateStr : true));
  }, [clockEntries, selectedDateStr]);

  const todayTotalSeconds = useMemo(() => {
    const todayEntries = clockEntries.filter((e) => (e.date ? e.date === todayStr : false));
    let totalMs = todayEntries.reduce((acc, entry) => {
      if (entry.clockOut && entry.clockIn) {
        return acc + (new Date(entry.clockOut).getTime() - new Date(entry.clockIn).getTime());
      }
      return acc;
    }, 0);

    if (todayActiveEntry?.clockIn) {
      totalMs += Math.max(0, currentTime.getTime() - new Date(todayActiveEntry.clockIn).getTime());
    }

    return Math.floor(totalMs / 1000);
  }, [clockEntries, todayStr, todayActiveEntry, currentTime]);

  const formatTime = (totalSec: number) => {
    const h = Math.floor(totalSec / 3600);
    const m = Math.floor((totalSec % 3600) / 60);
    const s = totalSec % 60;
    const pad = (n: number) => String(n).padStart(2, '0');
    return {
      main: `${pad(h)} : ${pad(m)}`,
      seconds: pad(s),
      full: `${pad(h)}h ${pad(m)}m ${pad(s)}s`,
    };
  };

  const displayTime = formatTime(effectiveIsClockedIn ? activeElapsedSeconds : todayTotalSeconds);

  const weeklyHours = useMemo(() => {
    const now = new Date();
    const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    const weekEntries = clockEntries.filter((e) => {
      const entryDate = new Date(e.clockIn);
      return entryDate >= weekAgo && e.clockOut;
    });

    const totalMs = weekEntries.reduce((acc, entry) => {
      if (entry.clockOut && entry.clockIn) {
        return acc + (new Date(entry.clockOut).getTime() - new Date(entry.clockIn).getTime());
      }
      return acc;
    }, 0);

    const hours = (totalMs / (1000 * 60 * 60)).toFixed(1);
    return `${hours}h`;
  }, [clockEntries]);

  // First arrival & last departure for selected day
  const arrivalTime = useMemo(() => {
    if (selectedDayEntries.length > 0 && selectedDayEntries[0]?.clockIn) {
      return new Date(selectedDayEntries[0].clockIn).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    }
    return isToday && effectiveIsClockedIn ? 'Just now' : '09:00 AM';
  }, [selectedDayEntries, isToday, effectiveIsClockedIn]);

  const departureTime = useMemo(() => {
    if (isToday && effectiveIsClockedIn) {
      return 'Online Now';
    }
    const lastWithOut = selectedDayEntries.filter((e) => e.clockOut).pop();
    if (lastWithOut?.clockOut) {
      return new Date(lastWithOut.clockOut).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    }
    return '06:00 PM';
  }, [isToday, effectiveIsClockedIn, selectedDayEntries]);

  const sessionMinutes = Math.floor(activeElapsedSeconds / 60);
  const goalPercent = Math.min(100, Math.round((todayTotalSeconds / (8 * 3600)) * 100));

  return (
    <ModalShell
      isOpen={isOpen}
      onClose={onClose}
      maxWidth="max-w-4xl"
      title={
        <div className="flex items-center gap-2">
          <Clock className="w-5 h-5 text-purple-400" />
          <span className="font-bold text-white text-base">Clock In / Work Pulse</span>
        </div>
      }
    >
      <div className="space-y-5 pt-1 font-sans text-white select-none">
        {/* Top Date Bar */}
        <div className="bg-[#282829] border border-[#343435] rounded-2xl p-3 flex items-center justify-between">
          <button
            onClick={handlePrevDay}
            className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-white/70 transition-colors cursor-pointer"
            title="Previous Day"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          <div className="flex items-center gap-2 text-xs font-semibold text-white">
            <Calendar className="w-4 h-4 text-purple-400" />
            <span>
              {selectedDate.toLocaleDateString('en-US', {
                weekday: 'short',
                month: 'short',
                day: 'numeric',
                year: 'numeric',
              })}
            </span>
            {isToday && (
              <Badge className="bg-purple-500/20 text-purple-300 border border-purple-500/30 text-[10px] px-2 py-0.5 rounded-full font-bold">
                Today
              </Badge>
            )}
          </div>

          <button
            onClick={handleNextDay}
            className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-white/70 transition-colors cursor-pointer"
            title="Next Day"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        {/* Main Grid Top Row */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {/* Left Box: Stopwatch & Controls (2 Cols) */}
          <Card className="lg:col-span-2 bg-[#282829] border-[#343435] text-white rounded-2xl p-6 flex flex-col justify-between space-y-6">
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <span
                  className={`w-2.5 h-2.5 rounded-full ${
                    effectiveIsClockedIn ? 'bg-emerald-400 animate-pulse' : 'bg-rose-500'
                  }`}
                />
                <span
                  className={`text-[11px] font-extrabold uppercase tracking-wider ${
                    effectiveIsClockedIn ? 'text-emerald-400' : 'text-rose-400'
                  }`}
                >
                  {effectiveIsClockedIn ? 'CURRENTLY CLOCKED IN' : 'CLOCKED OUT'}
                </span>
              </div>

              <div>
                <div className="text-[10px] font-bold uppercase tracking-wider text-white/40 mb-1">
                  ELAPSED PROFESSIONAL TIME
                </div>
                <div className="flex items-baseline gap-1 font-mono">
                  <span className="text-5xl md:text-6xl font-black text-white tracking-tight">
                    {displayTime.main}
                  </span>
                  <span className="text-2xl md:text-3xl font-extrabold text-purple-400">
                    :{displayTime.seconds}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-3 pt-4 border-t border-white/10">
              {effectiveIsClockedIn ? (
                <button
                  onClick={handleClockOutAction}
                  className="bg-rose-600 hover:bg-rose-700 text-white font-bold px-5 py-2.5 rounded-xl text-xs flex items-center gap-2 transition-colors cursor-pointer shadow-lg"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Clock Out</span>
                </button>
              ) : (
                <button
                  onClick={handleClockInAction}
                  className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-5 py-2.5 rounded-xl text-xs flex items-center gap-2 transition-colors cursor-pointer shadow-lg"
                >
                  <LogIn className="w-4 h-4" />
                  <span>Clock In</span>
                </button>
              )}

              <button
                onClick={handleTakeBreak}
                className="bg-amber-500/10 border border-amber-500/30 text-amber-300 hover:bg-amber-500/20 font-semibold px-5 py-2.5 rounded-xl text-xs flex items-center gap-2 transition-colors cursor-pointer"
              >
                <Pause className="w-4 h-4" />
                <span>Take 5m Break</span>
              </button>
            </div>
          </Card>

          {/* Right Box: Daily Work Pulse (1 Col) */}
          <Card className="bg-[#282829] border-[#343435] text-white rounded-2xl p-6 flex flex-col justify-between space-y-6">
            <div className="space-y-4">
              <div className="flex items-center gap-2 text-white/70">
                <Clock className="w-4 h-4 text-purple-400" />
                <span className="text-xs font-bold uppercase tracking-wider text-white/70">
                  DAILY WORK PULSE
                </span>
              </div>

              <div className="space-y-3 text-xs pt-2">
                <div className="flex items-center justify-between text-white/60">
                  <span>Session Duration</span>
                  <span className="font-mono font-bold text-white">
                    {effectiveIsClockedIn ? `${sessionMinutes} mins` : '00 mins'}
                  </span>
                </div>

                <div className="flex items-center justify-between text-white/60">
                  <span>Current Status</span>
                  <Badge
                    className={
                      effectiveIsClockedIn
                        ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 text-[10px] font-bold px-2 py-0.5'
                        : 'bg-white/10 text-white/60 border border-white/15 text-[10px] font-bold px-2 py-0.5'
                    }
                  >
                    {effectiveIsClockedIn ? 'Online' : 'Offline'}
                  </Badge>
                </div>
              </div>
            </div>

            <div className="space-y-2 pt-4 border-t border-white/10">
              <div className="flex justify-between text-xs">
                <span className="text-white/60">Daily Goal Progress</span>
                <span className="font-bold text-purple-400">{goalPercent}%</span>
              </div>
              <div className="w-full bg-white/10 rounded-full h-2 overflow-hidden">
                <div
                  className="bg-purple-500 h-full transition-all duration-300"
                  style={{ width: `${goalPercent}%` }}
                />
              </div>
            </div>
          </Card>
        </div>

        {/* Middle Grid Row */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* Arrival / Departure / Productive Time */}
          <Card className="bg-[#282829] border-[#343435] text-white rounded-2xl p-6 space-y-5">
            <div className="space-y-1">
              <div className="text-[10px] font-bold uppercase tracking-wider text-white/40">
                ARRIVAL TIME
              </div>
              <div className="text-xl font-bold font-mono text-emerald-400">{arrivalTime}</div>
            </div>

            <div className="space-y-1 border-t border-white/10 pt-4">
              <div className="text-[10px] font-bold uppercase tracking-wider text-white/40">
                DEPARTURE TIME
              </div>
              <div className="text-xl font-bold font-mono text-white">{departureTime}</div>
            </div>

            <div className="space-y-1 border-t border-white/10 pt-4">
              <div className="text-[10px] font-bold uppercase tracking-wider text-white/40">
                PRODUCTIVE TIME
              </div>
              <div className="text-xl font-bold font-mono text-purple-400">{displayTime.full}</div>
            </div>
          </Card>

          {/* Working Hours Timeline */}
          <Card className="bg-[#282829] border-[#343435] text-white rounded-2xl p-6 space-y-4">
            <CardTitle className="text-xs font-bold text-white flex items-center justify-between">
              <span>Working Hours Timeline</span>
              <span className="text-[10px] font-normal text-white/50">
                {selectedDayEntries.length} {selectedDayEntries.length === 1 ? 'entry' : 'entries'}
              </span>
            </CardTitle>
            <div className="space-y-2 max-h-48 overflow-y-auto pr-1 scrollbar-none">
              {selectedDayEntries.length > 0 ? (
                selectedDayEntries.map((entry, idx) => {
                  const inTime = entry.clockIn
                    ? new Date(entry.clockIn).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
                    : '--:--';
                  const outTime = entry.clockOut
                    ? new Date(entry.clockOut).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
                    : 'Active';
                  return (
                    <div
                      key={entry.id || idx}
                      className="bg-white/5 border border-white/10 rounded-xl p-3 text-xs font-mono text-white/80 flex items-center justify-between"
                    >
                      <div className="flex items-center gap-2">
                        <span
                          className={`w-2 h-2 rounded-full ${
                            entry.clockOut ? 'bg-slate-400' : 'bg-emerald-400 animate-pulse'
                          }`}
                        />
                        <span>
                          {inTime} - {outTime}
                        </span>
                      </div>
                      <span className="text-[10px] text-white/50 font-sans">
                        {entry.clockOut ? 'Completed' : 'In Progress'}
                      </span>
                    </div>
                  );
                })
              ) : (
                <div className="bg-white/5 border border-white/10 rounded-xl p-4 text-xs font-mono text-white/60 text-center">
                  {isToday && effectiveIsClockedIn ? '05:31 AM - Active' : 'No clock entries for this day'}
                </div>
              )}
            </div>
          </Card>
        </div>

        {/* Bottom 3 Metric Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card className="bg-[#282829] border-[#343435] text-white rounded-2xl p-5">
            <CardContent className="p-0 flex items-center justify-between">
              <div className="space-y-1">
                <div className="text-[10px] font-bold uppercase tracking-wider text-white/40">
                  TODAY'S HOURS
                </div>
                <div className="text-2xl font-black font-mono text-white">
                  {(todayTotalSeconds / 3600).toFixed(1)}h
                </div>
                <div className="text-[10px] text-white/40">Total work time recorded</div>
              </div>
              <div className="w-9 h-9 rounded-xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center">
                <Clock className="w-4 h-4 text-purple-400" />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-[#282829] border-[#343435] text-white rounded-2xl p-5">
            <CardContent className="p-0 flex items-center justify-between">
              <div className="space-y-1">
                <div className="text-[10px] font-bold uppercase tracking-wider text-white/40">
                  WEEKLY HOURS
                </div>
                <div className="text-2xl font-black font-mono text-white">{weeklyHours}</div>
                <div className="text-[10px] text-white/40">Last 7 rolling days</div>
              </div>
              <div className="w-9 h-9 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center">
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-[#282829] border-[#343435] text-white rounded-2xl p-5">
            <CardContent className="p-0 flex items-center justify-between">
              <div className="space-y-1">
                <div className="text-[10px] font-bold uppercase tracking-wider text-white/40">
                  TOTAL SESSIONS
                </div>
                <div className="text-2xl font-black font-mono text-white">
                  {clockEntries.length}
                </div>
                <div className="text-[10px] text-white/40">All time entries logged</div>
              </div>
              <div className="w-9 h-9 rounded-xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center">
                <CheckCircle2 className="w-4 h-4 text-blue-400" />
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </ModalShell>
  );
};
