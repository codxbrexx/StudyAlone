import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Sparkles,
  Loader2,
  BookOpen,
  Brain,
  ListTodo,
  CheckCircle2,
  Copy,
  Plus,
  HelpCircle,
  Clock,
  Layers,
  Flame,
  ArrowRight,
} from 'lucide-react';
import {
  generateStudySynthesis,
  type StudySynthesisData,
} from '@/services/aiApi';
import { useTaskStore } from '@/store/useTaskStore';
import { toast } from 'sonner';

interface StudySynthesizerProps {
  documentCount: number;
}

export function StudySynthesizer({ documentCount }: StudySynthesizerProps) {
  const [topic, setTopic] = useState('');
  const [loading, setLoading] = useState(false);
  const [synthesis, setSynthesis] = useState<StudySynthesisData | null>(null);
  const [revealedPrompts, setRevealedPrompts] = useState<Record<number, boolean>>({});
  const [addedBlocks, setAddedBlocks] = useState<Record<number, boolean>>({});

  const handleSynthesize = async (customTopic?: string) => {
    const activeTopic = customTopic ?? topic;
    setLoading(true);
    try {
      const result = await generateStudySynthesis(activeTopic);
      if (result.error) {
        toast.error(result.error);
      } else if (result.synthesis) {
        setSynthesis(result.synthesis);
        setRevealedPrompts({});
        setAddedBlocks({});
        toast.success('Cognitive study sheet generated!');
      }
    } catch {
      toast.error('Failed to generate study synthesis');
    } finally {
      setLoading(false);
    }
  };

  const togglePromptReveal = (index: number) => {
    setRevealedPrompts((prev) => ({ ...prev, [index]: !prev[index] }));
  };

  const handleAddBlockToTasks = async (
    block: { title: string; durationMinutes: number; focusGoal: string },
    index: number
  ) => {
    try {
      await useTaskStore.getState().addTask({
        title: block.title,
        description: block.focusGoal,
        priority: 'high',
        estimatedPomodoros: Math.max(1, Math.round(block.durationMinutes / 25)),
        category: 'Study',
      });
      setAddedBlocks((prev) => ({ ...prev, [index]: true }));
      toast.success(`"${block.title}" added to your Tasks checklist!`);
    } catch {
      toast.error('Failed to add task');
    }
  };

  const handleCopyStudySheet = () => {
    if (!synthesis) return;
    const text = [
      `# ${synthesis.title}`,
      `\n## Executive Mental Model\n${synthesis.executiveSummary}`,
      `\n## Core Concepts\n${synthesis.coreConcepts.map((c) => `• ${c.term}: ${c.explanation}`).join('\n')}`,
      `\n## Key Formulas & Invariants\n${synthesis.keyFormulasOrRules.map((f) => `• ${f}`).join('\n')}`,
      `\n## Feynman Active Recall Prompts\n${synthesis.feynmanPrompts.map((p, i) => `${i + 1}. ${p}`).join('\n')}`,
      `\n## Pomodoro Focus Plan\n${synthesis.pomodoroBreakdown.map((b) => `• ${b.title} (${b.durationMinutes}m): ${b.focusGoal}`).join('\n')}`,
    ].join('\n');

    navigator.clipboard.writeText(text);
    toast.success('Complete study sheet copied to clipboard!');
  };

  return (
    <div className="space-y-6 font-sans">
      {/* ── Control Bar ── */}
      <div className="bg-[#0b0b0d] border border-white/10 rounded-2xl p-5 shadow-2xl space-y-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-purple-500/10 text-purple-300 border border-purple-500/20 text-[11px] font-semibold">
              <Sparkles className="w-3 h-3 text-purple-400" />
              <span>DeepStudy Cognitive Engine</span>
            </div>
            <h2 className="text-lg font-bold text-white mt-1">
              AI Study Sheet Synthesizer
            </h2>
            <p className="text-xs text-white/50">
              Transform raw documents into high-density mental models, Feynman active-recall prompts, and Pomodoro sprints.
            </p>
          </div>

          {synthesis && (
            <button
              onClick={handleCopyStudySheet}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-semibold text-white/80 hover:text-white transition-all cursor-pointer"
            >
              <Copy className="w-3.5 h-3.5" />
              <span>Copy Sheet</span>
            </button>
          )}
        </div>

        <div className="flex flex-col sm:flex-row gap-2 pt-1">
          <input
            type="text"
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSynthesize()}
            placeholder="Specify focus topic (e.g. 'Thermodynamic State Variables', 'Vector Subspaces')..."
            className="flex-1 bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-xs font-medium text-white placeholder:text-white/30 focus:outline-none focus:border-purple-500/50 transition-colors"
            disabled={loading}
          />
          <button
            onClick={() => handleSynthesize()}
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-semibold text-xs px-5 py-2.5 rounded-xl transition-all shadow-md shadow-purple-600/20 disabled:opacity-50 cursor-pointer shrink-0"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Synthesizing Notes...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4 text-purple-200" />
                <span>Synthesize Study Sheet</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* ── Empty State / Blueprint Features ── */}
      {!synthesis && !loading && (
        <div className="bg-[#0b0b0d] border border-white/10 rounded-2xl p-8 text-center space-y-6">
          <div className="w-14 h-14 rounded-2xl bg-purple-500/10 border border-purple-500/20 text-purple-400 flex items-center justify-center mx-auto shadow-inner">
            <Brain className="w-7 h-7" />
          </div>

          <div className="max-w-md mx-auto space-y-2">
            <h3 className="text-base font-bold text-white">
              {documentCount > 0
                ? 'Ready to Synthesize Your Uploaded Notes'
                : 'Upload Study Notes or Pick a Topic'}
            </h3>
            <p className="text-xs text-white/50 leading-relaxed">
              Ditch multiple-choice trivia. DeepStudy AI extracts the core mental models, formulas, and Feynman active recall prompts directly into timed Pomodoro blocks.
            </p>
          </div>

          {/* Feature Pillars */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 max-w-3xl mx-auto text-left pt-2">
            <div className="bg-white/[0.02] border border-white/5 rounded-xl p-3.5 space-y-1.5">
              <div className="flex items-center gap-2 text-purple-400 font-semibold text-xs">
                <BookOpen className="w-4 h-4" />
                <span>Executive Models</span>
              </div>
              <p className="text-[11px] text-white/50 leading-normal">
                Dense, textbook-free structural intuition and axiomatic summaries.
              </p>
            </div>

            <div className="bg-white/[0.02] border border-white/5 rounded-xl p-3.5 space-y-1.5">
              <div className="flex items-center gap-2 text-indigo-400 font-semibold text-xs">
                <HelpCircle className="w-4 h-4" />
                <span>Feynman Active Recall</span>
              </div>
              <p className="text-[11px] text-white/50 leading-normal">
                Open-ended self-explanation queries to test true mastery instead of guessing ABCD.
              </p>
            </div>

            <div className="bg-white/[0.02] border border-white/5 rounded-xl p-3.5 space-y-1.5">
              <div className="flex items-center gap-2 text-emerald-400 font-semibold text-xs">
                <ListTodo className="w-4 h-4" />
                <span>Pomodoro Task Sprints</span>
              </div>
              <p className="text-[11px] text-white/50 leading-normal">
                1-click integration decomposing dense chapters into scheduled focus blocks.
              </p>
            </div>
          </div>

          {/* Quick Prompts */}
          <div className="pt-2 flex flex-wrap items-center justify-center gap-2">
            <span className="text-[11px] text-white/40">Quick synthesize:</span>
            {['Core Axioms & Laws', 'Algorithmic Invariants', 'Exam High-Yield Traps'].map((preset) => (
              <button
                key={preset}
                onClick={() => {
                  setTopic(preset);
                  handleSynthesize(preset);
                }}
                className="text-[11px] font-medium px-2.5 py-1 rounded-lg bg-white/5 hover:bg-white/10 text-white/70 hover:text-white border border-white/10 transition-colors cursor-pointer"
              >
                {preset}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* ── Synthesis Content ── */}
      {synthesis && (
        <AnimatePresence mode="wait">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            className="space-y-6"
          >
            {/* 1. Executive Mental Model Callout */}
            <div className="relative overflow-hidden bg-gradient-to-br from-purple-950/40 via-[#0b0b0d] to-indigo-950/30 border border-purple-500/20 rounded-2xl p-6 shadow-xl space-y-2.5">
              <div className="flex items-center gap-2 text-purple-300 text-xs font-bold uppercase tracking-wider">
                <Brain className="w-4 h-4 text-purple-400" />
                <span>Executive Mental Model</span>
              </div>
              <h3 className="text-xl font-bold text-white tracking-tight">
                {synthesis.title}
              </h3>
              <p className="text-sm text-white/80 leading-relaxed font-normal">
                {synthesis.executiveSummary}
              </p>
            </div>

            {/* 2. Core Concepts Grid */}
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <Layers className="w-4 h-4 text-purple-400" />
                <h4 className="text-sm font-bold text-white uppercase tracking-wider">
                  Core Concepts &amp; Architecture
                </h4>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                {synthesis.coreConcepts.map((concept, idx) => (
                  <div
                    key={idx}
                    className="bg-[#0b0b0d] border border-white/10 rounded-xl p-4 space-y-1.5 hover:border-purple-500/30 transition-colors shadow-sm"
                  >
                    <div className="flex items-center gap-2">
                      <span className="w-5 h-5 rounded-md bg-purple-500/20 text-purple-300 text-[10px] font-bold flex items-center justify-center shrink-0">
                        {idx + 1}
                      </span>
                      <h5 className="text-xs font-bold text-white">
                        {concept.term}
                      </h5>
                    </div>
                    <p className="text-xs text-white/60 leading-relaxed pl-7">
                      {concept.explanation}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* 3. Key Formulas, Laws & Invariants */}
            {synthesis.keyFormulasOrRules.length > 0 && (
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <Flame className="w-4 h-4 text-amber-400" />
                  <h4 className="text-sm font-bold text-white uppercase tracking-wider">
                    High-Yield Invariants &amp; Rules
                  </h4>
                </div>

                <div className="bg-[#0b0b0d] border border-white/10 rounded-xl p-4 space-y-2">
                  {synthesis.keyFormulasOrRules.map((rule, idx) => (
                    <div
                      key={idx}
                      className="flex items-start gap-2.5 text-xs text-white/80 font-mono bg-white/[0.02] border border-white/5 rounded-lg px-3.5 py-2.5"
                    >
                      <span className="text-amber-400 font-bold select-none">#</span>
                      <span className="leading-relaxed font-medium">{rule}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* 4. Feynman Active Recall Prompts */}
            {synthesis.feynmanPrompts.length > 0 && (
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <HelpCircle className="w-4 h-4 text-indigo-400" />
                  <h4 className="text-sm font-bold text-white uppercase tracking-wider">
                    Feynman Active Recall Prompts
                  </h4>
                </div>

                <div className="space-y-2.5">
                  {synthesis.feynmanPrompts.map((prompt, idx) => {
                    const isRevealed = revealedPrompts[idx];
                    return (
                      <div
                        key={idx}
                        className="bg-[#0b0b0d] border border-white/10 rounded-xl p-4 space-y-3"
                      >
                        <div className="flex items-start gap-3">
                          <span className="w-6 h-6 rounded-lg bg-indigo-500/20 text-indigo-300 text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                            Q{idx + 1}
                          </span>
                          <div className="flex-1">
                            <p className="text-xs font-semibold text-white leading-relaxed">
                              {prompt}
                            </p>
                          </div>
                        </div>

                        <div className="pl-9 flex items-center justify-between pt-1 border-t border-white/5">
                          <button
                            onClick={() => togglePromptReveal(idx)}
                            className="text-[11px] font-medium text-indigo-300 hover:text-indigo-200 transition-colors flex items-center gap-1 cursor-pointer"
                          >
                            <span>{isRevealed ? 'Hide self-test hint' : 'Reflect on self-explanation'}</span>
                            <ArrowRight className={`w-3 h-3 transition-transform ${isRevealed ? 'rotate-90' : ''}`} />
                          </button>

                          {isRevealed && (
                            <span className="text-[10px] text-emerald-400 font-semibold flex items-center gap-1">
                              <CheckCircle2 className="w-3 h-3" /> Intuition prompt active
                            </span>
                          )}
                        </div>

                        {isRevealed && (
                          <div className="pl-9 pt-2 text-[11px] text-white/50 italic bg-white/[0.01] rounded-lg p-2.5 border border-white/5">
                            Tip: Speak your answer aloud or write it in your notes scratchpad before continuing your study sprint.
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* 5. Chapter-to-Pomodoro Focus Sprints */}
            {synthesis.pomodoroBreakdown.length > 0 && (
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-emerald-400" />
                  <h4 className="text-sm font-bold text-white uppercase tracking-wider">
                    Chapter-to-Pomodoro Task Sprints
                  </h4>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                  {synthesis.pomodoroBreakdown.map((block, idx) => {
                    const isAdded = addedBlocks[idx];
                    return (
                      <div
                        key={idx}
                        className="bg-[#0b0b0d] border border-white/10 rounded-xl p-4.5 space-y-3 flex flex-col justify-between"
                      >
                        <div className="space-y-1.5">
                          <div className="flex items-center justify-between gap-2">
                            <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20">
                              <Clock className="w-3 h-3" />
                              {block.durationMinutes} min focus block
                            </span>
                            <span className="text-[10px] text-white/40">Sprint #{idx + 1}</span>
                          </div>
                          <h5 className="text-xs font-bold text-white leading-snug">
                            {block.title}
                          </h5>
                          <p className="text-[11px] text-white/60 leading-relaxed">
                            {block.focusGoal}
                          </p>
                        </div>

                        <button
                          onClick={() => handleAddBlockToTasks(block, idx)}
                          disabled={isAdded}
                          className={`w-full inline-flex items-center justify-center gap-1.5 text-xs font-semibold py-2 px-3 rounded-xl transition-all cursor-pointer ${
                            isAdded
                              ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                              : 'bg-white/5 hover:bg-white/10 text-white border border-white/10'
                          }`}
                        >
                          {isAdded ? (
                            <>
                              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                              <span>Added to Tasks Checklist</span>
                            </>
                          ) : (
                            <>
                              <Plus className="w-3.5 h-3.5 text-white/70" />
                              <span>Add to Today's Tasks</span>
                            </>
                          )}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      )}
    </div>
  );
}
