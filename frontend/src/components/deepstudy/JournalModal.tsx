import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  BookMarked,
  Flame,
  Star,
  FileText,
  Clock,
  ListTodo,
  Loader2,
  ChevronDown,
  ChevronUp,
  Plus,
  Send,
  Sparkles,
} from 'lucide-react';
import { ModalShell } from './ModalShell';
import api from '@/services/api';
import { useHistoryStore } from '@/store/useHistoryStore';
import { toast } from 'sonner';

interface JournalEntry {
  _id: string;
  type: string;
  startTime: string;
  duration: number;
  reflection?: string;
  energyRating?: number;
  focusQuality?: number;
  milestone?: boolean;
  linkedDocumentId?: { _id: string; title: string } | null;
  task?: { _id: string; title: string } | null;
}

interface JournalResponse {
  entries: JournalEntry[];
  page: number;
  totalPages: number;
  total: number;
}

type FilterMode = 'all' | 'milestones' | 'week' | 'month';

const FILTER_OPTIONS: { id: FilterMode; label: string }[] = [
  { id: 'all', label: 'All Entries' },
  { id: 'milestones', label: 'Breakthroughs' },
  { id: 'week', label: 'This Week' },
  { id: 'month', label: 'This Month' },
];

function StarRating({
  value,
  onChange,
  color = 'text-amber-400',
}: {
  value: number;
  onChange?: (val: number) => void;
  color?: string;
}) {
  return (
    <div className="flex gap-1">
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          key={star}
          type="button"
          disabled={!onChange}
          onClick={() => onChange && onChange(star === value ? 0 : star)}
          className={`${onChange ? 'cursor-pointer hover:scale-110 transition-transform' : 'cursor-default'}`}
        >
          <Star
            className={`w-3.5 h-3.5 ${star <= value ? `${color} fill-current` : 'text-white/20'}`}
          />
        </button>
      ))}
    </div>
  );
}

interface JournalModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const JournalModal: React.FC<JournalModalProps> = ({ isOpen, onClose }) => {
  const [filter, setFilter] = useState<FilterMode>('all');
  const [page, setPage] = useState(1);
  const [data, setData] = useState<JournalResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [showNewEntry, setShowNewEntry] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // New quick reflection state
  const [newReflection, setNewReflection] = useState('');
  const [newEnergy, setNewEnergy] = useState(4);
  const [newFocus, setNewFocus] = useState(4);
  const [isMilestone, setIsMilestone] = useState(false);

  const { addSession, fetchHistory } = useHistoryStore();

  const loadEntries = useCallback(async () => {
    if (!isOpen) return;
    setLoading(true);
    try {
      const params = new URLSearchParams({ page: String(page) });
      if (filter === 'milestones') params.set('milestones', 'true');

      const res = await api.get<JournalResponse>(`/sessions/journal?${params.toString()}`);
      let entries = res.data.entries || [];

      if (filter === 'week' || filter === 'month') {
        const cutoff = new Date();
        cutoff.setDate(cutoff.getDate() - (filter === 'week' ? 7 : 30));
        entries = entries.filter((e) => new Date(e.startTime) >= cutoff);
      }

      setData({
        ...res.data,
        entries,
        total: entries.length,
      });
    } catch {
      // If offline/guest or mock
      setData({ entries: [], page: 1, totalPages: 1, total: 0 });
    } finally {
      setLoading(false);
    }
  }, [isOpen, filter, page]);

  useEffect(() => {
    if (isOpen) {
      loadEntries();
    }
  }, [isOpen, loadEntries]);

  const handleCreateEntry = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newReflection.trim()) {
      toast.error('Please write a brief reflection note.');
      return;
    }

    setIsSubmitting(true);
    try {
      const now = new Date();
      const startTime = new Date(now.getTime() - 25 * 60 * 1000); // 25 min default session

      await addSession({
        type: 'pomodoro',
        duration: 25,
        startTime,
        endTime: now,
        note: newReflection.trim(),
      });

      // Also record reflection fields directly on the created session
      try {
        const historyRes = await api.get('/sessions?limit=1');
        const latest = historyRes.data.sessions?.[0];
        if (latest?._id) {
          await api.patch(`/sessions/${latest._id}`, {
            reflection: newReflection.trim(),
            energyRating: newEnergy,
            focusQuality: newFocus,
            milestone: isMilestone,
          });
        }
      } catch {}

      toast.success(isMilestone ? 'Breakthrough milestone recorded!' : 'Journal reflection saved!');
      setNewReflection('');
      setIsMilestone(false);
      setShowNewEntry(false);
      await fetchHistory();
      await loadEntries();
    } catch {
      toast.error('Failed to save reflection');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <ModalShell
      isOpen={isOpen}
      onClose={onClose}
      maxWidth="max-w-3xl"
      title={
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-amber-500/20 border border-amber-500/30 flex items-center justify-center shrink-0 shadow-sm">
            <BookMarked className="w-4 h-4 text-amber-400" />
          </div>
          <div>
            <h3 className="text-sm sm:text-base font-bold text-white tracking-tight">
              Learning Journal & Reflections
            </h3>
            <p className="text-[11px] text-white/50">
              Review focus debriefs, breakthroughs, and cognitive takeaways
            </p>
          </div>
        </div>
      }
      headerRight={
        <button
          onClick={() => setShowNewEntry((prev) => !prev)}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 border border-amber-500/40 text-amber-300 text-xs font-semibold transition-all cursor-pointer shadow-sm"
        >
          <Plus className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">New Reflection</span>
        </button>
      }
    >
      <div className="p-4 sm:p-6 space-y-4 max-h-[75vh] overflow-y-auto font-sans scrollbar-hide">
        {/* Quick New Reflection Form */}
        <AnimatePresence>
          {showNewEntry && (
            <motion.form
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              onSubmit={handleCreateEntry}
              className="p-4 rounded-2xl bg-[#131822] border border-amber-500/30 space-y-3.5 shadow-lg overflow-hidden"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-amber-300 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                  Log Learning Reflection
                </span>
                <label className="flex items-center gap-2 text-xs font-medium text-white/80 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={isMilestone}
                    onChange={(e) => setIsMilestone(e.target.checked)}
                    className="rounded border-white/20 text-amber-500 focus:ring-0 w-3.5 h-3.5 bg-black/40"
                  />
                  <span className={isMilestone ? 'text-amber-400 font-bold' : 'text-white/60'}>
                    Mark as Breakthrough
                  </span>
                </label>
              </div>

              <textarea
                value={newReflection}
                onChange={(e) => setNewReflection(e.target.value)}
                placeholder="What did you learn or accomplish? Note any cognitive breakthroughs, obstacles overcome, or key concepts..."
                rows={3}
                className="w-full bg-[#0B0E14] border border-white/10 rounded-xl p-3 text-xs text-white placeholder:text-white/30 focus:outline-none focus:border-amber-500/50 resize-none transition-colors"
              />

              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <div className="flex items-center gap-4 text-xs text-white/70">
                  <div className="flex items-center gap-1.5">
                    <span className="text-[11px] text-white/50">Energy:</span>
                    <StarRating value={newEnergy} onChange={setNewEnergy} color="text-amber-400" />
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="text-[11px] text-white/50">Focus:</span>
                    <StarRating value={newFocus} onChange={setNewFocus} color="text-violet-400" />
                  </div>
                </div>

                <div className="flex items-center gap-2 ml-auto">
                  <button
                    type="button"
                    onClick={() => setShowNewEntry(false)}
                    className="px-3 py-1.5 rounded-xl text-xs text-white/60 hover:text-white transition-colors cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmitting || !newReflection.trim()}
                    className="flex items-center gap-1.5 px-4 py-1.5 rounded-xl bg-amber-500 text-black font-bold text-xs hover:bg-amber-400 transition-colors disabled:opacity-50 cursor-pointer shadow-md"
                  >
                    {isSubmitting ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Send className="w-3.5 h-3.5" />
                    )}
                    <span>Save Entry</span>
                  </button>
                </div>
              </div>
            </motion.form>
          )}
        </AnimatePresence>

        {/* Filter Pills */}
        <div className="flex items-center gap-1.5 bg-[#131822] p-1 rounded-xl border border-white/5 overflow-x-auto">
          {FILTER_OPTIONS.map((f) => (
            <button
              key={f.id}
              onClick={() => {
                setFilter(f.id);
                setPage(1);
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer shrink-0 ${
                filter === f.id
                  ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40 shadow-sm'
                  : 'text-white/60 hover:text-white hover:bg-white/5'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        {/* Entries List */}
        {loading ? (
          <div className="py-12 flex flex-col items-center justify-center gap-3 text-white/50">
            <Loader2 className="w-6 h-6 animate-spin text-amber-400" />
            <p className="text-xs">Loading journal entries...</p>
          </div>
        ) : !data?.entries || data.entries.length === 0 ? (
          <div className="py-12 px-4 text-center rounded-2xl bg-white/[0.02] border border-white/5 space-y-2">
            <BookMarked className="w-8 h-8 text-white/20 mx-auto" />
            <h4 className="text-xs font-bold text-white/70">No reflections found in this filter</h4>
            <p className="text-[11px] text-white/40 max-w-sm mx-auto">
              Finish a study session or click &quot;New Reflection&quot; above to capture insights and breakthrough moments.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {data.entries.map((entry) => (
              <JournalEntryCard key={entry._id} entry={entry} />
            ))}
          </div>
        )}

        {/* Pagination Controls */}
        {data && data.totalPages > 1 && (
          <div className="flex items-center justify-between pt-2 border-t border-white/10 text-xs text-white/60">
            <span>
              Page {data.page} of {data.totalPages}
            </span>
            <div className="flex gap-2">
              <button
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="px-3 py-1 rounded-lg bg-white/5 hover:bg-white/10 disabled:opacity-30 cursor-pointer"
              >
                Previous
              </button>
              <button
                disabled={page >= data.totalPages}
                onClick={() => setPage((p) => p + 1)}
                className="px-3 py-1 rounded-lg bg-white/5 hover:bg-white/10 disabled:opacity-30 cursor-pointer"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>
    </ModalShell>
  );
};

function JournalEntryCard({ entry }: { entry: JournalEntry }) {
  const [expanded, setExpanded] = useState(false);
  const date = new Date(entry.startTime);
  const durationMins = Math.round((entry.duration || 0) / 60);

  return (
    <div
      className={`relative bg-[#0F1319] border rounded-2xl p-4 transition-all ${
        entry.milestone
          ? 'border-amber-500/40 bg-gradient-to-br from-[#181512] to-[#0F1319] shadow-[0_0_20px_rgba(245,158,11,0.08)]'
          : 'border-white/10 hover:border-white/20'
      }`}
    >
      {/* Milestone Breakthrough Ribbon */}
      {entry.milestone && (
        <div className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-500/20 border border-amber-500/30 text-amber-400 text-[10px] font-bold uppercase tracking-wider mb-2.5">
          <Flame className="w-3 h-3" />
          <span>Breakthrough</span>
        </div>
      )}

      <div className="space-y-2">
        {/* Meta Header */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-white">
              {date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}
            </span>
            <span className="text-[10px] text-white/40 font-mono">
              {date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
            </span>
            {durationMins > 0 && (
              <span className="inline-flex items-center gap-1 text-[10px] text-white/50 bg-white/5 px-2 py-0.5 rounded-md">
                <Clock className="w-2.5 h-2.5" />
                {durationMins}m
              </span>
            )}
          </div>

          {/* Star Ratings */}
          <div className="flex items-center gap-3">
            {entry.energyRating && entry.energyRating > 0 ? (
              <div className="flex items-center gap-1">
                <span className="text-[10px] text-white/40">Energy</span>
                <StarRating value={entry.energyRating} color="text-amber-400" />
              </div>
            ) : null}
            {entry.focusQuality && entry.focusQuality > 0 ? (
              <div className="flex items-center gap-1">
                <span className="text-[10px] text-white/40">Focus</span>
                <StarRating value={entry.focusQuality} color="text-violet-400" />
              </div>
            ) : null}
          </div>
        </div>

        {/* Task & Linked Document Tags */}
        <div className="flex flex-wrap gap-1.5">
          {entry.task?.title && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-violet-500/10 border border-violet-500/20 text-violet-300 text-[10px] font-medium">
              <ListTodo className="w-2.5 h-2.5" />
              {entry.task.title}
            </span>
          )}
          {entry.linkedDocumentId?.title && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 text-[10px] font-medium">
              <FileText className="w-2.5 h-2.5" />
              {entry.linkedDocumentId.title}
            </span>
          )}
        </div>

        {/* Reflection Content */}
        {entry.reflection && (
          <div className="pt-1">
            <p
              className={`text-xs text-white/80 leading-relaxed ${
                !expanded && entry.reflection.length > 120 ? 'line-clamp-2' : ''
              }`}
            >
              {entry.reflection}
            </p>
            {entry.reflection.length > 120 && (
              <button
                onClick={() => setExpanded(!expanded)}
                className="inline-flex items-center gap-1 text-[10px] text-amber-400 hover:text-amber-300 font-semibold pt-1 cursor-pointer"
              >
                {expanded ? (
                  <>
                    <ChevronUp className="w-3 h-3" /> Show less
                  </>
                ) : (
                  <>
                    <ChevronDown className="w-3 h-3" /> Read full entry
                  </>
                )}
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
