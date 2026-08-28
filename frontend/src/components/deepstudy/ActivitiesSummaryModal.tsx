import React, { useState } from 'react';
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
} from 'lucide-react';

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
}

export const ActivitiesSummaryModal: React.FC<ActivitiesSummaryModalProps> = ({
  isOpen,
  onClose,
  sessions = [
    {
      id: 's1',
      time: '17:39',
      duration: '0m 41s',
      tag: 'Focus',
      note: '',
    },
  ],
  onUpdateSessionNote,
  onDeleteSession,
}) => {
  const [mainTab, setMainTab] = useState<'analytics' | 'review'>('analytics');
  const [editingSessionId, setEditingSessionId] = useState<string | null>(null);
  const [noteInput, setNoteInput] = useState('');

  const months = ['Aug', 'Sep', 'Oct', 'Nov', 'Dec', 'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug'];

  return (
    <ModalShell
      isOpen={isOpen}
      onClose={onClose}
      maxWidth="max-w-5xl"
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

        {mainTab === 'analytics' ? (
          <div className="space-y-6">
            {/* Overview Metric UI Cards */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <Card className="bg-[#141619] border-white/10 text-white rounded-2xl">
                <CardContent className="p-4 space-y-2">
                  <div className="flex items-center justify-between text-white/50">
                    <span className="text-[11px] font-bold uppercase tracking-wider">Today's Focus</span>
                    <Target className="w-4 h-4 text-indigo-400" />
                  </div>
                  <div className="flex items-baseline gap-1">
                    <span className="text-3xl font-black text-white">0</span>
                    <span className="text-xs font-semibold text-white/40">SESSIONS</span>
                  </div>
                  <div className="text-[10px] text-white/40 font-medium pt-1">Goal: 8</div>
                </CardContent>
              </Card>

              <Card className="bg-[#141619] border-white/10 text-white rounded-2xl">
                <CardContent className="p-4 space-y-2">
                  <div className="flex items-center justify-between text-white/50">
                    <span className="text-[11px] font-bold uppercase tracking-wider">Time Focused</span>
                    <Clock className="w-4 h-4 text-emerald-400" />
                  </div>
                  <div className="flex items-baseline gap-1">
                    <span className="text-3xl font-black text-white">0.0</span>
                    <span className="text-xs font-semibold text-white/40">HOURS</span>
                  </div>
                  <div className="text-[10px] text-white/40 font-medium pt-1">Total today</div>
                </CardContent>
              </Card>

              <Card className="bg-[#141619] border-white/10 text-white rounded-2xl">
                <CardContent className="p-4 space-y-2">
                  <div className="flex items-center justify-between text-white/50">
                    <span className="text-[11px] font-bold uppercase tracking-wider">Current Streak</span>
                    <Flame className="w-4 h-4 text-amber-400" />
                  </div>
                  <div className="flex items-baseline gap-1">
                    <span className="text-3xl font-black text-white">1</span>
                    <span className="text-xs font-semibold text-white/40">DAYS</span>
                  </div>
                  <div className="text-[10px] text-amber-400/80 font-semibold pt-1">Keep it up!</div>
                </CardContent>
              </Card>

              <Card className="bg-[#141619] border-white/10 text-white rounded-2xl">
                <CardContent className="p-4 space-y-2">
                  <div className="flex items-center justify-between text-white/50">
                    <span className="text-[11px] font-bold uppercase tracking-wider">Tasks Completed</span>
                    <CheckSquare className="w-4 h-4 text-sky-400" />
                  </div>
                  <div className="flex items-baseline gap-1">
                    <span className="text-3xl font-black text-white">0</span>
                    <span className="text-xs font-semibold text-white/40">TASKS</span>
                  </div>
                  <div className="text-[10px] text-white/40 font-medium pt-1">Great work!</div>
                </CardContent>
              </Card>
            </div>

            {/* Consistency Heatmap UI Card */}
            <Card className="bg-[#141619] border-white/10 text-white rounded-2xl">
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
                <div className="overflow-x-auto pt-2 pb-1 [scrollbar-width:none]">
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

            {/* Daily Bar Chart UI Card */}
            <Card className="bg-[#141619] border-white/10 text-white rounded-2xl">
              <CardContent className="p-5 space-y-3">
                <div className="flex items-center justify-between text-xs text-white">
                  <div className="flex items-center gap-2">
                    <button className="p-1 rounded hover:bg-white/10 text-white/70">
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <span className="font-semibold">Aug 28</span>
                    <button className="p-1 rounded hover:bg-white/10 text-white/70">
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                  <div>
                    <span className="text-white/60">Total Time: </span>
                    <span className="font-bold">0h 1m</span>
                  </div>
                </div>

                <div className="flex gap-3">
                  <div className="flex flex-col justify-between text-[10px] text-white/40 text-right py-1 shrink-0 w-6 font-mono">
                    <span>1m</span>
                    <span>75m</span>
                  </div>
                  <div className="flex-1 space-y-1">
                    <div className="h-28 flex items-end justify-end gap-2 pt-6 border-b border-white/10 px-4">
                      <div className="w-5 bg-purple-500 rounded-t h-[60%]" title="1m focus" />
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
          </div>
        ) : (
          /* Review Sessions Tab */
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
              {sessions.map((session) => (
                <div key={session.id} className="relative flex items-start gap-4">
                  <div className="absolute -left-[31px] top-4 w-2.5 h-2.5 rounded-full bg-white border-2 border-[#0b0b0d]" />
                  <span className="text-xs text-white/50 pt-3 font-mono shrink-0">{session.time}</span>

                  <Card className="flex-1 bg-[#141619] border-white/10 text-white rounded-2xl">
                    <CardContent className="p-4 space-y-2">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Clock className="w-4 h-4 text-white/70" />
                          <span className="text-xs font-bold text-white">{session.duration}</span>
                          <Badge className="bg-purple-500 hover:bg-purple-600 text-white text-[10px] font-bold px-2 py-0.5">
                            {session.tag}
                          </Badge>
                        </div>
                        <button
                          onClick={() => onDeleteSession && onDeleteSession(session.id)}
                          className="text-white/40 hover:text-red-400 p-1"
                          title="Delete session"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <div className="text-xs text-white/80 pt-1 flex items-start gap-2">
                        <FileText className="w-3.5 h-3.5 text-white/40 mt-0.5 shrink-0" />
                        {editingSessionId === session.id ? (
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
                                  if (onUpdateSessionNote) onUpdateSessionNote(session.id, noteInput);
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
                              setEditingSessionId(session.id);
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
              ))}
            </div>
          </div>
        )}
      </div>
    </ModalShell>
  );
};
