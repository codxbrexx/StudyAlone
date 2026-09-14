import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  BookMarked,
  Flame,
  Star,
  FileText,
  Clock,
  Filter,
  ChevronDown,
  ChevronUp,
  ListTodo,
  Loader2,
  Sparkles,
} from 'lucide-react';
import api from '@/services/api';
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

function StarRow({ value, color }: { value: number; color: string }) {
  return (
    <div className="flex gap-0.5">
      {[1, 2, 3, 4, 5].map((n) => (
        <Star
          key={n}
          className={`h-3 w-3 ${n <= value ? `${color} fill-current` : 'text-slate-700'}`}
        />
      ))}
    </div>
  );
}

function JournalCard({ entry }: { entry: JournalEntry }) {
  const [expanded, setExpanded] = useState(false);
  const date = new Date(entry.startTime);
  const durationMins = Math.round(entry.duration / 60);

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className={`relative bg-[#0F1319] border rounded-2xl p-5 transition-all ${
        entry.milestone
          ? 'border-amber-500/30 shadow-[0_0_20px_rgba(245,158,11,0.07)]'
          : 'border-[#1E2430]'
      }`}
    >
      {/* Milestone ribbon */}
      {entry.milestone && (
        <div className="absolute -top-2.5 left-4 inline-flex items-center gap-1 px-3 py-0.5 rounded-full bg-amber-500/15 border border-amber-500/30 text-amber-400 text-[10px] font-bold uppercase tracking-wider">
          <Flame className="h-2.5 w-2.5" />
          Breakthrough
        </div>
      )}

      <div className="flex items-start justify-between gap-4">
        <div className="flex-1 space-y-3">
          {/* Meta row */}
          <div className="flex flex-wrap items-center gap-3">
            <span className="text-xs font-bold text-slate-300">
              {date.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' })}
            </span>
            <span className="text-[10px] text-slate-500 font-mono">
              {date.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
            </span>
            <span className="inline-flex items-center gap-1 text-[10px] text-slate-500 font-medium">
              <Clock className="h-3 w-3" />
              {durationMins}m
            </span>
            {entry.task && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-violet-500/10 border border-violet-500/20 text-violet-400 text-[10px] font-medium">
                <ListTodo className="h-2.5 w-2.5" />
                {entry.task.title}
              </span>
            )}
            {entry.linkedDocumentId && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-[10px] font-medium">
                <FileText className="h-2.5 w-2.5" />
                {entry.linkedDocumentId.title}
              </span>
            )}
          </div>

          {/* Star ratings */}
          {(entry.energyRating || entry.focusQuality) && (
            <div className="flex gap-4">
              {entry.energyRating && (
                <div className="flex items-center gap-1.5">
                  <span className="text-[10px] text-slate-500 font-medium">Energy</span>
                  <StarRow value={entry.energyRating} color="text-amber-400" />
                </div>
              )}
              {entry.focusQuality && (
                <div className="flex items-center gap-1.5">
                  <span className="text-[10px] text-slate-500 font-medium">Focus</span>
                  <StarRow value={entry.focusQuality} color="text-violet-400" />
                </div>
              )}
            </div>
          )}

          {/* Reflection */}
          {entry.reflection && (
            <div className="space-y-1">
              <p className={`text-sm text-slate-300 leading-relaxed ${!expanded ? 'line-clamp-2' : ''}`}>
                {entry.reflection}
              </p>
              {entry.reflection.length > 100 && (
                <button
                  onClick={() => setExpanded(!expanded)}
                  className="inline-flex items-center gap-0.5 text-[10px] text-violet-400 hover:text-violet-300 font-semibold transition-colors"
                >
                  {expanded ? (
                    <><ChevronUp className="h-3 w-3" />Show less</>
                  ) : (
                    <><ChevronDown className="h-3 w-3" />Read more</>
                  )}
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
}

async function fetchJournal(filter: FilterMode, page: number): Promise<JournalResponse> {
  const params = new URLSearchParams({ page: String(page) });
  if (filter === 'milestones') params.set('milestones', 'true');

  const { data } = await api.get<JournalResponse>(`/sessions/journal?${params.toString()}`);

  // Client-side date filter for week/month
  if (filter === 'week' || filter === 'month') {
    const cutoff = new Date();
    cutoff.setDate(cutoff.getDate() - (filter === 'week' ? 7 : 30));
    const filtered = data.entries.filter((e) => new Date(e.startTime) >= cutoff);
    return { ...data, entries: filtered, total: filtered.length };
  }

  return data;
}

export function JournalPage() {
  const [filter, setFilter] = useState<FilterMode>('all');
  const [page, setPage] = useState(1);
  const [data, setData] = useState<JournalResponse | null>(null);
  const [loading, setLoading] = useState(true);

  const loadEntries = useCallback(async () => {
    setLoading(true);
    try {
      const result = await fetchJournal(filter, page);
      setData(result);
    } catch {
      toast.error('Failed to load journal entries');
    } finally {
      setLoading(false);
    }
  }, [filter, page]);

  useEffect(() => {
    loadEntries();
  }, [loadEntries]);

  // Reset page when filter changes
  const handleFilterChange = (f: FilterMode) => {
    setFilter(f);
    setPage(1);
  };

  const totalEntries = data?.total ?? 0;
  const milestoneCount = (data?.entries ?? []).filter((e) => e.milestone).length;
  const avgFocus = (() => {
    const scored = (data?.entries ?? []).filter((e) => e.focusQuality);
    if (!scored.length) return null;
    return (scored.reduce((s, e) => s + (e.focusQuality ?? 0), 0) / scored.length).toFixed(1);
  })();

  return (
    <div className="animate-fade-in max-w-3xl mx-auto p-4 md:p-6 pb-24 space-y-6 font-sans">
      {/* Hero Header */}
      <div className="bg-[#0B0E14] border border-[#1E2430] rounded-2xl p-6 sm:p-8 shadow-2xl">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-violet-500/10 text-violet-400 border border-violet-500/20 text-xs font-bold uppercase tracking-wider">
              <BookMarked className="h-3.5 w-3.5" />
              Learning Journal
            </div>
            <h1 className="text-2xl font-bold text-white">Your Study Memoir</h1>
            <p className="text-xs text-slate-400 font-medium max-w-md">
              Every session you reflect on builds a personal archive of your intellectual growth.
            </p>
          </div>

          {/* Stats Strip */}
          <div className="flex items-center gap-4 flex-shrink-0">
            <div className="text-center">
              <p className="text-2xl font-bold text-white">{totalEntries}</p>
              <p className="text-[10px] text-slate-500 font-medium uppercase tracking-wider">Entries</p>
            </div>
            <div className="w-px h-10 bg-[#1E2430]" />
            <div className="text-center">
              <p className="text-2xl font-bold text-amber-400">{milestoneCount}</p>
              <p className="text-[10px] text-slate-500 font-medium uppercase tracking-wider">Breakthroughs</p>
            </div>
            {avgFocus && (
              <>
                <div className="w-px h-10 bg-[#1E2430]" />
                <div className="text-center">
                  <p className="text-2xl font-bold text-violet-400">{avgFocus}<span className="text-base">/5</span></p>
                  <p className="text-[10px] text-slate-500 font-medium uppercase tracking-wider">Avg Focus</p>
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="bg-[#0B0E14]/80 p-1.5 rounded-2xl border border-[#1E2430] flex items-center gap-1 overflow-x-auto">
        {FILTER_OPTIONS.map((opt) => (
          <button
            key={opt.id}
            onClick={() => handleFilterChange(opt.id)}
            className={`flex-shrink-0 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
              filter === opt.id
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'
            }`}
          >
            {opt.id === 'milestones' && <Flame className="inline h-3 w-3 mr-1" />}
            {opt.label}
          </button>
        ))}
        <span className="ml-auto text-[10px] text-slate-600 font-medium flex items-center gap-1 pr-2 flex-shrink-0">
          <Filter className="h-3 w-3" />
          {totalEntries} results
        </span>
      </div>

      {/* Entries */}
      {loading ? (
        <div className="flex justify-center py-16">
          <Loader2 className="h-6 w-6 animate-spin text-violet-400" />
        </div>
      ) : (data?.entries ?? []).length === 0 ? (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col items-center justify-center py-20 text-center space-y-4"
        >
          <div className="w-16 h-16 rounded-2xl bg-violet-500/10 border border-violet-500/20 flex items-center justify-center">
            <Sparkles className="h-7 w-7 text-violet-400" />
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-200">Your journal is empty</h3>
            <p className="text-sm text-slate-500 max-w-xs mt-1">
              Complete a focus session and add a reflection to start building your learning journal.
            </p>
          </div>
        </motion.div>
      ) : (
        <div className="space-y-3">
          <AnimatePresence mode="popLayout">
            {(data?.entries ?? []).map((entry) => (
              <JournalCard key={entry._id} entry={entry} />
            ))}
          </AnimatePresence>

          {/* Pagination */}
          {(data?.totalPages ?? 1) > 1 && (
            <div className="flex items-center justify-center gap-3 pt-4">
              <button
                disabled={page <= 1}
                onClick={() => setPage((p) => p - 1)}
                className="px-4 py-2 rounded-xl border border-[#1E2430] text-sm text-slate-400 disabled:opacity-30 hover:bg-white/5 transition-all"
              >
                Previous
              </button>
              <span className="text-xs text-slate-500 font-mono">
                Page {page} of {data?.totalPages}
              </span>
              <button
                disabled={page >= (data?.totalPages ?? 1)}
                onClick={() => setPage((p) => p + 1)}
                className="px-4 py-2 rounded-xl border border-[#1E2430] text-sm text-slate-400 disabled:opacity-30 hover:bg-white/5 transition-all"
              >
                Next
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
