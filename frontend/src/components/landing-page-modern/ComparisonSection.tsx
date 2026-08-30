import { Check, X, Sparkles } from 'lucide-react';

export const ComparisonSection = () => {
  const comparisonData = [
    {
      feature: 'Real-Time Multiplayer Focus Rooms & Group Study',
      deepstudy: true,
      generic: false,
      notion: false,
    },
    {
      feature: 'AI Study Pattern Analysis & Exam Insights',
      deepstudy: true,
      generic: false,
      notion: false,
    },
    {
      feature: 'Interactive PDF Companion & AI Quiz Generator',
      deepstudy: true,
      generic: false,
      notion: false,
    },
    {
      feature: 'Gamified Focus XP, Daily Streaks & Leaderboards',
      deepstudy: true,
      generic: false,
      notion: false,
    },
    {
      feature: 'Synchronized Lofi Beats & Custom Sound Mixer',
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
      feature: 'Workplace Time Tracking & Clock-In Logbook',
      deepstudy: true,
      generic: true,
      notion: false,
    },
  ];

  return (
    <section className="relative w-full py-16 md:py-24 px-4 sm:px-8 lg:px-16 max-w-6xl mx-auto" id="compare">
      <div className="text-center max-w-3xl mx-auto mb-12">
        <h2 className="font-serif text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight text-slate-900">
          Why Students & Creators Choose DeepStudy
        </h2>
        <p className="text-sm sm:text-base text-slate-600 mt-3 max-w-xl mx-auto">
          Unlike fragmented single-purpose tools, DeepStudy integrates your study environment, accountability, AI assistance, and task management into one unified workspace.
        </p>
      </div>

      {/* Comparison Table Card */}
      <div className="w-full bg-white border border-slate-200 rounded-3xl shadow-[0_12px_40px_rgba(0,0,0,0.04)] overflow-x-auto">
        <table className="w-full text-left border-collapse min-w-[640px]">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50/70">
              <th className="py-5 px-6 text-sm font-bold text-slate-700 w-2/5">Capability</th>
              <th className="py-5 px-4 text-center text-sm font-extrabold text-indigo-600 bg-indigo-50/60 w-1/5 border-x border-indigo-100">
                <div className="flex items-center justify-center gap-1.5">
                  <span className="font-serif text-base">DeepStudy</span>
                  <span className="text-[10px] bg-indigo-600 text-white px-2 py-0.5 rounded-full">ALL-IN-ONE</span>
                </div>
              </th>
              <th className="py-5 px-4 text-center text-xs font-semibold text-slate-500 w-1/5">Standard Timers</th>
              <th className="py-5 px-4 text-center text-xs font-semibold text-slate-500 w-1/5">Notion / Docs</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-xs sm:text-sm">
            {comparisonData.map((row, i) => (
              <tr key={i} className="hover:bg-slate-50/50 transition-colors">
                <td className="py-4 px-6 font-medium text-slate-800">{row.feature}</td>
                <td className="py-4 px-4 text-center bg-indigo-50/30 border-x border-indigo-100">
                  <div className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-emerald-100 text-emerald-700">
                    <Check className="w-4 h-4" />
                  </div>
                </td>
                <td className="py-4 px-4 text-center text-slate-400">
                  {row.generic ? (
                    <div className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-slate-100 text-slate-600">
                      <Check className="w-4 h-4" />
                    </div>
                  ) : (
                    <div className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-rose-50 text-rose-400">
                      <X className="w-4 h-4" />
                    </div>
                  )}
                </td>
                <td className="py-4 px-4 text-center text-slate-400">
                  {row.notion ? (
                    <div className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-slate-100 text-slate-600">
                      <Check className="w-4 h-4" />
                    </div>
                  ) : (
                    <div className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-rose-50 text-rose-400">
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
