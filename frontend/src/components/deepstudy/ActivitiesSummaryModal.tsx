import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ModalShell } from './ModalShell';
import { SegmentedTabs } from './SegmentedTabs';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  BarChart3,
  Clock,
  Flame,
  CheckSquare,
  ChevronLeft,
  ChevronRight,
  Trash2,
  FileText,
  Target,
  Activity,
  Calendar,
  CheckCircle2,
  LogOut,
  LogIn,
  Pause,
  Globe,
} from 'lucide-react';
import { useHistoryStore } from '@/store/useHistoryStore';
import { useTaskStore } from '@/store/useTaskStore';
import { computeStreak } from '@/utils/streakUtils';

interface SessionItem {
  id: string;
  time: string;
  duration: string;
  tag: string;
  note: string;
}

interface ActivitiesSummaryModalProps {
  isOpen: boolean;
  onClose: () => void;
  sessions?: SessionItem[];
  onUpdateSessionNote?: (id: string, note: string) => void;
  onDeleteSession?: (id: string) => void;
  isClockedIn?: boolean;
  onToggleClockIn?: () => void;
}

export const ActivitiesSummaryModal: React.FC<ActivitiesSummaryModalProps> = ({
  isOpen,
  onClose,
  isClockedIn = false,
  onToggleClockIn,
}) => {
  const { sessions: historySessions, clockEntries, updateSession, deleteSession: removeSession, fetchHistory } = useHistoryStore();
  const { tasks } = useTaskStore();

  useEffect(() => {
    if (isOpen) {
      fetchHistory();
    }
  }, [isOpen]);

  const [mainTab, setMainTab] = useState<'analytics' | 'review' | 'clockin'>('analytics');
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [editingSessionId, setEditingSessionId] = useState<string | null>(null);
  const [noteInput, setNoteInput] = useState<string>('');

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

  // Clock In timer
  const [elapsedSeconds, setElapsedSeconds] = useState<number>(0);

  useEffect(() => {
    let timer: any;
    if (isClockedIn) {
      timer = setInterval(() => {
        setElapsedSeconds((prev) => prev + 1);
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [isClockedIn]);

  const months = ['Aug', 'Sep', 'Oct', 'Nov', 'Dec', 'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug'];

  const formatHoursMins = (totalSec: number) => {
    const h = Math.floor(totalSec / 3600);
    const m = Math.floor((totalSec % 3600) / 60);
    const s = totalSec % 60;
    const pad = (n: number) => String(n).padStart(2, '0');
    return {
      main: `${pad(h)} : ${pad(m)}`,
      seconds: pad(s),
      productive: `${pad(h)}h ${pad(m)}m ${pad(s)}s`,
    };
  };

  const timeData = formatHoursMins(elapsedSeconds);

  // Dynamic calculations from stores
  const todayStr = new Date().toLocaleDateString('en-CA');
  const todaySessions = historySessions.filter(
    (s) => new Date(s.startTime).toLocaleDateString('en-CA') === todayStr
  );
  const todayFocusCount = todaySessions.length;
  const todayMinutes = todaySessions.reduce((acc, s) => acc + (s.duration || 0), 0);
  const todayHours = (todayMinutes / 60).toFixed(1);
  const streakInfo = computeStreak(historySessions);
  const completedTasksCount = tasks.filter((t) => t.isCompleted).length;

  return (
    <ModalShell
      isOpen={isOpen}
      onClose={onClose}
      maxWidth="max-w-3xl"
      title="Activities & Analytics Overview"
    >
      <div className="space-y-6 pt-1 font-sans text-white select-none">
        {/* Main Navigation Tabs */}
        <SegmentedTabs
          variant="underline"
          tabs={[
            { id: 'analytics', label: 'Analytics & Heatmap', icon: <BarChart3 className="w-4 h-4" /> },
            { id: 'review', label: 'Review Sessions', icon: <Clock className="w-4 h-4" /> },
            { id: 'clockin', label: 'Clock In / Work Pulse', icon: <Activity className="w-4 h-4" /> },
          ]}
          activeTab={mainTab}
          onChange={(id) => setMainTab(id as 'analytics' | 'review' | 'clockin')}
        />

        <AnimatePresence mode="wait">
          <motion.div
            key={mainTab}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.18, ease: 'easeOut' }}
          >
            {mainTab === 'analytics' && (
              <div className="space-y-6">
            {/* Overview Metric UI Cards */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <Card className="bg-white/[0.04] backdrop-blur-md border-white/10 text-white rounded-2xl">
                <CardContent className="p-4 space-y-2">
                  <div className="flex items-center justify-between text-white/50">
                    <span className="text-[11px] font-bold uppercase tracking-wider">Today's Focus</span>
                    <Target className="w-4 h-4 text-indigo-400" />
                  </div>
                  <div className="flex items-baseline gap-1">
                    <span className="text-3xl font-black text-white">{todayFocusCount}</span>
                    <span className="text-xs font-semibold text-white/40">SESSIONS</span>
                  </div>
                  <div className="text-[10px] text-white/40 font-medium pt-1">Goal: 8</div>
                </CardContent>
              </Card>

              <Card className="bg-white/[0.04] backdrop-blur-md border-white/10 text-white rounded-2xl">
                <CardContent className="p-4 space-y-2">
                  <div className="flex items-center justify-between text-white/50">
                    <span className="text-[11px] font-bold uppercase tracking-wider">Time Focused</span>
                    <Clock className="w-4 h-4 text-emerald-400" />
                  </div>
                  <div className="flex items-baseline gap-1">
                    <span className="text-3xl font-black text-white">{todayHours}</span>
                    <span className="text-xs font-semibold text-white/40">HOURS</span>
                  </div>
                  <div className="text-[10px] text-white/40 font-medium pt-1">Total today</div>
                </CardContent>
              </Card>

              <Card className="bg-white/[0.04] backdrop-blur-md border-white/10 text-white rounded-2xl">
                <CardContent className="p-4 space-y-2">
                  <div className="flex items-center justify-between text-white/50">
                    <span className="text-[11px] font-bold uppercase tracking-wider">Current Streak</span>
                    <Flame className="w-4 h-4 text-amber-400" />
                  </div>
                  <div className="flex items-baseline gap-1">
                    <span className="text-3xl font-black text-white">{streakInfo.current}</span>
                    <span className="text-xs font-semibold text-white/40">DAYS</span>
                  </div>
                  <div className="text-[10px] text-amber-400/80 font-semibold pt-1">Keep it up!</div>
                </CardContent>
              </Card>

              <Card className="bg-white/[0.04] backdrop-blur-md border-white/10 text-white rounded-2xl">
                <CardContent className="p-4 space-y-2">
                  <div className="flex items-center justify-between text-white/50">
                    <span className="text-[11px] font-bold uppercase tracking-wider">Tasks Completed</span>
                    <CheckSquare className="w-4 h-4 text-sky-400" />
                  </div>
                  <div className="flex items-baseline gap-1">
                    <span className="text-3xl font-black text-white">{completedTasksCount}</span>
                    <span className="text-xs font-semibold text-white/40">TASKS</span>
                  </div>
                  <div className="text-[10px] text-white/40 font-medium pt-1">Great work!</div>
                </CardContent>
              </Card>
            </div>

            {/* Consistency Heatmap UI Card */}
            <Card className="bg-white/[0.04] backdrop-blur-md border-white/10 text-white rounded-2xl">
              <CardHeader className="p-5 pb-2">
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="text-sm font-extrabold text-white flex items-center gap-2">
                      <Flame className="w-4 h-4 text-amber-400" />
                      Consistency
                    </CardTitle>
                    <CardDescription className="text-xs text-white/50">
                      Your focus history over the last year
                    </CardDescription>
                  </div>

                  <div className="flex items-center gap-2 text-[10px] text-white/40 font-medium">
                    <span>Less</span>
                    <div className="flex gap-1">
                      <span className="w-2.5 h-2.5 rounded-xs bg-white/5 border border-white/10" />
                      <span className="w-2.5 h-2.5 rounded-xs bg-purple-900/60" />
                      <span className="w-2.5 h-2.5 rounded-xs bg-purple-700" />
                      <span className="w-2.5 h-2.5 rounded-xs bg-purple-500" />
                    </div>
                    <span>More</span>
                  </div>
                </div>
              </CardHeader>

              <CardContent className="p-5 pt-2">
                <div className="overflow-x-auto pt-2 pb-1 scrollbar-hide no-scrollbar [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
                  <div className="min-w-[650px] space-y-1.5">
                    {/* Month headers */}
                    <div className="flex text-[10px] text-white/40 pl-8 gap-7 font-semibold">
                      {months.map((m, idx) => (
                        <span key={idx}>{m}</span>
                      ))}
                    </div>

                    {/* Day grid */}
                    <div className="flex gap-2 items-start">
                      <div className="flex flex-col justify-between text-[9px] text-white/30 h-16 py-0.5 font-mono">
                        <span>Mon</span>
                        <span>Wed</span>
                        <span>Fri</span>
                      </div>

                      <div className="grid grid-flow-col grid-rows-7 gap-1 flex-1">
                        {Array.from({ length: 52 * 7 }, (_, i) => {
                          const active = i % 13 === 0 || i % 29 === 0;
                          return (
                            <div
                              key={i}
                              className={`w-2.5 h-2.5 rounded-xs transition-colors ${
                                active
                                  ? 'bg-purple-600 border border-purple-400/50'
                                  : 'bg-white/[0.04] border border-white/5 hover:bg-white/10'
                              }`}
                              title={`Day ${i + 1}`}
                            />
                          );
                        })}
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {(() => {
              const selectedDateStr = selectedDate.toLocaleDateString('en-CA');
              const selectedDaySessions = historySessions.filter(
                (s) => new Date(s.startTime).toLocaleDateString('en-CA') === selectedDateStr
              );
              const selectedDayTotalMins = selectedDaySessions.reduce((acc, s) => acc + (s.duration || 0), 0);
              const dayHours = Math.floor(selectedDayTotalMins / 60);
              const dayMins = selectedDayTotalMins % 60;
              const hourlyMinutes = Array.from({ length: 24 }, (_, hour) => {
                return selectedDaySessions.reduce((acc, s) => {
                  const sHour = new Date(s.startTime).getHours();
                  return sHour === hour ? acc + (s.duration || 0) : acc;
                }, 0);
              });
              const maxHourMins = Math.max(...hourlyMinutes, 75);

              return (
                <>
                  <Card className="bg-white/[0.04] backdrop-blur-md border-white/10 text-white rounded-2xl">
                    <CardContent className="p-5 space-y-4">
                      <div className="flex items-center justify-between text-xs text-white">
                        <div className="flex items-center gap-2">
                          <button
                            onClick={handlePrevDay}
                            className="p-1 rounded hover:bg-white/10 text-white/70 transition-colors cursor-pointer"
                          >
                            <ChevronLeft className="w-4 h-4" />
                          </button>
                          <span className="font-semibold">
                            {selectedDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                          </span>
                          <button
                            onClick={handleNextDay}
                            className="p-1 rounded hover:bg-white/10 text-white/70 transition-colors cursor-pointer"
                          >
                            <ChevronRight className="w-4 h-4" />
                          </button>
                        </div>
                        <div>
                          <span className="text-white/60">Total Time: </span>
                          <span className="font-bold">{dayHours}h {dayMins}m</span>
                        </div>
                      </div>

                      <div className="flex gap-3 items-end">
                        <div className="flex flex-col justify-between text-[10px] text-white/40 text-right py-1 shrink-0 w-8 font-mono h-28">
                          <span>{maxHourMins}m</span>
                          <span>{Math.round(maxHourMins / 2)}m</span>
                          <span>0m</span>
                        </div>
                        <div className="flex-1 space-y-1.5">
                          <div className="h-28 flex items-end justify-between gap-1 pt-4 border-b border-white/10 px-1">
                            {hourlyMinutes.map((mins, h) => {
                              const heightPct = mins > 0 ? Math.max((mins / maxHourMins) * 100, 10) : 0;
                              return (
                                <div
                                  key={h}
                                  className="flex-1 flex flex-col justify-end items-center group relative h-full"
                                >
                                  <div
                                    style={{ height: `${heightPct}%` }}
                                    className={`w-full max-w-[12px] rounded-t transition-all ${
                                      mins > 0
                                        ? 'bg-emerald-500 group-hover:bg-emerald-400'
                                        : 'bg-white/5 hover:bg-white/10 h-1'
                                    }`}
                                  />
                                  {/* Tooltip */}
                                  <div className="absolute -top-7 left-1/2 -translate-x-1/2 hidden group-hover:block bg-black/90 text-white text-[9px] px-1.5 py-0.5 rounded border border-white/20 whitespace-nowrap z-20 font-mono">
                                    {h}:00 - {mins}m
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                          <div className="flex justify-between text-[10px] text-white/40 px-1 font-mono">
                            <span>12AM</span>
                            <span>4AM</span>
                            <span>8AM</span>
                            <span>12PM</span>
                            <span>4PM</span>
                            <span>8PM</span>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  {/* Track Your Digital Habits Extension Promo Card */}
                  <Card className="bg-white/[0.04] backdrop-blur-md border-white/10 text-white rounded-2xl p-5">
                    <CardContent className="p-0 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div className="flex items-start sm:items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center shrink-0">
                          <Globe className="w-5 h-5 text-purple-400" />
                        </div>
                        <div className="space-y-0.5">
                          <h4 className="text-sm font-bold text-white">Track Your Digital Habits</h4>
                          <p className="text-xs text-white/50">
                            Automatically track browser tab & focus habits with the Deep Focus Chrome extension.
                          </p>
                        </div>
                      </div>
                      <a
                        href="https://chromewebstore.google.com"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="bg-white hover:bg-neutral-200 text-black text-xs font-bold px-4 py-2 rounded-xl transition-all shadow-md shrink-0 text-center cursor-pointer"
                      >
                        Install Extension
                      </a>
                    </CardContent>
                  </Card>
                </>
              );
            })()}
              </div>
            )}

            {mainTab === 'review' && (
              <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs text-white">
                <button className="p-1 rounded hover:bg-white/10 text-white/70">
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <span className="font-semibold">Aug 28</span>
                <button className="p-1 rounded hover:bg-white/10 text-white/70">
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>

              <select className="bg-white/5 border border-white/10 rounded-lg px-3 py-1 text-xs text-white focus:outline-none">
                <option value="all">All tags</option>
                <option value="focus">Focus</option>
                <option value="study">Study</option>
              </select>
            </div>

            {/* Timeline View */}
            <div className="space-y-4 relative pl-6 border-l border-white/10 ml-4 py-2">
              {historySessions.length > 0 ? (
                historySessions.map((session) => {
                  const sId = session.id || (session as any)._id;
                  const timeStr = session.startTime
                    ? new Date(session.startTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
                    : '12:00';
                  const durationStr = `${session.duration || 0}m`;

                  return (
                    <div key={sId} className="relative flex items-start gap-4">
                      <div className="absolute -left-[31px] top-4 w-2.5 h-2.5 rounded-full bg-white border-2 border-[#0b0b0d]" />
                      <span className="text-xs text-white/50 pt-3 font-mono shrink-0">{timeStr}</span>

                      <Card className="flex-1 bg-white/[0.04] backdrop-blur-md border-white/10 text-white rounded-2xl">
                        <CardContent className="p-4 space-y-2">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <Clock className="w-4 h-4 text-white/70" />
                              <span className="text-xs font-bold text-white">{durationStr}</span>
                              <Badge className="bg-purple-500 hover:bg-purple-600 text-white text-[10px] font-bold px-2 py-0.5">
                                {session.tag || 'Focus'}
                              </Badge>
                            </div>
                            <button
                              onClick={() => removeSession(sId)}
                              className="text-white/40 hover:text-red-400 p-1"
                              title="Delete session"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>

                          <div className="text-xs text-white/80 pt-1 flex items-start gap-2">
                            <FileText className="w-3.5 h-3.5 text-white/40 mt-0.5 shrink-0" />
                            {editingSessionId === sId ? (
                              <div className="flex-1 space-y-2">
                                <textarea
                                  value={noteInput}
                                  onChange={(e) => setNoteInput(e.target.value)}
                                  className="w-full bg-black/40 border border-white/20 rounded-lg p-2 text-xs text-white focus:outline-none"
                                  rows={2}
                                />
                                <div className="flex justify-end gap-2">
                                  <button
                                    onClick={() => setEditingSessionId(null)}
                                    className="px-3 py-1 rounded bg-white/10 text-xs text-white/70 hover:text-white"
                                  >
                                    Cancel
                                  </button>
                                  <button
                                    onClick={() => {
                                      updateSession(sId, { note: noteInput });
                                      setEditingSessionId(null);
                                    }}
                                    className="px-3 py-1 rounded bg-white text-black text-xs font-bold hover:bg-neutral-200"
                                  >
                                    Save
                                  </button>
                                </div>
                              </div>
                            ) : (
                              <p
                                onClick={() => {
                                  setEditingSessionId(sId);
                                  setNoteInput(session.note || '');
                                }}
                                className="cursor-pointer hover:text-white italic text-white/40"
                              >
                                {session.note || 'Click to edit note'}
                              </p>
                            )}
                          </div>
                        </CardContent>
                      </Card>
                    </div>
                  );
                })
              ) : (
                <div className="py-8 text-center text-xs text-white/40">
                  No focus sessions logged yet today.
                </div>
              )}
            </div>
          </div>
        )}

            {mainTab === 'clockin' && (
              <div className="space-y-6">
            {/* Top Date Bar */}
            <div className="bg-white/[0.04] backdrop-blur-md border border-white/10 rounded-2xl p-3 flex items-center justify-between">
              <button
                onClick={handlePrevDay}
                className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-white/70 transition-colors cursor-pointer"
                title="Previous Day"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>

              <div className="flex items-center gap-2 text-xs font-semibold text-white">
                <Calendar className="w-4 h-4 text-purple-400" />
                <span>{selectedDate.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })}</span>
                {selectedDate.toDateString() === new Date().toDateString() && (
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
              <Card className="lg:col-span-2 bg-white/[0.04] backdrop-blur-md border-white/10 text-white rounded-2xl p-6 flex flex-col justify-between space-y-6">
                <div className="space-y-4">
                  <div className="flex items-center gap-2">
                    <span className={`w-2.5 h-2.5 rounded-full ${isClockedIn ? 'bg-emerald-400 animate-pulse' : 'bg-rose-500'}`} />
                    <span className="text-[11px] font-extrabold uppercase tracking-wider text-emerald-400">
                      {isClockedIn ? 'CURRENTLY CLOCKED IN' : 'CLOCKED OUT'}
                    </span>
                  </div>

                  <div>
                    <div className="text-[10px] font-bold uppercase tracking-wider text-white/40 mb-1">
                      ELAPSED PROFESSIONAL TIME
                    </div>
                    <div className="flex items-baseline gap-1 font-mono">
                      <span className="text-5xl md:text-6xl font-black text-white tracking-tight">
                        {timeData.main}
                      </span>
                      <span className="text-2xl md:text-3xl font-extrabold text-purple-400">
                        :{timeData.seconds}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-3 pt-4 border-t border-white/10">
                  {isClockedIn ? (
                    <button
                      onClick={() => {
                        if (onToggleClockIn) onToggleClockIn();
                      }}
                      className="bg-red-600 hover:bg-red-700 text-white font-bold px-5 py-2.5 rounded-xl text-xs flex items-center gap-2 transition-colors cursor-pointer shadow-lg"
                    >
                      <LogOut className="w-4 h-4" />
                      <span>Clock Out</span>
                    </button>
                  ) : (
                    <button
                      onClick={() => {
                        if (onToggleClockIn) onToggleClockIn();
                      }}
                      className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-5 py-2.5 rounded-xl text-xs flex items-center gap-2 transition-colors cursor-pointer shadow-lg"
                    >
                      <LogIn className="w-4 h-4" />
                      <span>Clock In</span>
                    </button>
                  )}

                  <button
                    onClick={() => {
                      setElapsedSeconds(0);
                    }}
                    className="bg-amber-500/10 border border-amber-500/30 text-amber-300 hover:bg-amber-500/20 font-semibold px-5 py-2.5 rounded-xl text-xs flex items-center gap-2 transition-colors cursor-pointer"
                  >
                    <Pause className="w-4 h-4" />
                    <span>Take 5m Break</span>
                  </button>
                </div>
              </Card>

              {/* Right Box: Daily Work Pulse (1 Col) */}
              <Card className="bg-white/[0.04] backdrop-blur-md border-white/10 text-white rounded-2xl p-6 flex flex-col justify-between space-y-6">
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
                      <span className="font-mono font-bold text-white">00 mins</span>
                    </div>

                    <div className="flex items-center justify-between text-white/60">
                      <span>Current Status</span>
                      <Badge className="bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 text-[10px] font-bold px-2 py-0.5">
                        Online
                      </Badge>
                    </div>
                  </div>
                </div>

                <div className="space-y-2 pt-4 border-t border-white/10">
                  <div className="flex justify-between text-xs">
                    <span className="text-white/60">Daily Goal Progress</span>
                    <span className="font-bold text-purple-400">0%</span>
                  </div>
                  <div className="w-full bg-white/10 rounded-full h-2 overflow-hidden">
                    <div className="bg-purple-500 h-full w-[0%]" />
                  </div>
                </div>
              </Card>
            </div>

            {/* Middle Grid Row */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {/* Arrival / Departure / Productive Time */}
              <Card className="bg-white/[0.04] backdrop-blur-md border-white/10 text-white rounded-2xl p-6 space-y-5">
                <div className="space-y-1">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-white/40">
                    ARRIVAL TIME
                  </div>
                  <div className="text-xl font-bold font-mono text-emerald-400">
                    {clockEntries.length > 0 && clockEntries[0]?.clockIn
                      ? new Date(clockEntries[0].clockIn).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
                      : '09:00 AM'}
                  </div>
                </div>

                <div className="space-y-1 border-t border-white/10 pt-4">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-white/40">
                    DEPARTURE TIME
                  </div>
                  <div className="text-xl font-bold font-mono text-white">
                    {isClockedIn ? 'Online Now' : '06:00 PM'}
                  </div>
                </div>

                <div className="space-y-1 border-t border-white/10 pt-4">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-white/40">
                    PRODUCTIVE TIME
                  </div>
                  <div className="text-xl font-bold font-mono text-purple-400">
                    {timeData.productive}
                  </div>
                </div>
              </Card>

              {/* Working Hours Timeline */}
              <Card className="bg-white/[0.04] backdrop-blur-md border-white/10 text-white rounded-2xl p-6 space-y-4">
                <CardTitle className="text-xs font-bold text-white">
                  Working Hours Timeline
                </CardTitle>
                <div className="bg-white/5 border border-white/10 rounded-xl p-4 text-xs font-mono text-white/80">
                  05:31 AM - Active
                </div>
              </Card>
            </div>

            {/* Bottom 3 Metric Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Card className="bg-white/[0.04] backdrop-blur-md border-white/10 text-white rounded-2xl p-5">
                <CardContent className="p-0 flex items-center justify-between">
                  <div className="space-y-1">
                    <div className="text-[10px] font-bold uppercase tracking-wider text-white/40">
                      TODAY'S HOURS
                    </div>
                    <div className="text-2xl font-black font-mono text-white">{todayHours}h</div>
                    <div className="text-[10px] text-white/40">Total work time recorded</div>
                  </div>
                  <div className="w-9 h-9 rounded-xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center">
                    <Clock className="w-4 h-4 text-purple-400" />
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-white/[0.04] backdrop-blur-md border-white/10 text-white rounded-2xl p-5">
                <CardContent className="p-0 flex items-center justify-between">
                  <div className="space-y-1">
                    <div className="text-[10px] font-bold uppercase tracking-wider text-white/40">
                      WEEKLY HOURS
                    </div>
                    <div className="text-2xl font-black font-mono text-white">
                      {(historySessions.reduce((acc, s) => acc + (s.duration || 0), 0) / 60).toFixed(1)}h
                    </div>
                    <div className="text-[10px] text-white/40">Last 7 rolling days</div>
                  </div>
                  <div className="w-9 h-9 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center">
                    <Calendar className="w-4 h-4 text-emerald-400" />
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-white/[0.04] backdrop-blur-md border-white/10 text-white rounded-2xl p-5">
                <CardContent className="p-0 flex items-center justify-between">
                  <div className="space-y-1">
                    <div className="text-[10px] font-bold uppercase tracking-wider text-white/40">
                      TOTAL SESSIONS
                    </div>
                    <div className="text-2xl font-black font-mono text-white">{historySessions.length}</div>
                    <div className="text-[10px] text-white/40">All time entries logged</div>
                  </div>
                  <div className="w-9 h-9 rounded-xl bg-sky-500/10 border border-sky-500/20 flex items-center justify-center">
                    <CheckCircle2 className="w-4 h-4 text-sky-400" />
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        )}
      </motion.div>
    </AnimatePresence>
      </div>
    </ModalShell>
  );
};
