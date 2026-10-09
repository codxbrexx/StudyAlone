import { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  BookHeart,
  Flame,
  Star,
  Clock,
  Search,
  X,
  Tag,
  Lightbulb,
  Trophy,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  SlidersHorizontal,
  Zap,
  Brain,
  FileText,
  CalendarDays,
  Loader2,
  Sparkles,
  BarChart3,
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
  subject?: string;
  tags?: string[];
  keyInsights?: string;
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

const FILTER_TABS: { id: FilterMode; label: string; icon: typeof Flame }[] = [
  { id: 'all',        label: 'All',           icon: BookHeart  },
  { id: 'milestones', label: 'Breakthroughs', icon: Flame      },
  { id: 'week',       label: 'This Week',     icon: CalendarDays },
  { id: 'month',      label: 'This Month',    icon: BarChart3  },
];

// ── Format helpers ────────────────────────────────────────────────────────────
function fmtDate(iso: string) {
  return new Date(iso).toLocaleDateString('en-US', {
    weekday: 'short', month: 'short', day: 'numeric',
  });
}
function fmtTime(iso: string) {
  return new Date(iso).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
}
function fmtDuration(secs: number) {
  const h = Math.floor(secs / 3600);
  const m = Math.round((secs % 3600) / 60);
  if (h) return `${h}h ${m}m`;
  return `${m}m`;
}

// ── Star display ──────────────────────────────────────────────────────────────
function StarDisplay({ value, color }: { value: number; color: string }) {
  return (
    <span className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((n) => (
        <Star
          key={n}
          className={`w-3 h-3 ${n <= value ? color : 'text-white/10'}`}
          style={n <= value ? { fill: 'currentColor' } : {}}
          strokeWidth={n <= value ? 0 : 1.5}
        />
      ))}
    </span>
  );
}

// ── Single journal card ───────────────────────────────────────────────────────
function JournalCard({ entry, onTagClick }: { entry: JournalEntry; onTagClick: (t: string) => void }) {
  const [expanded, setExpanded] = useState(false);

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      className="relative rounded-2xl overflow-hidden group"
      style={{
        background: '#1a1a1c',
        border: entry.milestone
          ? '1px solid rgba(251,191,36,0.25)'
          : '1px solid rgba(255,255,255,0.07)',
        boxShadow: entry.milestone
          ? '0 0 24px rgba(251,191,36,0.06)'
          : 'none',
      }}
    >
      {/* Breakthrough top gradient */}
      {entry.milestone && (
        <div
          className="absolute top-0 inset-x-0 h-[2px]"
          style={{ background: 'linear-gradient(90deg, #f59e0b, #fb923c, #fbbf24)' }}
        />
      )}

      <div className="p-5">
        {/* ── Row 1: Milestone badge + date/time ── */}
        <div className="flex items-start justify-between gap-3 mb-3">
          <div className="flex items-center gap-2 flex-wrap">
            {entry.milestone && (
              <span
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider"
                style={{ background: 'rgba(251,191,36,0.12)', border: '1px solid rgba(251,191,36,0.25)', color: '#fbbf24' }}
              >
                <Flame className="w-3 h-3" />
                Breakthrough
              </span>
            )}
            {entry.subject && (
              <span
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-semibold"
                style={{ background: 'rgba(99,102,241,0.12)', border: '1px solid rgba(99,102,241,0.2)', color: '#a5b4fc' }}
              >
                <BookOpen className="w-2.5 h-2.5" />
                {entry.subject}
              </span>
            )}
          </div>
          <div className="text-right shrink-0">
            <p className="text-[12px] font-semibold" style={{ color: 'rgba(255,255,255,0.55)' }}>
              {fmtDate(entry.startTime)}
            </p>
            <p className="text-[10px]" style={{ color: 'rgba(255,255,255,0.25)' }}>
              {fmtTime(entry.startTime)}
            </p>
          </div>
        </div>

        {/* ── Reflection ── */}
        {entry.reflection && (
          <div className="mb-3">
            <p
              className={`text-[13px] leading-relaxed ${!expanded ? 'line-clamp-3' : ''}`}
              style={{ color: 'rgba(255,255,255,0.75)' }}
            >
              {entry.reflection}
            </p>
            {entry.reflection.length > 140 && (
              <button
                onClick={() => setExpanded(!expanded)}
                className="text-[11px] font-semibold mt-1 transition-colors cursor-pointer"
                style={{ color: 'rgba(99,102,241,0.7)' }}
              >
                {expanded ? '↑ Show less' : '↓ Read more'}
              </button>
            )}
          </div>
        )}

        {/* ── Key insights ── */}
        {entry.keyInsights && (
          <div
            className="mb-3 px-3 py-2.5 rounded-xl"
            style={{ background: 'rgba(251,191,36,0.06)', border: '1px solid rgba(251,191,36,0.12)' }}
          >
            <div className="flex items-start gap-2">
              <Lightbulb className="w-3.5 h-3.5 mt-0.5 shrink-0 text-amber-400" />
              <p
                className={`text-[12px] font-mono leading-relaxed ${!expanded ? 'line-clamp-2' : ''}`}
                style={{ color: 'rgba(251,191,36,0.85)' }}
              >
                {entry.keyInsights}
              </p>
            </div>
          </div>
        )}

        {/* ── Footer: stats + tags ── */}
        <div className="flex items-center justify-between gap-3 mt-2">
          {/* Stats */}
          <div className="flex items-center gap-3 flex-wrap">
            <span className="flex items-center gap-1 text-[11px]" style={{ color: 'rgba(255,255,255,0.3)' }}>
              <Clock className="w-3 h-3" />
              {fmtDuration(entry.duration)}
            </span>
            {entry.energyRating != null && entry.energyRating > 0 && (
              <span className="flex items-center gap-1">
                <Zap className="w-3 h-3 text-amber-400" />
                <StarDisplay value={entry.energyRating} color="text-amber-400" />
              </span>
            )}
            {entry.focusQuality != null && entry.focusQuality > 0 && (
              <span className="flex items-center gap-1">
                <Brain className="w-3 h-3 text-violet-400" />
                <StarDisplay value={entry.focusQuality} color="text-violet-400" />
              </span>
            )}
            {entry.linkedDocumentId && (
              <span className="flex items-center gap-1 text-[11px]" style={{ color: 'rgba(52,211,153,0.7)' }}>
                <FileText className="w-3 h-3" />
                {entry.linkedDocumentId.title}
              </span>
            )}
            {entry.task && (
              <span className="flex items-center gap-1 text-[11px]" style={{ color: 'rgba(255,255,255,0.3)' }}>
                ↗ {entry.task.title}
              </span>
            )}
          </div>

          {/* Tags */}
          {entry.tags && entry.tags.length > 0 && (
            <div className="flex items-center gap-1 flex-wrap justify-end">
              {entry.tags.map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => onTagClick(t)}
                  className="px-2 py-0.5 rounded-lg text-[10px] font-semibold cursor-pointer transition-all hover:opacity-80"
                  style={{ background: 'rgba(99,102,241,0.12)', color: 'rgba(165,180,252,0.8)' }}
                >
                  #{t}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
}

// ── Timeline group (day) ──────────────────────────────────────────────────────
function TimelineDay({ date, entries, onTagClick }: {
  date: string;
  entries: JournalEntry[];
  onTagClick: (t: string) => void;
}) {
  return (
    <div className="relative">
      {/* Day label */}
      <div className="flex items-center gap-3 mb-3">
        <div
          className="px-3 py-1 rounded-full text-[11px] font-bold shrink-0"
          style={{
            background: 'rgba(255,255,255,0.05)',
            border: '1px solid rgba(255,255,255,0.08)',
            color: 'rgba(255,255,255,0.45)',
          }}
        >
          {date}
        </div>
        <div className="flex-1 h-px" style={{ background: 'rgba(255,255,255,0.05)' }} />
        <span className="text-[10px] shrink-0" style={{ color: 'rgba(255,255,255,0.2)' }}>
          {entries.length} session{entries.length > 1 ? 's' : ''}
        </span>
      </div>

      {/* Cards */}
      <div className="space-y-3 pl-0">
        {entries.map((e) => (
          <JournalCard key={e._id} entry={e} onTagClick={onTagClick} />
        ))}
      </div>
    </div>
  );
}

// ── Fetch helper ──────────────────────────────────────────────────────────────
async function fetchJournal(
  filter: FilterMode,
  page: number,
  search: string,
  tag: string,
): Promise<JournalResponse> {
  const params = new URLSearchParams({ page: String(page) });
  if (filter === 'milestones') params.set('milestones', 'true');
  if (search.trim()) params.set('search', search.trim());
  if (tag) params.set('tag', tag);

  const { data } = await api.get<JournalResponse>(`/sessions/journal?${params}`);

  // Client-side date cut-off for week/month
  if (filter === 'week' || filter === 'month') {
    const cutoff = new Date();
    cutoff.setDate(cutoff.getDate() - (filter === 'week' ? 7 : 30));
    const filtered = data.entries.filter((e) => new Date(e.startTime) >= cutoff);
    return { ...data, entries: filtered, total: filtered.length };
  }

  return data;
}

// ── Group entries by day ──────────────────────────────────────────────────────
function groupByDay(entries: JournalEntry[]) {
  const groups: Record<string, JournalEntry[]> = {};
  entries.forEach((e) => {
    const day = new Date(e.startTime).toLocaleDateString('en-US', {
      weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
    });
    if (!groups[day]) groups[day] = [];
    groups[day].push(e);
  });
  return Object.entries(groups);
}

// ── Page ──────────────────────────────────────────────────────────────────────
export function JournalPage() {
  const [filter, setFilter] = useState<FilterMode>('all');
  const [page, setPage]     = useState(1);
  const [search, setSearch] = useState('');
  const [activeTag, setActiveTag] = useState('');
  const [data, setData]     = useState<JournalResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [showSearch, setShowSearch] = useState(false);
  const searchRef = useRef<HTMLInputElement>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const result = await fetchJournal(filter, page, search, activeTag);
      setData(result);
    } catch {
      toast.error('Failed to load journal entries');
    } finally {
      setLoading(false);
    }
  }, [filter, page, search, activeTag]);

  useEffect(() => { load(); }, [load]);

  const changeFilter = (f: FilterMode) => { setFilter(f); setPage(1); };
  const handleTagClick = (t: string) => {
    setActiveTag((prev) => (prev === t ? '' : t));
    setPage(1);
  };

  // Stats
  const allEntries    = data?.entries ?? [];
  const totalEntries  = data?.total ?? 0;
  const milestones    = allEntries.filter((e) => e.milestone).length;
  const avgEnergy = (() => {
    const s = allEntries.filter((e) => e.energyRating);
    return s.length ? (s.reduce((a, e) => a + (e.energyRating ?? 0), 0) / s.length).toFixed(1) : null;
  })();
  const avgFocus = (() => {
    const s = allEntries.filter((e) => e.focusQuality);
    return s.length ? (s.reduce((a, e) => a + (e.focusQuality ?? 0), 0) / s.length).toFixed(1) : null;
  })();

  const grouped = groupByDay(allEntries);

  return (
    <div className="animate-fade-in max-w-2xl mx-auto px-4 py-6 space-y-5">

      {/* ── Hero card ── */}
      <div
        className="rounded-2xl p-6 relative overflow-hidden"
        style={{ background: '#1a1a1c', border: '1px solid rgba(255,255,255,0.07)' }}
      >
        {/* Decorative gradient */}
        <div
          className="absolute inset-0 opacity-40"
          style={{ background: 'radial-gradient(ellipse at 80% 0%, rgba(99,102,241,0.15), transparent 60%)' }}
        />
        <div className="relative">
          <div className="flex items-start justify-between gap-4">
            <div>
              <div
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider mb-3"
                style={{ background: 'rgba(99,102,241,0.12)', border: '1px solid rgba(99,102,241,0.25)', color: '#a5b4fc' }}
              >
                <BookHeart className="w-3 h-3" />
                Learning Journal
              </div>
              <h1 className="text-[22px] font-bold text-white">Your Study Memoir</h1>
              <p className="text-[12px] mt-1 max-w-xs" style={{ color: 'rgba(255,255,255,0.4)' }}>
                Every session you reflect on builds a searchable personal knowledge archive.
              </p>
            </div>

            {/* Stats */}
            <div className="flex items-center gap-5 shrink-0">
              <div className="text-center">
                <p className="text-[22px] font-black text-white">{totalEntries}</p>
                <p className="text-[9px] uppercase tracking-wider font-bold" style={{ color: 'rgba(255,255,255,0.3)' }}>Sessions</p>
              </div>
              <div className="w-px h-8" style={{ background: 'rgba(255,255,255,0.08)' }} />
              <div className="text-center">
                <p className="text-[22px] font-black" style={{ color: '#fbbf24' }}>{milestones}</p>
                <p className="text-[9px] uppercase tracking-wider font-bold" style={{ color: 'rgba(255,255,255,0.3)' }}>Breakthroughs</p>
              </div>
              {avgFocus && (
                <>
                  <div className="w-px h-8" style={{ background: 'rgba(255,255,255,0.08)' }} />
                  <div className="text-center">
                    <p className="text-[22px] font-black" style={{ color: '#a78bfa' }}>
                      {avgFocus}<span className="text-[14px] opacity-50">/5</span>
                    </p>
                    <p className="text-[9px] uppercase tracking-wider font-bold" style={{ color: 'rgba(255,255,255,0.3)' }}>Avg Focus</p>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* ── Filter + Search bar ── */}
      <div
        className="rounded-2xl overflow-hidden"
        style={{ background: '#1a1a1c', border: '1px solid rgba(255,255,255,0.07)' }}
      >
        {/* Tabs */}
        <div className="flex items-center gap-1 p-1.5">
          {FILTER_TABS.map((tab) => {
            const Icon = tab.icon;
            const active = filter === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => changeFilter(tab.id)}
                className="flex-1 flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl text-[12px] font-semibold transition-all cursor-pointer"
                style={{
                  background: active ? 'rgba(255,255,255,0.9)' : 'transparent',
                  color: active ? '#000' : 'rgba(255,255,255,0.4)',
                }}
              >
                <Icon className="w-3 h-3" />
                <span className="hidden sm:inline">{tab.label}</span>
              </button>
            );
          })}
          <button
            onClick={() => {
              setShowSearch((v) => !v);
              setTimeout(() => searchRef.current?.focus(), 80);
            }}
            className="w-9 h-9 rounded-xl flex items-center justify-center transition-all cursor-pointer"
            style={{
              background: showSearch || search ? 'rgba(99,102,241,0.15)' : 'transparent',
              color: showSearch || search ? '#a5b4fc' : 'rgba(255,255,255,0.3)',
            }}
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Search + Tag area */}
        <AnimatePresence>
          {showSearch && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="overflow-hidden"
            >
              <div className="px-3 pb-3 pt-0 space-y-2">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5" style={{ color: 'rgba(255,255,255,0.25)' }} />
                  <input
                    ref={searchRef}
                    value={search}
                    onChange={(e) => { setSearch(e.target.value); setPage(1); }}
                    placeholder="Search reflections, subjects, tags, insights..."
                    className="w-full pl-9 pr-9 py-2.5 rounded-xl text-[13px] outline-none transition-all"
                    style={{
                      background: '#202022',
                      border: '1px solid rgba(255,255,255,0.09)',
                      color: 'rgba(255,255,255,0.8)',
                    }}
                  />
                  {search && (
                    <button
                      onClick={() => { setSearch(''); setPage(1); }}
                      className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer"
                      style={{ color: 'rgba(255,255,255,0.25)' }}
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
                {activeTag && (
                  <div className="flex items-center gap-2">
                    <span className="text-[11px]" style={{ color: 'rgba(255,255,255,0.35)' }}>Filtering by tag:</span>
                    <button
                      onClick={() => setActiveTag('')}
                      className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg text-[11px] font-semibold cursor-pointer"
                      style={{ background: 'rgba(99,102,241,0.15)', color: '#a5b4fc' }}
                    >
                      <Tag className="w-2.5 h-2.5" />
                      #{activeTag}
                      <X className="w-2.5 h-2.5 ml-0.5" />
                    </button>
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Active tag pill (when search closed) */}
      {activeTag && !showSearch && (
        <div className="flex items-center gap-2">
          <span className="text-[11px]" style={{ color: 'rgba(255,255,255,0.35)' }}>Tag filter:</span>
          <button
            onClick={() => setActiveTag('')}
            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-semibold cursor-pointer"
            style={{ background: 'rgba(99,102,241,0.12)', border: '1px solid rgba(99,102,241,0.2)', color: '#a5b4fc' }}
          >
            <Tag className="w-2.5 h-2.5" />#{activeTag}
            <X className="w-2.5 h-2.5" />
          </button>
        </div>
      )}

      {/* ── Content ── */}
      {loading ? (
        <div className="flex justify-center py-20">
          <Loader2 className="w-6 h-6 animate-spin" style={{ color: 'rgba(255,255,255,0.3)' }} />
        </div>
      ) : allEntries.length === 0 ? (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col items-center justify-center py-20 text-center gap-4"
        >
          <div
            className="w-14 h-14 rounded-2xl flex items-center justify-center"
            style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.07)' }}
          >
            {search || activeTag
              ? <Search className="w-6 h-6" style={{ color: 'rgba(255,255,255,0.25)' }} />
              : <Sparkles className="w-6 h-6" style={{ color: 'rgba(255,255,255,0.25)' }} />}
          </div>
          <div>
            <h3 className="text-[15px] font-bold" style={{ color: 'rgba(255,255,255,0.6)' }}>
              {search || activeTag ? 'No results found' : 'Your journal is empty'}
            </h3>
            <p className="text-[13px] mt-1 max-w-xs mx-auto" style={{ color: 'rgba(255,255,255,0.3)' }}>
              {search || activeTag
                ? 'Try a different search or clear the filter'
                : 'Complete a focus session and add a reflection to start building your memoir'}
            </p>
          </div>
          {(search || activeTag) && (
            <button
              onClick={() => { setSearch(''); setActiveTag(''); }}
              className="px-4 py-2 rounded-xl text-[12px] font-semibold cursor-pointer transition-all"
              style={{ background: 'rgba(255,255,255,0.07)', color: 'rgba(255,255,255,0.5)' }}
            >
              Clear filters
            </button>
          )}
        </motion.div>
      ) : (
        <div className="space-y-6">
          <AnimatePresence mode="popLayout">
            {grouped.map(([day, entries]) => (
              <TimelineDay key={day} date={day} entries={entries} onTagClick={handleTagClick} />
            ))}
          </AnimatePresence>

          {/* Pagination */}
          {(data?.totalPages ?? 1) > 1 && (
            <div className="flex items-center justify-center gap-3 pt-2">
              <button
                disabled={page <= 1}
                onClick={() => setPage((p) => p - 1)}
                className="w-9 h-9 rounded-xl flex items-center justify-center transition-all disabled:opacity-20 cursor-pointer"
                style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.08)', color: 'rgba(255,255,255,0.5)' }}
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <span className="text-[12px] font-medium" style={{ color: 'rgba(255,255,255,0.35)' }}>
                {page} / {data?.totalPages}
              </span>
              <button
                disabled={page >= (data?.totalPages ?? 1)}
                onClick={() => setPage((p) => p + 1)}
                className="w-9 h-9 rounded-xl flex items-center justify-center transition-all disabled:opacity-20 cursor-pointer"
                style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.08)', color: 'rgba(255,255,255,0.5)' }}
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
