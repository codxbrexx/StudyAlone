import { Check, X, Sparkles, Zap, ShieldCheck, Trophy, Layers } from 'lucide-react';
import { motion } from 'framer-motion';

export const ComparisonSection = () => {
  const impactCards = [
    {
      icon: Zap,
      metric: '4.8x',
      title: 'Higher Focus Retention',
      description: 'Synchronized multiplayer study rooms boost deep work duration & prevent tab hopping.',
      accent: 'border-indigo-200 bg-indigo-50/60 text-indigo-700',
    },
    {
      icon: Layers,
      metric: '1 Tab',
      title: 'Zero Context Switching',
      description: 'Pomodoro timer, Kanban tasks, Lofi audio mixer & AI PDF quizzes unified in one view.',
      accent: 'border-purple-200 bg-purple-50/60 text-purple-700',
    },
    {
      icon: Sparkles,
      metric: '3x',
      title: 'Faster Exam Preparation',
      description: 'Upload lecture slides or PDFs to generate instant flashcards & adaptive AI quizzes.',
      accent: 'border-emerald-200 bg-emerald-50/60 text-emerald-700',
    },
    {
      icon: Trophy,
      metric: '92%',
      title: 'Daily Streak Consistency',
      description: 'Gamified XP levels, badges, and class leaderboards turn focus into a habit.',
      accent: 'border-amber-200 bg-amber-50/60 text-amber-700',
    },
  ];

  const comparisonData = [
    {
      feature: 'Real-Time Multiplayer Focus Rooms & Peer Lofi Streams',
      deepstudy: true,
      generic: false,
      notion: false,
    },
    {
      feature: 'AI Study Pattern Analytics & Weekly Focus Heatmaps',
      deepstudy: true,
      generic: false,
      notion: false,
    },
    {
      feature: 'Interactive PDF Companion & Auto-Quiz Generator',
      deepstudy: true,
      generic: false,
      notion: false,
    },
    {
      feature: 'Gamified Focus XP, Daily Streaks & Global Leaderboards',
      deepstudy: true,
      generic: false,
      notion: false,
    },
    {
      feature: 'Spatial Lofi Beats & Customizable Ambient Sound Mixer',
      deepstudy: true,
      generic: false,
      notion: false,
    },
    {
      feature: 'Integrated Drag-and-Drop Task Kanban Boards',
      deepstudy: true,
      generic: false,
      notion: true,
    },
    {
      feature: 'Workplace Time Tracking & Clock-In/Out Logbook',
      deepstudy: true,
      generic: true,
      notion: false,
    },
  ];

  return (
    <section className="relative w-full py-16 md:py-24 px-4 sm:px-8 lg:px-16 max-w-6xl mx-auto select-none" id="compare">
      {/* Section Header */}
      <div className="text-center max-w-3xl mx-auto mb-16">
        <h2 className="font-serif text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight text-[#191918]">
          Why Students & Creators Choose DeepStudy
        </h2>
        <p className="text-sm sm:text-base text-[#666560] mt-4 max-w-xl mx-auto font-normal leading-relaxed">
          Unlike fragmented single-purpose tools, DeepStudy integrates your study environment, peer accountability, AI assistance, and task management into one high-efficiency workspace.
        </p>
      </div>

      {/* Impact Highlights Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-16">
        {impactCards.map((card, idx) => {
          const Icon = card.icon;
          return (
            <motion.div
              key={idx}
              whileHover={{ y: -4, transition: { duration: 0.2 } }}
              className="p-6 rounded-2xl bg-white border border-[#E6E4DF] shadow-[0_4px_20px_rgba(0,0,0,0.03)] flex flex-col justify-between transition-all duration-300"
            >
              <div>
                <div className="flex items-center justify-between mb-4">
                  <div className={`p-2.5 rounded-xl border ${card.accent}`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <span className="font-serif text-2xl font-extrabold text-[#191918]">
                    {card.metric}
                  </span>
                </div>
                <h3 className="font-bold text-base text-[#191918] mb-1">
                  {card.title}
                </h3>
                <p className="text-xs text-[#666560] leading-relaxed">
                  {card.description}
                </p>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Feature Matrix Table Header Label */}
      <div className="mb-4 flex items-center justify-between px-2">
        <h3 className="font-serif text-xl font-bold text-[#191918]">
          Feature Breakdown vs Alternatives
        </h3>
        <span className="text-xs text-[#75736C]">Updated for 2026</span>
      </div>

      {/* Comparison Table Card */}
      <div className="w-full bg-white border border-[#E6E4DF] rounded-2xl shadow-[0_8px_30px_rgba(0,0,0,0.04)] overflow-hidden overflow-x-auto">
        <table className="w-full text-left border-collapse min-w-[640px]">
          <thead>
            <tr className="border-b border-[#E6E4DF] bg-[#FAF9F5]">
              <th className="py-5 px-6 text-xs font-bold text-[#191918] uppercase tracking-wider w-2/5">
                Core Capability
              </th>
              <th className="py-5 px-4 text-center text-sm font-extrabold text-[#191918] bg-indigo-50/60 w-1/5 border-x border-indigo-100/80">
                <div className="flex items-center justify-center gap-1.5">
                  <span className="font-serif text-base text-[#4338CA]">DeepStudy</span>
                  <span className="text-[10px] bg-[#4338CA] text-white px-2 py-0.5 rounded-full font-sans font-bold">
                    ALL-IN-ONE
                  </span>
                </div>
              </th>
              <th className="py-5 px-4 text-center text-xs font-bold text-[#666560] w-1/5">
                Basic Timers
              </th>
              <th className="py-5 px-4 text-center text-xs font-bold text-[#666560] w-1/5">
                Notion / Docs
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E6E4DF]/60 text-xs sm:text-sm">
            {comparisonData.map((row, i) => (
              <tr key={i} className="hover:bg-[#FAF9F5]/80 transition-colors">
                <td className="py-4 px-6 font-semibold text-[#191918]">{row.feature}</td>
                <td className="py-4 px-4 text-center bg-indigo-50/30 border-x border-indigo-100/60">
                  <div className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-emerald-100 text-emerald-700 shadow-xs">
                    <Check className="w-4 h-4 stroke-[2.5]" />
                  </div>
                </td>
                <td className="py-4 px-4 text-center">
                  {row.generic ? (
                    <div className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-slate-100 text-slate-600">
                      <Check className="w-4 h-4" />
                    </div>
                  ) : (
                    <div className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-slate-100/60 text-slate-400">
                      <X className="w-4 h-4" />
                    </div>
                  )}
                </td>
                <td className="py-4 px-4 text-center">
                  {row.notion ? (
                    <div className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-slate-100 text-slate-600">
                      <Check className="w-4 h-4" />
                    </div>
                  ) : (
                    <div className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-slate-100/60 text-slate-400">
                      <X className="w-4 h-4" />
                    </div>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
};
