import React, { useState } from 'react';
import { toast } from 'sonner';
import { ModalShell } from './ModalShell';
import { SegmentedTabs } from './SegmentedTabs';
import {
  BarChart3,
  Clock,
  Flame,
  CheckSquare,
  Sparkles,
  ChevronLeft,
  ChevronRight,
  Globe,
  Trash2,
  FileText,
  Pencil,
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
  const [period, setPeriod] = useState<'today' | 'week' | 'month'>('today');
  const [editingSessionId, setEditingSessionId] = useState<string | null>(null);
  const [noteInput, setNoteInput] = useState('');
  const [editDropdownId, setEditDropdownId] = useState<string | null>(null);

  return (
    <ModalShell
      isOpen={isOpen}
      onClose={onClose}
      maxWidth="max-w-4xl"
      title="Activities summary"
    >
      <div className="space-y-6 pt-1">
        {/* Main Tabs */}
        <SegmentedTabs
          variant="underline"
          tabs={[
            { id: 'analytics', label: 'Analytics', icon: <BarChart3 className="w-4 h-4" /> },
            { id: 'review', label: 'Review Sessions', icon: <Clock className="w-4 h-4" /> },
          ]}
          activeTab={mainTab}
          onChange={(id) => setMainTab(id as 'analytics' | 'review')}
        />

        {mainTab === 'analytics' ? (
          <div className="space-y-6">
            {/* Period Pills */}
            <div className="flex items-center gap-2">
              <button
                onClick={() => setPeriod('today')}
                className={`px-6 py-2 rounded-xl text-xs font-semibold transition-all ${
                  period === 'today'
                    ? 'bg-white/20 text-white font-bold'
                    : 'bg-white/5 text-white/50 hover:text-white'
                }`}
              >
                Today
              </button>
              <button
                disabled
                className="px-6 py-2 rounded-xl text-xs font-semibold bg-white/5 text-white/30 cursor-not-allowed flex items-center gap-1.5"
              >
                <span>This week</span>
                <span className="text-[10px]">🔒</span>
              </button>
              <button
                disabled
                className="px-6 py-2 rounded-xl text-xs font-semibold bg-white/5 text-white/30 cursor-not-allowed flex items-center gap-1.5"
              >
                <span>This month</span>
                <span className="text-[10px]">🔒</span>
              </button>
            </div>

            {/* Metrics Grid — matches reference: 3 across top, 2 across bottom */}
            <div className="grid grid-cols-3 gap-4">
              <div className="bg-black/40 border border-white/10 rounded-2xl p-5 space-y-2">
                <BarChart3 className="w-5 h-5 text-white/70" />
                <div className="text-xs text-white/60">Total Sessions</div>
                <div className="text-2xl font-bold text-white">1</div>
              </div>

              <div className="bg-black/40 border border-white/10 rounded-2xl p-5 space-y-2">
                <Clock className="w-5 h-5 text-white/70" />
                <div className="text-xs text-white/60">Focused Time</div>
                <div className="text-2xl font-bold text-white">0m</div>
              </div>

              <div className="bg-black/40 border border-white/10 rounded-2xl p-5 space-y-2">
                <Flame className="w-5 h-5 text-white/70" />
                <div className="text-xs text-white/60">Best Sessions</div>
                <div className="text-2xl font-bold text-white">0</div>
              </div>

              <div className="bg-black/40 border border-white/10 rounded-2xl p-5 space-y-2">
                <CheckSquare className="w-5 h-5 text-white/70" />
                <div className="text-xs text-white/60">Tasks completed</div>
                <div className="text-2xl font-bold text-white">0</div>
              </div>

              <div className="bg-black/40 border border-white/10 rounded-2xl p-5 space-y-2 col-span-2">
                <Sparkles className="w-5 h-5 text-white/70" />
                <div className="text-xs text-white/60">Focus Score</div>
                <div className="text-xl text-white/40 tracking-widest font-mono pt-1">☆☆☆☆☆</div>
              </div>
            </div>

            {/* Daily Bar Chart — with Y-axis labels on left */}
            <div className="bg-black/40 border border-white/10 rounded-2xl p-5 space-y-3">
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

              {/* Chart with Y-axis labels */}
              <div className="flex gap-3">
                {/* Y-axis labels */}
                <div className="flex flex-col justify-between text-[10px] text-white/40 text-right py-1 shrink-0 w-6">
                  <span>1m</span>
                  <span></span>
                  <span>75m</span>
                </div>

                {/* Bar area */}
                <div className="flex-1 space-y-1">
                  <div className="h-32 flex items-end justify-end gap-2 pt-6 border-b border-white/10 px-4">
                    <div className="w-5 bg-emerald-500 rounded-t h-[60%]" title="1m focus" />
                  </div>
                  <div className="flex justify-between text-[10px] text-white/40 px-1">
                    <span>12AM</span>
                    <span>4AM</span>
                    <span>8AM</span>
                    <span>12PM</span>
                    <span>4PM</span>
                    <span>8PM</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Digital Habits Promotion Card — in Analytics tab (matches reference screenshot 8) */}
            <div className="bg-black/40 border border-white/10 rounded-2xl p-6 text-center space-y-3">
              <div className="w-12 h-12 rounded-full bg-white/10 flex items-center justify-center mx-auto text-white">
                <Globe className="w-6 h-6" />
              </div>
              <h4 className="text-sm font-bold text-white">Track Your Digital Habits</h4>
              <p className="text-xs text-white/60 max-w-sm mx-auto">
                Install our secure Chrome extension to visualize your browsing patterns and reclaim your focus.
              </p>
              <button
                onClick={() => {
                  toast.info('Opening Chrome Web Store...');
                  window.open('https://chrome.google.com', '_blank');
                }}
                className="inline-flex items-center gap-2 bg-white text-black font-bold text-xs px-5 py-2.5 rounded-full hover:bg-neutral-200 transition-colors"
              >
                <Globe className="w-3.5 h-3.5" />
                <span>Install Extension</span>
              </button>
            </div>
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
                  {/* Timeline dot */}
                  <div className="absolute -left-[31px] top-4 w-2.5 h-2.5 rounded-full bg-white border-2 border-[#0b0b0d]" />

                  <span className="text-xs text-white/50 pt-3 font-mono shrink-0">{session.time}</span>

                  <div className="flex-1 bg-black/40 border border-white/10 rounded-2xl p-4 space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Clock className="w-4 h-4 text-white/70" />
                        <span className="text-xs font-bold text-white">{session.duration}</span>
                        <span className="bg-emerald-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
                          {session.tag}
                        </span>
                      </div>
                      <button
                        onClick={() => onDeleteSession && onDeleteSession(session.id)}
                        className="text-white/40 hover:text-red-400 p-1"
                        title="Delete session"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    {/* Edit control — matches reference: "Edit ▼" */}
                    <div className="relative">
                      <button
                        onClick={() => setEditDropdownId(editDropdownId === session.id ? null : session.id)}
                        className="flex items-center gap-1.5 text-xs text-white/60 hover:text-white transition-colors"
                      >
                        <Pencil className="w-3 h-3" />
                        <span>Edit</span>
                        <ChevronRight className="w-3 h-3 rotate-90" />
                      </button>
                    </div>

                    {/* Inline note */}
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
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </ModalShell>
  );
};
