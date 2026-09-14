import React, { useState } from 'react';
import { Check, X, Sparkles, Zap, Trophy, Layers, ChevronRight } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export const ComparisonSection = () => {
  const [expandedIndex, setExpandedIndex] = useState<number | null>(null);

  const impactCards = [
    {
      icon: Zap,
      metric: '4.8x',
      title: 'Higher Focus Retention',
      description: 'Synchronized multiplayer study rooms boost deep work duration & prevent tab hopping.',
      accent: 'border-indigo-200 bg-indigo-50/60 text-indigo-700',
      bgColor: 'bg-[#EEF2FF]',
      tag: 'Peer Accountability',
      benefits: [
        'Live presence indicators & shared Pomodoro timer keep you in deep work state',
        'Ambient study room video backgrounds recreate university library atmosphere',
        'Community focus rooms reduce distraction and smartphone temptation by 78%',
      ],
      quote: 'Studying alongside motivated peers in 25-minute sprints kept me locked in during finals week.',
    },
    {
      icon: Layers,
      metric: '1 Tab',
      title: 'Zero Context Switching',
      description: 'Pomodoro timer, Kanban tasks, Lofi audio mixer & AI PDF synthesis unified in one view.',
      accent: 'border-purple-200 bg-purple-50/60 text-purple-700',
      bgColor: 'bg-[#FAF5FF]',
      tag: 'All-In-One Shell',
      benefits: [
        'Replace 5 separate browser extensions with one distraction-free workspace',
        'Built-in Spotify & spatial ambient mixer (rain, fireplace, cafe lofi beats)',
        'Dual-pane Notion/Obsidian-style note taker right beside your focus timer',
      ],
      quote: 'I used to juggle Notion, Spotify, Forest, and Chrome tabs. Now everything lives in one clean view.',
    },
    {
      icon: Sparkles,
      metric: '3x',
      title: 'Faster Exam Preparation',
      description: 'Upload lecture slides or PDFs to generate instant conceptual models & active-recall syntheses.',
      accent: 'border-emerald-200 bg-emerald-50/60 text-emerald-700',
      bgColor: 'bg-[#ECFDF5]',
      tag: 'AI Study Hub',
      benefits: [
        'Instantly parse 100+ page textbook PDFs into interactive Q&A study cards',
        'Personalized study plans calibrated to your academic stream (Engineering, Medical, etc.)',
        'Feynman active-recall prompts and Pomodoro task breakdowns before exams',
      ],
      quote: 'Synthesized my 80-page biochemistry slide deck into executive models and structured Pomodoros in 30 seconds.',
    },
    {
      icon: Trophy,
      metric: '92%',
      title: 'Daily Streak Consistency',
      description: 'Gamified XP levels, badges, and class leaderboards turn focus into a habit.',
      accent: 'border-amber-200 bg-amber-50/60 text-amber-700',
      bgColor: 'bg-[#FFFBEB]',
      tag: 'Gamification Engine',
      benefits: [
        'Visual 52-week activity heatmaps that celebrate daily consistency',
        'Unlock cosmetic avatar frames, streak shields, and prestigious rank tiers',
        'Global and friends-only leaderboards for friendly academic motivation',
      ],
      quote: 'Keeping my flame streak alive has made 2 hours of daily study a non-negotiable routine.',
    },
  ];

  const handleCardClick = (index: number) => {
    setExpandedIndex((prev) => (prev === index ? null : index));
  };

  const handleKeyDown = (e: React.KeyboardEvent, index: number) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      handleCardClick(index);
    }
  };

  const expandedCard = expandedIndex !== null ? impactCards[expandedIndex] : null;
  const ExpandedIcon = expandedCard ? expandedCard.icon : null;
  const otherCards =
    expandedIndex !== null
      ? impactCards
          .map((item, idx) => ({ ...item, originalIndex: idx }))
          .filter((_, idx) => idx !== expandedIndex)
      : [];

  const comparisonData = [
    {
      feature: 'Real-Time Multiplayer Focus Rooms & Peer Lofi Streams',
      StudyAlone: true,
      generic: false,
      notion: false,
    },
    {
      feature: 'Shared Room Goals & Co-Working Synergy Multipliers',
      StudyAlone: true,
      generic: false,
      notion: false,
    },
    {
      feature: 'Cognitive Study Synthesizer & Feynman Active Recall',
      StudyAlone: true,
      generic: false,
      notion: false,
    },
    {
      feature: 'End-of-Session Focus Retrospective & Learning Journal',
      StudyAlone: true,
      generic: false,
      notion: false,
    },
    {
      feature: 'Gamified Focus XP, 21-Badge Shelf & Leaderboards',
      StudyAlone: true,
      generic: false,
      notion: false,
    },
    {
      feature: 'AI Study Analytics, 24-Hr Charts & Focus Heatmaps',
      StudyAlone: true,
      generic: false,
      notion: false,
    },
    {
      feature: 'Universal Bottom Dock & Spatial Ambient Sound Mixer',
      StudyAlone: true,
      generic: false,
      notion: false,
    },
    {
      feature: 'Companion Chrome Extension Bi-Directional Deep Sync',
      StudyAlone: true,
      generic: false,
      notion: false,
    },
    {
      feature: 'Integrated Drag-and-Drop Task Kanban Boards',
      StudyAlone: true,
      generic: false,
      notion: true,
    },
    {
      feature: 'Workplace Time Tracking & Clock-In/Out Logbook',
      StudyAlone: true,
      generic: true,
      notion: false,
    },
  ];

  return (
    <section className="relative w-full py-16 md:py-24 px-4 sm:px-8 lg:px-16 max-w-6xl mx-auto select-none" id="compare">
      {/* Section Header */}
      <div className="text-center max-w-3xl mx-auto mb-16">
        <h2 className="font-serif text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight text-[#191918]">
          Why Students & Creators Choose StudyAlone
        </h2>
        <p className="text-sm sm:text-base text-[#666560] mt-4 max-w-xl mx-auto font-normal leading-relaxed">
          Unlike fragmented single-purpose tools, StudyAlone integrates your study environment, peer accountability, AI assistance, and task management into one high-efficiency workspace.
        </p>
      </div>

      {/* Interactive Impact Highlights Layout */}
      <motion.div layout transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }} className="mb-16">
        <AnimatePresence mode="wait">
          {expandedIndex === null ? (
            /* ── Collapsed Grid: 4 Compact Cards ── */
            <motion.div
              key="collapsed-impact-grid"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.3 }}
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5"
            >
              {impactCards.map((card, idx) => {
                const Icon = card.icon;
                return (
                  <motion.div
                    key={idx}
                    layoutId={`impact-card-${idx}`}
                    onClick={() => handleCardClick(idx)}
                    onKeyDown={(e) => handleKeyDown(e, idx)}
                    tabIndex={0}
                    role="button"
                    aria-expanded={false}
                    className="p-6 rounded-2xl bg-white border border-[#E6E4DF] shadow-[0_4px_20px_rgba(0,0,0,0.03)] hover:border-slate-400/80 hover:shadow-md transition-all duration-300 flex flex-col justify-between cursor-pointer group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2"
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
                      <h3 className="font-bold text-base text-[#191918] group-hover:text-black mb-1 transition-colors">
                        {card.title}
                      </h3>
                      <p className="text-xs text-[#666560] leading-relaxed line-clamp-2">
                        {card.description}
                      </p>
                    </div>

                    <div className="mt-4 pt-3 border-t border-[#F0EFEA] flex items-center justify-between text-xs font-semibold text-[#8C8B85] group-hover:text-[#191918] transition-colors">
                      <span>Click to explore</span>
                      <ChevronRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                    </div>
                  </motion.div>
                );
              })}
            </motion.div>
          ) : (
            /* ── Expanded State: 2/3 Primary Focused Card + 1/3 Compact Column ── */
            <motion.div
              key="expanded-impact-layout"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.35 }}
              className="flex flex-col lg:flex-row gap-6 items-stretch"
            >
              {/* Primary 2/3 Expanded Card */}
              {expandedCard && ExpandedIcon && (
                <motion.div
                  layoutId={`impact-card-${expandedIndex}`}
                  className="w-full lg:w-2/3 p-8 sm:p-10 rounded-3xl bg-white border border-[#E6E4DF] shadow-[0_12px_40px_rgba(0,0,0,0.06)] relative flex flex-col justify-between overflow-hidden"
                >
                  {/* Close / Collapse button */}
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setExpandedIndex(null);
                    }}
                    aria-label="Collapse card"
                    className="absolute top-6 right-6 w-9 h-9 rounded-full bg-[#FAF9F5] border border-[#E6E4DF] flex items-center justify-center text-[#666560] hover:text-[#191918] hover:bg-[#F0EFEA] transition-colors z-20 cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>

                  <div>
                    {/* Top Row: Icon + Tag + Metric */}
                    <div className="flex flex-wrap items-center gap-4 mb-6">
                      <div className={`p-3.5 rounded-2xl border ${expandedCard.accent}`}>
                        <ExpandedIcon className="w-7 h-7" />
                      </div>
                      <div className="inline-flex items-center gap-2">
                        <span className="text-xs font-extrabold px-3 py-1 rounded-full bg-[#191918] text-white tracking-tight">
                          {expandedCard.tag}
                        </span>
                        <span className="font-serif text-3xl sm:text-4xl font-black text-[#191918]">
                          {expandedCard.metric}
                        </span>
                      </div>
                    </div>

                    {/* Title & Core Description */}
                    <h3 className="font-serif text-2xl sm:text-3xl font-bold text-[#191918] tracking-tight mb-3">
                      {expandedCard.title}
                    </h3>
                    <p className="text-sm sm:text-base text-[#666560] leading-relaxed mb-6">
                      {expandedCard.description}
                    </p>

                    {/* Key Benefits List */}
                    <div className="space-y-2.5 mb-6">
                      <h4 className="text-xs font-bold uppercase tracking-wider text-[#191918]/70">
                        Key Study Advantage
                      </h4>
                      {expandedCard.benefits.map((benefit, bIdx) => (
                        <div key={bIdx} className="flex items-start gap-2.5 text-xs sm:text-sm text-[#191918]">
                          <div className="w-5 h-5 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0 mt-0.5">
                            <Check className="w-3 h-3 stroke-[2.5]" />
                          </div>
                          <span>{benefit}</span>
                        </div>
                      ))}
                    </div>

                    {/* Testimonial Quote */}
                    <div className="p-4 rounded-xl bg-[#FAF9F5] border border-[#E6E4DF]/80 text-xs sm:text-sm italic text-[#666560]">
                      "{expandedCard.quote}"
                    </div>
                  </div>

                  {/* Footer hint */}
                  <div className="mt-6 pt-4 border-t border-[#F0EFEA] flex items-center justify-between text-xs text-[#8C8B85]">
                    <span>Click anywhere to toggle</span>
                    <button
                      onClick={() => setExpandedIndex(null)}
                      className="font-bold text-[#191918] hover:underline"
                    >
                      Show All Highlights
                    </button>
                  </div>
                </motion.div>
              )}

              {/* Sidebar 1/3 Column: Other Impact Cards */}
              <div className="w-full lg:w-1/3 flex flex-col gap-3.5">
                <div className="px-1 text-xs font-bold uppercase tracking-wider text-[#8C8B85]">
                  Other Highlights (click to switch)
                </div>
                {otherCards.map((card) => {
                  const Icon = card.icon;
                  return (
                    <motion.div
                      key={card.originalIndex}
                      layoutId={`impact-card-${card.originalIndex}`}
                      onClick={() => handleCardClick(card.originalIndex)}
                      onKeyDown={(e) => handleKeyDown(e, card.originalIndex)}
                      tabIndex={0}
                      role="button"
                      aria-expanded={false}
                      className="p-5 rounded-2xl bg-white border border-[#E6E4DF] hover:border-slate-400/80 shadow-[0_4px_16px_rgba(0,0,0,0.02)] hover:shadow-md transition-all duration-300 flex items-center justify-between cursor-pointer group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
                    >
                      <div className="flex items-center gap-3.5 min-w-0">
                        <div className={`p-2.5 rounded-xl border shrink-0 ${card.accent}`}>
                          <Icon className="w-4 h-4" />
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <span className="font-serif font-extrabold text-sm text-[#191918]">
                              {card.metric}
                            </span>
                            <span className="text-[10px] text-[#8C8B85]">•</span>
                            <span className="text-[10px] font-semibold text-[#8C8B85] truncate">
                              {card.tag}
                            </span>
                          </div>
                          <h4 className="font-bold text-xs sm:text-sm text-[#191918] group-hover:text-black truncate transition-colors">
                            {card.title}
                          </h4>
                        </div>
                      </div>
                      <ChevronRight className="w-4 h-4 text-[#8C8B85] group-hover:text-[#191918] group-hover:translate-x-0.5 transition-all shrink-0 ml-2" />
                    </motion.div>
                  );
                })}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      {/* Feature Matrix Table Header Label */}
      <div className="mb-4 flex items-center justify-between px-2">
        <h3 className="font-serif text-xl font-bold text-[#191918]">
          Feature Breakdown vs Alternatives
        </h3>
        <span className="text-xs text-[#75736C]">Updated for 2026</span>
      </div>

      {/* Comparison Table Card */}
      <div className="w-full bg-white border border-[#E6E4DF] rounded-2xl shadow-[0_8px_30px_rgba(0,0,0,0.04)] overflow-hidden overflow-x-auto">
        <table className="w-full text-left border-collapse min-w-160">
          <thead>
            <tr className="border-b border-[#E6E4DF] bg-[#FAF9F5]">
              <th className="py-5 px-6 text-xs font-bold text-[#191918] uppercase tracking-wider w-2/5">
                Core Capability
              </th>
              <th className="py-5 px-4 text-center text-sm font-extrabold text-[#191918] bg-indigo-50/60 w-1/5 border-x border-indigo-100/80">
                <div className="flex items-center justify-center gap-1.5">
                  <span className="font-serif text-base text-[#4338CA]">StudyAlone</span>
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
