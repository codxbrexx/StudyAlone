import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  Star,
  Flame,
  CheckCircle2,
  FileText,
  Zap,
  Brain,
  Tag,
  Lightbulb,
  BookOpen,
  ChevronRight,
  Sparkles,
} from 'lucide-react';
import { useHistoryStore } from '@/store/useHistoryStore';
import { fetchDocuments } from '@/services/aiApi';
import { toast } from 'sonner';

interface Document {
  _id: string;
  title: string;
}

const ENERGY_LABELS = ['Drained', 'Low', 'Neutral', 'Good', 'Peak ⚡'];
const FOCUS_LABELS  = ['Scattered', 'Distracted', 'Moderate', 'Sharp', 'Deep Flow 🌊'];

// ── Star rating component ────────────────────────────────────────────────────
function StarRating({
  value, onChange, activeColor, hoverColor, labels,
}: {
  value: number;
  onChange: (n: number) => void;
  activeColor: string;
  hoverColor: string;
  labels: string[];
}) {
  const [hover, setHover] = useState(0);
  return (
    <div className="space-y-1.5">
      <div className="flex items-center gap-1">
        {[1, 2, 3, 4, 5].map((n) => (
          <button
            key={n}
            type="button"
            onMouseEnter={() => setHover(n)}
            onMouseLeave={() => setHover(0)}
            onClick={() => onChange(n === value ? 0 : n)}
            className="transition-transform hover:scale-125 active:scale-95 cursor-pointer"
            aria-label={`${n} star`}
          >
            <Star
              className={`w-6 h-6 transition-all duration-150 ${
                n <= (hover || value) ? activeColor : 'text-white/10'
              }`}
              strokeWidth={n <= (hover || value) ? 0 : 1.5}
              style={n <= (hover || value) ? { fill: 'currentColor' } : {}}
            />
          </button>
        ))}
      </div>
      {(hover > 0 || value > 0) && (
        <motion.p
          key={hover || value}
          initial={{ opacity: 0, y: -4 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-[11px] font-semibold"
          style={{ color: hover > 0 ? hoverColor : hoverColor }}
        >
          {labels[(hover || value) - 1]}
        </motion.p>
      )}
    </div>
  );
}

// ── Tag input component ──────────────────────────────────────────────────────
function TagInput({ tags, onChange }: { tags: string[]; onChange: (t: string[]) => void }) {
  const [input, setInput] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  const add = (raw: string) => {
    const tag = raw.trim().replace(/^#/, '').toLowerCase().slice(0, 24);
    if (tag && !tags.includes(tag) && tags.length < 6) {
      onChange([...tags, tag]);
    }
    setInput('');
  };

  return (
    <div
      className="flex flex-wrap items-center gap-1.5 px-3 py-2 rounded-xl border min-h-[44px] cursor-text"
      style={{ background: '#202022', borderColor: 'rgba(255,255,255,0.09)' }}
      onClick={() => inputRef.current?.focus()}
    >
      {tags.map((t) => (
        <span
          key={t}
          className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg text-[11px] font-semibold"
          style={{ background: 'rgba(99,102,241,0.18)', color: '#a5b4fc' }}
        >
          #{t}
          <button
            type="button"
            onClick={(e) => { e.stopPropagation(); onChange(tags.filter((x) => x !== t)); }}
            className="text-indigo-300/60 hover:text-indigo-200 transition-colors cursor-pointer ml-0.5"
          >
            <X className="w-2.5 h-2.5" />
          </button>
        </span>
      ))}
      <input
        ref={inputRef}
        value={input}
        onChange={(e) => setInput(e.target.value)}
        onKeyDown={(e) => {
          if (['Enter', ',', ' '].includes(e.key)) { e.preventDefault(); add(input); }
          if (e.key === 'Backspace' && !input && tags.length) onChange(tags.slice(0, -1));
        }}
        onBlur={() => input.trim() && add(input)}
        placeholder={tags.length === 0 ? 'Add tags — math, physics, calculus…' : ''}
        className="flex-1 min-w-[80px] bg-transparent text-[12px] text-white/70 placeholder:text-white/25 outline-none"
      />
    </div>
  );
}

// ── Main Modal ───────────────────────────────────────────────────────────────
export function RetrospectiveModal() {
  const { pendingDebriefSessionId, clearPendingDebrief, submitJournalDebrief } =
    useHistoryStore();

  const [step, setStep]             = useState<1 | 2>(1);
  const [reflection, setReflection] = useState('');
  const [subject, setSubject]       = useState('');
  const [tags, setTags]             = useState<string[]>([]);
  const [keyInsights, setKeyInsights] = useState('');
  const [energyRating, setEnergyRating] = useState(0);
  const [focusQuality, setFocusQuality] = useState(0);
  const [milestone, setMilestone]   = useState(false);
  const [linkedDocumentId, setLinkedDocumentId] = useState('');
  const [documents, setDocuments]   = useState<Document[]>([]);
  const [submitting, setSubmitting] = useState(false);

  const isOpen = !!pendingDebriefSessionId;

  useEffect(() => {
    if (isOpen) {
      setStep(1);
      setReflection('');
      setSubject('');
      setTags([]);
      setKeyInsights('');
      setEnergyRating(0);
      setFocusQuality(0);
      setMilestone(false);
      setLinkedDocumentId('');
      fetchDocuments().then((r) => setDocuments(r.documents || [])).catch(() => {});
    }
  }, [isOpen]);

  const handleSubmit = async () => {
    if (!pendingDebriefSessionId) return;
    setSubmitting(true);
    try {
      await submitJournalDebrief(pendingDebriefSessionId, {
        reflection:      reflection.trim() || undefined,
        energyRating:    energyRating > 0 ? energyRating : undefined,
        focusQuality:    focusQuality > 0 ? focusQuality : undefined,
        linkedDocumentId: linkedDocumentId || null,
        milestone,
        subject:         subject.trim() || undefined,
        tags:            tags.length ? tags : undefined,
        keyInsights:     keyInsights.trim() || undefined,
      });
      toast.success(
        milestone
          ? '🔥 Breakthrough saved to your journal!'
          : '📖 Session reflection saved!',
      );
      clearPendingDebrief();
    } catch {
      toast.error('Failed to save reflection');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          key="retro-overlay"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center p-0 sm:p-4"
          style={{ background: 'rgba(0,0,0,0.75)', backdropFilter: 'blur(6px)' }}
        >
          <motion.div
            key="retro-modal"
            initial={{ opacity: 0, y: 40, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 40, scale: 0.97 }}
            transition={{ type: 'spring', stiffness: 300, damping: 26 }}
            className="relative w-full sm:max-w-lg overflow-hidden rounded-t-3xl sm:rounded-2xl"
            style={{
              background: '#17171a',
              border: '1px solid rgba(255,255,255,0.08)',
              boxShadow: '0 32px 80px rgba(0,0,0,0.6)',
            }}
          >
            {/* Gradient top accent */}
            <div
              className="absolute top-0 inset-x-0 h-[2px] rounded-t-full"
              style={{ background: 'linear-gradient(90deg, #6366f1, #a855f7, #22d3ee)' }}
            />

            {/* Handle (mobile) */}
            <div className="flex justify-center pt-3 sm:hidden">
              <div className="w-10 h-1 rounded-full" style={{ background: 'rgba(255,255,255,0.15)' }} />
            </div>

            <div className="px-6 pb-6 pt-4 space-y-5">
              {/* ── Header ── */}
              <div className="flex items-start justify-between">
                <div>
                  <div
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider mb-2"
                    style={{ background: 'rgba(99,102,241,0.12)', border: '1px solid rgba(99,102,241,0.25)', color: '#a5b4fc' }}
                  >
                    <CheckCircle2 className="w-3 h-3" />
                    Session Complete
                  </div>
                  <h2 className="text-[18px] font-bold text-white">How did that go?</h2>
                  <p className="text-[12px] mt-0.5" style={{ color: 'rgba(255,255,255,0.4)' }}>
                    {step === 1 ? 'Capture your reflection & knowledge' : 'Rate your session quality'}
                  </p>
                </div>
                <button
                  onClick={clearPendingDebrief}
                  className="p-1.5 rounded-xl transition-all cursor-pointer hover:bg-white/8"
                  style={{ color: 'rgba(255,255,255,0.3)' }}
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* ── Step indicator ── */}
              <div className="flex items-center gap-2">
                {[1, 2].map((s) => (
                  <div
                    key={s}
                    className="h-1 rounded-full flex-1 transition-all duration-300"
                    style={{
                      background: s <= step
                        ? 'linear-gradient(90deg, #6366f1, #a855f7)'
                        : 'rgba(255,255,255,0.08)',
                    }}
                  />
                ))}
              </div>

              <AnimatePresence mode="wait">
                {/* ─── Step 1: Reflection + Knowledge ─── */}
                {step === 1 && (
                  <motion.div
                    key="step1"
                    initial={{ opacity: 0, x: -16 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 16 }}
                    transition={{ duration: 0.2 }}
                    className="space-y-4"
                  >
                    {/* Subject */}
                    <div className="space-y-1.5">
                      <label className="flex items-center gap-1.5 text-[12px] font-semibold" style={{ color: 'rgba(255,255,255,0.6)' }}>
                        <BookOpen className="w-3.5 h-3.5 text-sky-400" />
                        Subject / Topic
                      </label>
                      <input
                        value={subject}
                        onChange={(e) => setSubject(e.target.value.slice(0, 80))}
                        placeholder="e.g. Thermodynamics, Linear Algebra, Spanish..."
                        className="w-full px-4 py-2.5 rounded-xl text-[13px] text-white/80 placeholder:text-white/20 outline-none focus:ring-1 transition-all"
                        style={{
                          background: '#202022',
                          border: '1px solid rgba(255,255,255,0.09)',
                        }}
                        onFocus={(e) => e.currentTarget.style.borderColor = 'rgba(99,102,241,0.4)'}
                        onBlur={(e) => e.currentTarget.style.borderColor = 'rgba(255,255,255,0.09)'}
                      />
                    </div>

                    {/* Reflection */}
                    <div className="space-y-1.5">
                      <label className="flex items-center gap-1.5 text-[12px] font-semibold" style={{ color: 'rgba(255,255,255,0.6)' }}>
                        <Brain className="w-3.5 h-3.5 text-violet-400" />
                        What did you learn or accomplish?
                      </label>
                      <div className="relative">
                        <textarea
                          value={reflection}
                          onChange={(e) => { if (e.target.value.length <= 280) setReflection(e.target.value); }}
                          placeholder="Mastered the Carnot cycle. Ready to tackle entropy tomorrow..."
                          rows={3}
                          className="w-full px-4 py-3 rounded-xl text-[13px] text-white/80 placeholder:text-white/20 outline-none focus:ring-1 resize-none transition-all"
                          style={{ background: '#202022', border: '1px solid rgba(255,255,255,0.09)' }}
                          onFocus={(e) => e.currentTarget.style.borderColor = 'rgba(139,92,246,0.4)'}
                          onBlur={(e) => e.currentTarget.style.borderColor = 'rgba(255,255,255,0.09)'}
                        />
                        <span className="absolute bottom-2 right-3 text-[10px] font-mono" style={{ color: 'rgba(255,255,255,0.2)' }}>
                          {reflection.length}/280
                        </span>
                      </div>
                    </div>

                    {/* Key Insights */}
                    <div className="space-y-1.5">
                      <label className="flex items-center gap-1.5 text-[12px] font-semibold" style={{ color: 'rgba(255,255,255,0.6)' }}>
                        <Lightbulb className="w-3.5 h-3.5 text-amber-400" />
                        Key insight or formula <span style={{ color: 'rgba(255,255,255,0.25)' }}>(optional)</span>
                      </label>
                      <textarea
                        value={keyInsights}
                        onChange={(e) => { if (e.target.value.length <= 500) setKeyInsights(e.target.value); }}
                        placeholder="ΔG = ΔH - TΔS — the master equation for spontaneity..."
                        rows={2}
                        className="w-full px-4 py-3 rounded-xl text-[13px] text-white/80 placeholder:text-white/20 outline-none focus:ring-1 resize-none transition-all font-mono"
                        style={{ background: '#202022', border: '1px solid rgba(255,255,255,0.09)' }}
                        onFocus={(e) => e.currentTarget.style.borderColor = 'rgba(251,191,36,0.35)'}
                        onBlur={(e) => e.currentTarget.style.borderColor = 'rgba(255,255,255,0.09)'}
                      />
                    </div>

                    {/* Tags */}
                    <div className="space-y-1.5">
                      <label className="flex items-center gap-1.5 text-[12px] font-semibold" style={{ color: 'rgba(255,255,255,0.6)' }}>
                        <Tag className="w-3.5 h-3.5 text-indigo-400" />
                        Tags <span style={{ color: 'rgba(255,255,255,0.25)' }}>({tags.length}/6)</span>
                      </label>
                      <TagInput tags={tags} onChange={setTags} />
                    </div>

                    <button
                      onClick={() => setStep(2)}
                      className="w-full py-3 rounded-xl font-bold text-[14px] flex items-center justify-center gap-2 cursor-pointer transition-all hover:opacity-90 active:scale-[0.98]"
                      style={{ background: 'linear-gradient(135deg, #6366f1, #a855f7)', color: '#fff' }}
                    >
                      Next: Rate Your Session
                      <ChevronRight className="w-4 h-4" />
                    </button>

                    <button
                      onClick={clearPendingDebrief}
                      className="w-full py-2 text-[12px] font-medium transition-colors cursor-pointer"
                      style={{ color: 'rgba(255,255,255,0.25)' }}
                    >
                      Skip entirely
                    </button>
                  </motion.div>
                )}

                {/* ─── Step 2: Ratings + Milestone ─── */}
                {step === 2 && (
                  <motion.div
                    key="step2"
                    initial={{ opacity: 0, x: 16 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -16 }}
                    transition={{ duration: 0.2 }}
                    className="space-y-5"
                  >
                    {/* Ratings */}
                    <div className="grid grid-cols-2 gap-5">
                      <div className="space-y-2">
                        <label className="flex items-center gap-1.5 text-[12px] font-semibold" style={{ color: 'rgba(255,255,255,0.6)' }}>
                          <Zap className="w-3.5 h-3.5 text-amber-400" />
                          Energy Level
                        </label>
                        <StarRating
                          value={energyRating}
                          onChange={setEnergyRating}
                          activeColor="text-amber-400"
                          hoverColor="#fbbf24"
                          labels={ENERGY_LABELS}
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="flex items-center gap-1.5 text-[12px] font-semibold" style={{ color: 'rgba(255,255,255,0.6)' }}>
                          <Brain className="w-3.5 h-3.5 text-violet-400" />
                          Focus Quality
                        </label>
                        <StarRating
                          value={focusQuality}
                          onChange={setFocusQuality}
                          activeColor="text-violet-400"
                          hoverColor="#a78bfa"
                          labels={FOCUS_LABELS}
                        />
                      </div>
                    </div>

                    {/* Document linker */}
                    {documents.length > 0 && (
                      <div className="space-y-1.5">
                        <label className="flex items-center gap-1.5 text-[12px] font-semibold" style={{ color: 'rgba(255,255,255,0.6)' }}>
                          <FileText className="w-3.5 h-3.5 text-emerald-400" />
                          Link a Study Document
                        </label>
                        <select
                          value={linkedDocumentId}
                          onChange={(e) => setLinkedDocumentId(e.target.value)}
                          className="w-full px-4 py-2.5 rounded-xl text-[13px] outline-none focus:ring-1 transition-all appearance-none cursor-pointer"
                          style={{ background: '#202022', border: '1px solid rgba(255,255,255,0.09)', color: 'rgba(255,255,255,0.65)' }}
                        >
                          <option value="">No document linked</option>
                          {documents.map((doc) => (
                            <option key={doc._id} value={doc._id}>{doc.title}</option>
                          ))}
                        </select>
                      </div>
                    )}

                    {/* Milestone toggle */}
                    <button
                      type="button"
                      onClick={() => setMilestone(!milestone)}
                      className="w-full flex items-center justify-between px-4 py-3.5 rounded-xl transition-all duration-200 cursor-pointer"
                      style={{
                        background: milestone ? 'rgba(251,191,36,0.08)' : 'rgba(255,255,255,0.03)',
                        border: `1px solid ${milestone ? 'rgba(251,191,36,0.3)' : 'rgba(255,255,255,0.08)'}`,
                      }}
                    >
                      <div className="flex items-center gap-3">
                        <div
                          className="w-8 h-8 rounded-xl flex items-center justify-center transition-all"
                          style={{ background: milestone ? 'rgba(251,191,36,0.15)' : 'rgba(255,255,255,0.05)' }}
                        >
                          <Flame className={`w-4 h-4 ${milestone ? 'text-amber-400' : 'text-white/20'}`} />
                        </div>
                        <div className="text-left">
                          <p className="text-[13px] font-semibold" style={{ color: milestone ? '#fbbf24' : 'rgba(255,255,255,0.5)' }}>
                            Mark as Breakthrough
                          </p>
                          <p className="text-[10px]" style={{ color: 'rgba(255,255,255,0.25)' }}>
                            Pin this as a milestone moment
                          </p>
                        </div>
                      </div>
                      <div
                        className="w-5 h-5 rounded-full flex items-center justify-center transition-all"
                        style={{
                          background: milestone ? '#fbbf24' : 'transparent',
                          border: `2px solid ${milestone ? '#fbbf24' : 'rgba(255,255,255,0.15)'}`,
                        }}
                      >
                        {milestone && <div className="w-2 h-2 rounded-full bg-white" />}
                      </div>
                    </button>

                    {/* Actions */}
                    <div className="flex gap-3">
                      <button
                        onClick={() => setStep(1)}
                        className="flex-none px-4 py-3 rounded-xl text-[13px] font-semibold transition-all cursor-pointer hover:bg-white/8"
                        style={{ color: 'rgba(255,255,255,0.4)', border: '1px solid rgba(255,255,255,0.08)' }}
                      >
                        Back
                      </button>
                      <button
                        onClick={handleSubmit}
                        disabled={submitting}
                        className="flex-1 py-3 rounded-xl font-bold text-[14px] flex items-center justify-center gap-2 cursor-pointer transition-all hover:opacity-90 active:scale-[0.98] disabled:opacity-50"
                        style={{ background: 'linear-gradient(135deg, #6366f1, #a855f7)', color: '#fff' }}
                      >
                        <Sparkles className="w-4 h-4" />
                        {submitting ? 'Saving...' : 'Save to Journal'}
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
