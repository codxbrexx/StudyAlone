import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ModalShell } from './ModalShell';
import { SegmentedTabs } from './SegmentedTabs';
import { Card, CardContent } from '@/components/ui/card';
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
  Download,
} from 'lucide-react';
import { exportSessionsCSV } from '@/utils/csvExport';
import { toast } from 'sonner';
import { useHistoryStore } from '@/store/useHistoryStore';
import { useTaskStore } from '@/store/useTaskStore';
import { useBadgeStore } from '@/store/useBadgeStore';
import { computeStreak } from '@/utils/streakUtils';
import { FocusHeatmap } from '../FocusHeatmap';
import { DailyFocusHourlyChart } from '../analytics/DailyFocusHourlyChart';
import { DigitalHabitsCard } from '../analytics/DigitalHabitsCard';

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
}) => {
  const { sessions: historySessions, clockEntries, updateSession, deleteSession: removeSession, fetchHistory } = useHistoryStore();
  const { tasks } = useTaskStore();
  const { xpSummary, fetchXpSummary } = useBadgeStore();

  useEffect(() => {
    if (isOpen) {
      fetchHistory();
      fetchXpSummary();
    }
  }, [isOpen]);

  const [mainTab, setMainTab] = useState<'analytics' | 'review'>('analytics');
  const [selectedDate] = useState<Date>(new Date());
  const [editingSessionId, setEditingSessionId] = useState<string | null>(null);
  const [noteInput, setNoteInput] = useState<string>('');
  // Review tab state - separate from the analytics tab date
  const [reviewDate, setReviewDate] = useState<Date>(new Date());
  const [reviewTagFilter, setReviewTagFilter] = useState<string>('all');


  // Dynamic calculations from stores
  const todayStr = new Date().toLocaleDateString('en-CA');
  const todaySessions = historySessions.filter(
    (s) => new Date(s.startTime).toLocaleDateString('en-CA') === todayStr
  );
  const todayFocusCount = todaySessions.length;
  const todayMinutes = todaySessions.reduce((acc, s) => acc + (s.duration || 0), 0);
  const todayHours = (todayMinutes / 60).toFixed(1);
  const combinedStreakSessions = [
    ...(historySessions || []),
    ...((clockEntries || []).map((c: any) => ({
      type: 'work',
      startTime: c.clockIn || c.startTime || c.date,
      duration: c.breakTime ? 0 : 30,
    }))),
  ];
  const streakInfo = computeStreak(
    combinedStreakSessions,
    xpSummary?.currentStreak || 1,
    xpSummary?.longestStreak || 1
  );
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
          ]}
          activeTab={mainTab}
          onChange={(id) => setMainTab(id as 'analytics' | 'review')}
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
              <Card className="bg-[#282829] border-[#343435] text-white rounded-2xl">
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

              <Card className="bg-[#282829] border-[#343435] text-white rounded-2xl">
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

              <Card className="bg-[#282829] border-[#343435] text-white rounded-2xl">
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

              <Card className="bg-[#282829] border-[#343435] text-white rounded-2xl">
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

            {/* Consistency Heatmap - Real Connected Heatmap */}
            <FocusHeatmap
              variant="dark"
              colorScheme="purple"
              className="bg-[#282829] border-[#343435] text-white rounded-2xl order-0"
            />

            <DailyFocusHourlyChart
              sessions={historySessions}
              initialDate={selectedDate}
            />

            <DigitalHabitsCard sessions={historySessions} />
              </div>
            )}

            {mainTab === 'review' && (() => {
              const reviewDateStr = reviewDate.toLocaleDateString('en-CA');
              const reviewIsToday = reviewDate.toDateString() === new Date().toDateString();

              // All unique tags across all sessions
              const allTags = Array.from(
                new Set(historySessions.map((s) => s.tag).filter(Boolean) as string[])
              ).sort();

              // Sessions filtered by date and tag
              const reviewSessions = historySessions.filter((s) => {
                const matchDate =
                  new Date(s.startTime).toLocaleDateString('en-CA') === reviewDateStr;
                const matchTag =
                  reviewTagFilter === 'all' || s.tag === reviewTagFilter;
                return matchDate && matchTag;
              });

              return (
              <div className="space-y-6">
              {/* Review Header */}
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <div className="flex items-center gap-1.5 text-xs text-white">
                  <button
                    onClick={() => setReviewDate((prev) => { const d = new Date(prev); d.setDate(d.getDate() - 1); return d; })}
                    className="p-1 rounded hover:bg-white/10 text-white/70 cursor-pointer transition-colors"
                    title="Previous Day"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <span className="font-semibold min-w-[80px] text-center">
                    {reviewDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                  </span>
                  <button
                    onClick={() => setReviewDate((prev) => { const d = new Date(prev); d.setDate(d.getDate() + 1); return d; })}
                    className="p-1 rounded hover:bg-white/10 text-white/70 cursor-pointer transition-colors"
                    title="Next Day"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                  {!reviewIsToday && (
                    <button
                      onClick={() => setReviewDate(new Date())}
                      className="px-2 py-0.5 rounded bg-white/10 text-white/60 hover:text-white text-[10px] font-bold transition-colors cursor-pointer"
                    >
                      Today
                    </button>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <select
                    value={reviewTagFilter}
                    onChange={(e) => setReviewTagFilter(e.target.value)}
                    className="bg-white/5 border border-white/10 rounded-lg px-3 py-1 text-xs text-white focus:outline-none cursor-pointer"
                  >
                    <option value="all">All tags</option>
                    {allTags.map((tag) => (
                      <option key={tag} value={tag}>{tag}</option>
                    ))}
                  </select>

                  <button
                    id="review-export-csv"
                    onClick={() => {
                      exportSessionsCSV(historySessions, clockEntries);
                      toast.success('Session history exported as CSV');
                    }}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/5 border border-white/10 text-neutral-300 text-xs font-semibold hover:bg-white/10 hover:text-white transition-colors cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    Export CSV
                  </button>
                </div>
              </div>

              {/* Timeline View */}
              <div className="space-y-4 relative pl-6 border-l border-white/10 ml-4 py-2">
                {reviewSessions.length > 0 ? (
                  reviewSessions.map((session) => {
                    const sId = session.id || (session as any)._id;
                    const timeStr = session.startTime
                      ? new Date(session.startTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
                      : '12:00';
                    const durationStr = `${Math.round((session.duration || 0) / 60)}m`;

                    return (
                      <div key={sId} className="relative flex items-start gap-4">
                        <div className="absolute -left-7.75 top-4 w-2.5 h-2.5 rounded-full bg-white border-2 border-[#1e1e1f]" />
                        <span className="text-xs text-white/50 pt-3 font-mono shrink-0">{timeStr}</span>

                        <Card className="flex-1 bg-[#282829] border-[#343435] text-white rounded-2xl">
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
                                className="text-white/40 hover:text-red-400 p-1 cursor-pointer"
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
                                      className="px-3 py-1 rounded bg-white/10 text-xs text-white/70 hover:text-white cursor-pointer"
                                    >
                                      Cancel
                                    </button>
                                    <button
                                      onClick={() => {
                                        updateSession(sId, { note: noteInput });
                                        setEditingSessionId(null);
                                        toast.success('Note saved');
                                      }}
                                      className="px-3 py-1 rounded bg-white text-black text-xs font-bold hover:bg-neutral-200 cursor-pointer"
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
                    {historySessions.length === 0
                      ? 'No focus sessions logged yet.'
                      : 'No sessions found for this day or filter.'}
                  </div>
                )}
              </div>
            </div>
              );
            })()}


      </motion.div>
    </AnimatePresence>
      </div>
    </ModalShell>
  );
};
