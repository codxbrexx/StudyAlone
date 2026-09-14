import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  Star,
  BookMarked,
  Flame,
  CheckCircle2,
  FileText,
  Zap,
  Brain,
} from 'lucide-react';
import { useHistoryStore } from '@/store/useHistoryStore';
import { fetchDocuments } from '@/services/aiApi';
import { toast } from 'sonner';

interface Document {
  _id: string;
  title: string;
}

const ENERGY_LABELS = ['Drained', 'Low', 'Neutral', 'Good', 'Peak'];
const FOCUS_LABELS = ['Scattered', 'Distracted', 'Moderate', 'Sharp', 'Deep Flow'];

export function RetrospectiveModal() {
  const { pendingDebriefSessionId, clearPendingDebrief, submitJournalDebrief } = useHistoryStore();

  const [reflection, setReflection] = useState('');
  const [energyRating, setEnergyRating] = useState(0);
  const [focusQuality, setFocusQuality] = useState(0);
  const [milestone, setMilestone] = useState(false);
  const [linkedDocumentId, setLinkedDocumentId] = useState<string>('');
  const [documents, setDocuments] = useState<Document[]>([]);
  const [submitting, setSubmitting] = useState(false);

  const isOpen = !!pendingDebriefSessionId;

  useEffect(() => {
    if (isOpen) {
      // Reset fields on open
      setReflection('');
      setEnergyRating(0);
      setFocusQuality(0);
      setMilestone(false);
      setLinkedDocumentId('');
      // Fetch documents in background
      fetchDocuments().then((r) => setDocuments(r.documents || [])).catch(() => {});
    }
  }, [isOpen]);

  const handleSubmit = async () => {
    if (!pendingDebriefSessionId) return;
    setSubmitting(true);
    try {
      await submitJournalDebrief(pendingDebriefSessionId, {
        reflection: reflection.trim() || undefined,
        energyRating: energyRating > 0 ? energyRating : undefined,
        focusQuality: focusQuality > 0 ? focusQuality : undefined,
        linkedDocumentId: linkedDocumentId || null,
        milestone,
      });
      toast.success(milestone ? 'Breakthrough moment saved to your journal!' : 'Session reflection saved!');
      clearPendingDebrief();
    } catch {
      toast.error('Failed to save reflection');
    } finally {
      setSubmitting(false);
    }
  };

  const handleSkip = () => {
    clearPendingDebrief();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          key="retro-overlay"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
        >
          <motion.div
            key="retro-modal"
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ type: 'spring', stiffness: 280, damping: 24 }}
            className="relative w-full max-w-lg bg-[#0B0E14] border border-[#1E2430] rounded-2xl shadow-2xl overflow-hidden"
          >
            {/* Gradient accent stripe */}
            <div className="h-1 w-full bg-gradient-to-r from-violet-600 via-purple-500 to-indigo-500" />

            <div className="p-6 space-y-5">
              {/* Header */}
              <div className="flex items-start justify-between">
                <div>
                  <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-violet-500/10 border border-violet-500/20 text-violet-400 text-[10px] font-bold uppercase tracking-wider mb-2">
                    <CheckCircle2 className="h-3 w-3" />
                    Session Complete
                  </div>
                  <h2 className="text-lg font-bold text-white">How did that go?</h2>
                  <p className="text-xs text-slate-400 mt-0.5">Log a quick reflection to build your learning journal.</p>
                </div>
                <button
                  onClick={handleSkip}
                  className="text-slate-500 hover:text-slate-300 transition-colors p-1 rounded-lg hover:bg-white/5"
                  aria-label="Skip reflection"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Reflection Textarea */}
              <div className="space-y-1.5">
                <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-300">
                  <Brain className="h-3.5 w-3.5 text-violet-400" />
                  What did you learn or accomplish?
                </label>
                <div className="relative">
                  <textarea
                    value={reflection}
                    onChange={(e) => {
                      if (e.target.value.length <= 280) setReflection(e.target.value);
                    }}
                    placeholder="Mastered the Carnot cycle. Ready to tackle entropy tomorrow..."
                    rows={3}
                    className="w-full bg-[#141821] border border-[#1E2430] rounded-xl px-4 py-3 text-sm text-slate-200 placeholder:text-slate-600 focus:outline-none focus:ring-1 focus:ring-violet-500/50 focus:border-violet-500/40 resize-none transition-all"
                  />
                  <span className="absolute bottom-2 right-3 text-[10px] text-slate-600 font-mono">
                    {reflection.length}/280
                  </span>
                </div>
              </div>

              {/* Energy & Focus Ratings */}
              <div className="grid grid-cols-2 gap-4">
                {/* Energy Rating */}
                <div className="space-y-2">
                  <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-300">
                    <Zap className="h-3.5 w-3.5 text-amber-400" />
                    Energy Level
                  </label>
                  <div className="flex gap-1">
                    {[1, 2, 3, 4, 5].map((n) => (
                      <button
                        key={n}
                        onClick={() => setEnergyRating(n === energyRating ? 0 : n)}
                        className="transition-transform hover:scale-110"
                        aria-label={`Energy ${n}`}
                      >
                        <Star
                          className={`h-5 w-5 ${n <= energyRating ? 'text-amber-400 fill-amber-400' : 'text-slate-700'}`}
                        />
                      </button>
                    ))}
                  </div>
                  {energyRating > 0 && (
                    <p className="text-[10px] text-amber-400/80 font-medium">{ENERGY_LABELS[energyRating - 1]}</p>
                  )}
                </div>

                {/* Focus Quality */}
                <div className="space-y-2">
                  <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-300">
                    <Brain className="h-3.5 w-3.5 text-violet-400" />
                    Focus Quality
                  </label>
                  <div className="flex gap-1">
                    {[1, 2, 3, 4, 5].map((n) => (
                      <button
                        key={n}
                        onClick={() => setFocusQuality(n === focusQuality ? 0 : n)}
                        className="transition-transform hover:scale-110"
                        aria-label={`Focus ${n}`}
                      >
                        <Star
                          className={`h-5 w-5 ${n <= focusQuality ? 'text-violet-400 fill-violet-400' : 'text-slate-700'}`}
                        />
                      </button>
                    ))}
                  </div>
                  {focusQuality > 0 && (
                    <p className="text-[10px] text-violet-400/80 font-medium">{FOCUS_LABELS[focusQuality - 1]}</p>
                  )}
                </div>
              </div>

              {/* Document Linker */}
              {documents.length > 0 && (
                <div className="space-y-1.5">
                  <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-300">
                    <FileText className="h-3.5 w-3.5 text-emerald-400" />
                    Link a Study Document (optional)
                  </label>
                  <select
                    value={linkedDocumentId}
                    onChange={(e) => setLinkedDocumentId(e.target.value)}
                    className="w-full bg-[#141821] border border-[#1E2430] rounded-xl px-4 py-2.5 text-sm text-slate-300 focus:outline-none focus:ring-1 focus:ring-emerald-500/50 focus:border-emerald-500/40 transition-all appearance-none cursor-pointer"
                  >
                    <option value="">No document linked</option>
                    {documents.map((doc) => (
                      <option key={doc._id} value={doc._id}>
                        {doc.title}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {/* Milestone Toggle */}
              <button
                onClick={() => setMilestone(!milestone)}
                className={`w-full flex items-center justify-between px-4 py-3 rounded-xl border transition-all duration-200 ${
                  milestone
                    ? 'bg-amber-500/10 border-amber-500/30 text-amber-400'
                    : 'bg-[#141821] border-[#1E2430] text-slate-400 hover:border-amber-500/20 hover:text-amber-400/70'
                }`}
              >
                <div className="flex items-center gap-2">
                  <Flame className={`h-4 w-4 ${milestone ? 'text-amber-400' : 'text-slate-600'}`} />
                  <span className="text-sm font-semibold">Mark as Breakthrough Moment</span>
                </div>
                <div className={`w-4 h-4 rounded-full border-2 flex items-center justify-center transition-all ${
                  milestone ? 'bg-amber-400 border-amber-400' : 'border-slate-600'
                }`}>
                  {milestone && <div className="w-1.5 h-1.5 rounded-full bg-white" />}
                </div>
              </button>

              {/* Action Buttons */}
              <div className="flex items-center gap-3 pt-1">
                <button
                  onClick={handleSkip}
                  className="flex-1 py-2.5 rounded-xl border border-[#1E2430] text-slate-400 text-sm font-semibold hover:bg-white/5 hover:text-slate-200 transition-all"
                >
                  Skip
                </button>
                <button
                  onClick={handleSubmit}
                  disabled={submitting}
                  className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 text-white text-sm font-bold hover:opacity-90 disabled:opacity-50 transition-all flex items-center justify-center gap-2"
                >
                  <BookMarked className="h-4 w-4" />
                  {submitting ? 'Saving...' : 'Save to Journal'}
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
