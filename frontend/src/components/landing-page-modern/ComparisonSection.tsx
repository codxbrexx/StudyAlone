import { Check, X, Sparkles, Zap, Trophy, Layers } from 'lucide-react';
import { motion } from 'framer-motion';

const impactCards = [
  {
    icon: Zap,
    metric: '4.8x',
    title: 'Study with others',
    description: 'Live rooms with a shared timer, so you never grind alone.',
    accent: 'border-indigo-200 bg-indigo-50/60 text-indigo-700',
  },
  {
    icon: Layers,
    metric: '1 tab',
    title: 'Everything in one place',
    description: 'Timer, tasks, notes and music together. Stop switching apps.',
    accent: 'border-purple-200 bg-purple-50/60 text-purple-700',
  },
  {
    icon: Sparkles,
    metric: '3x',
    title: 'Prep faster with AI',
    description: 'Turn lecture PDFs into summaries and practice questions.',
    accent: 'border-emerald-200 bg-emerald-50/60 text-emerald-700',
  },
  {
    icon: Trophy,
    metric: '92%',
    title: 'Keep the habit',
    description: 'Streaks, XP and leaderboards that keep you coming back.',
    accent: 'border-amber-200 bg-amber-50/60 text-amber-700',
  },
];

const comparisonData = [
  { feature: 'Live study rooms', studyAlone: true, generic: false, notion: false },
  { feature: 'Shared room goals', studyAlone: true, generic: false, notion: false },
  { feature: 'AI notes & practice questions', studyAlone: true, generic: false, notion: false },
  { feature: 'Session reflection journal', studyAlone: true, generic: false, notion: false },
  { feature: 'XP, badges & leaderboards', studyAlone: true, generic: false, notion: false },
  { feature: 'Focus stats & heatmaps', studyAlone: true, generic: false, notion: false },
  { feature: 'Built-in ambient sounds', studyAlone: true, generic: false, notion: false },
  { feature: 'Chrome extension sync', studyAlone: true, generic: false, notion: false },
  { feature: 'Task boards', studyAlone: true, generic: false, notion: true },
  { feature: 'Time tracking', studyAlone: true, generic: true, notion: false },
];

/** A single yes/no cell in the comparison table. */
function SupportCell({ supported, label }: { supported: boolean; label: string }) {
  return (
    <td className="py-4 px-4 text-center">
      {supported ? (
        <div className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-slate-100 text-slate-600">
          <Check className="w-4 h-4" />
        </div>
      ) : (
        <div className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-slate-100/60 text-slate-400">
          <X className="w-4 h-4" />
        </div>
      )}
      <span className="sr-only">{supported ? `${label}: yes` : `${label}: no`}</span>
    </td>
  );
}

export const ComparisonSection = () => {
  return (
    <section
      className="relative w-full py-16 md:py-24 px-4 sm:px-8 lg:px-16 max-w-6xl mx-auto"
      id="compare"
    >
      {/* Section header */}
      <div className="text-center max-w-2xl mx-auto mb-12">
        <h2 className="font-serif text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight text-[#191918]">
          Why students choose StudyAlone
        </h2>
        <p className="text-sm sm:text-base text-[#666560] mt-4 leading-relaxed">
          One workspace instead of five tabs — your timer, tasks, notes and study
          partners in the same place.
        </p>
      </div>

      {/* Four highlights */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-16"
      >
        {impactCards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.title}
              className="p-6 rounded-2xl bg-white border border-[#E6E4DF] shadow-[0_4px_20px_rgba(0,0,0,0.03)]"
            >
              <div className="flex items-center justify-between mb-4">
                <div className={`p-2.5 rounded-xl border ${card.accent}`}>
                  <Icon className="w-5 h-5" />
                </div>
                <span className="font-serif text-2xl font-extrabold text-[#191918]">
                  {card.metric}
                </span>
              </div>
              <h3 className="font-bold text-base text-[#191918] mb-1">{card.title}</h3>
              <p className="text-xs text-[#666560] leading-relaxed">{card.description}</p>
            </div>
          );
        })}
      </motion.div>

      {/* Comparison table */}
      <h3 className="font-serif text-xl font-bold text-[#191918] mb-4 px-2">
        How it compares
      </h3>

      <div className="w-full bg-white border border-[#E6E4DF] rounded-2xl shadow-[0_8px_30px_rgba(0,0,0,0.04)] overflow-hidden overflow-x-auto">
        <table className="w-full text-left border-collapse min-w-[640px]">
          <thead>
            <tr className="border-b border-[#E6E4DF] bg-[#FAF9F5]">
              <th className="py-5 px-6 text-xs font-bold text-[#191918] uppercase tracking-wider w-2/5">
                Feature
              </th>
              <th className="py-5 px-4 text-center w-1/5 bg-indigo-50/60 border-x border-indigo-100/80">
                <span className="font-serif text-base font-extrabold text-[#4338CA]">
                  StudyAlone
                </span>
              </th>
              <th className="py-5 px-4 text-center text-xs font-bold text-[#666560] w-1/5">
                Basic timers
              </th>
              <th className="py-5 px-4 text-center text-xs font-bold text-[#666560] w-1/5">
                Notion / Docs
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E6E4DF]/60 text-xs sm:text-sm">
            {comparisonData.map((row) => (
              <tr key={row.feature} className="hover:bg-[#FAF9F5]/80 transition-colors">
                <td className="py-4 px-6 font-semibold text-[#191918]">{row.feature}</td>
                <td className="py-4 px-4 text-center bg-indigo-50/30 border-x border-indigo-100/60">
                  <div className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-emerald-100 text-emerald-700">
                    <Check className="w-4 h-4 stroke-[2.5]" />
                  </div>
                  <span className="sr-only">StudyAlone: yes</span>
                </td>
                <SupportCell supported={row.generic} label="Basic timers" />
                <SupportCell supported={row.notion} label="Notion / Docs" />
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
};
