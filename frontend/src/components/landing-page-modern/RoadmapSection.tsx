import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Mic,
  Smartphone,
  Brain,
  GraduationCap,
  Video,
  ShieldCheck,
  ChevronRight,
  X,
} from "lucide-react";

export const RoadmapSection = () => {
  const [expandedIndex, setExpandedIndex] = useState<number | null>(null);

  const upcomingFeatures = [
    {
      icon: Video,
      tag: "Extension • Q4 2026",
      title: "YouTube Study Video Sidecar Companion",
      description:
        "In-page floating timer and AI transcript study synthesizer directly beside YouTube lecture & study streams without tab switching.",
      bgColor: "bg-[#FFF0F2]",
    },
    {
      icon: ShieldCheck,
      tag: "Pro Plan • Q4 2026",
      title: "Smart Focus Guardian & Reel Restrictor",
      description:
        "Intelligent distraction restrictor that blocks Instagram Reels, TikTok, YouTube Shorts, and algorithmic feeds during active Pomodoros.",
      bgColor: "bg-[#F5F3FF]",
    },
    {
      icon: GraduationCap,
      tag: "Q1 2027",
      title: "Verified Campus Study Hubs",
      description:
        "Join verified university focus rooms (MIT, Harvard, Stanford, Oxford) and rank on your school’s collegiate study leaderboard.",
      bgColor: "bg-[#ECFDF5]",
    },
    {
      icon: Smartphone,
      tag: "Q1 2027",
      title: "Native Mobile & Widget Suite",
      description:
        "Dedicated iOS & Android apps with live lockscreen widgets, standby focus timers & background ambient audio.",
      bgColor: "bg-[#FFFBEB]",
    },
    {
      icon: Brain,
      tag: "Pro Plan • Q1 2027",
      title: "AI Spaced-Repetition Exam Planner",
      description:
        "Algorithmic review schedules calibrated to your forgetting curve, past session retrospectives, and upcoming exam deadlines.",
      bgColor: "bg-[#F0F9FF]",
    },
    {
      icon: Mic,
      tag: "Pro Plan • Q2 2027",
      title: "Voice-Guided Feynman Copilot",
      description:
        "Speak your explanations out loud to the AI copilot and receive real-time constructive feedback highlighting logical gaps in your mental models.",
      bgColor: "bg-[#EEF2FF]",
    },
  ];

  const handleCardClick = (index: number) => {
    setExpandedIndex((prev) => (prev === index ? null : index));
  };

  const handleKeyDown = (e: React.KeyboardEvent, index: number) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      handleCardClick(index);
    }
  };

  const expandedFeature = expandedIndex !== null ? upcomingFeatures[expandedIndex] : null;
  const ExpandedIcon = expandedFeature ? expandedFeature.icon : null;
  const otherFeatures =
    expandedIndex !== null
      ? upcomingFeatures
          .map((item, idx) => ({ ...item, originalIndex: idx }))
          .filter((_, idx) => idx !== expandedIndex)
      : [];

  return (
    <section
      className="relative w-full py-16 md:py-24 px-4 sm:px-8 lg:px-16 max-w-7xl mx-auto select-none"
      id="roadmap"
    >
      {/* Section Header */}
      <div className="text-center max-w-3xl mx-auto mb-16">
        <h2 className="font-serif text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight text-[#191918]">
          What We’re Building Next
        </h2>
        <p className="text-sm sm:text-base text-[#666560] mt-3 max-w-xl mx-auto font-normal">
          StudyAlone is built by students and engineers who study every day. Here’s a glimpse into the
          innovations launching next.
        </p>
      </div>

      {/* Interactive Roadmap Layout */}
      <motion.div layout transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}>
        <AnimatePresence mode="wait" initial={false}>
          {expandedIndex === null ? (
            /* ── Collapsed Grid: 6 Compact Cards ── */
            <motion.div
              key="collapsed-grid"
              initial={false}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.3 }}
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8"
            >
              {upcomingFeatures.map((item, index) => {
                const Icon = item.icon;
                return (
                  <motion.div
                    key={index}
                    layoutId={`roadmap-card-${index}`}
                    onClick={() => handleCardClick(index)}
                    onKeyDown={(e) => handleKeyDown(e, index)}
                    tabIndex={0}
                    role="button"
                    aria-expanded={false}
                    className="flex flex-col items-center text-center p-8 sm:p-10 rounded-[32px] bg-white border border-[#E6E4DF] shadow-[0_4px_24px_rgba(0,0,0,0.02)] hover:border-slate-400/70 hover:shadow-md transition-all duration-300 cursor-pointer group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2 select-none"
                  >
                    {/* Soft Pastel Squircle with Offset Dark Pill Tag */}
                    <div className="relative mb-6">
                      <div
                        className={`w-24 h-24 rounded-[26px] ${item.bgColor} flex items-center justify-center transition-transform duration-300 group-hover:scale-105`}
                      >
                        <Icon className="w-8 h-8 stroke-[1.75] text-[#191918]" />
                      </div>
                      <span className="absolute -top-2.5 right-1.5 text-[10px] font-extrabold px-2.5 py-0.5 rounded-full bg-[#191918] text-white shadow-xs tracking-tight z-10">
                        {item.tag}
                      </span>
                    </div>

                    {/* Title & Interaction Cue */}
                    <h3 className="font-bold text-lg sm:text-xl text-[#191918] group-hover:text-black transition-colors mb-2">
                      {item.title}
                    </h3>

                    <div className="mt-3 flex items-center gap-1 text-xs font-semibold text-[#8C8B85] group-hover:text-[#191918] transition-colors">
                      <span>Click to expand</span>
                      <ChevronRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                    </div>
                  </motion.div>
                );
              })}
            </motion.div>
          ) : (
            /* ── Expanded State: 2/3 Primary Focused Card + 1/3 Compact Column ── */
            <motion.div
              key="expanded-layout"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.3 }}
              className="flex flex-col lg:flex-row gap-6 items-stretch"
            >
              {/* Primary Focused Card (~2/3 width on desktop) */}
              {expandedFeature && ExpandedIcon && (
                <motion.div
                  layoutId={`roadmap-card-${expandedIndex}`}
                  onClick={() => handleCardClick(expandedIndex)}
                  onKeyDown={(e) => handleKeyDown(e, expandedIndex)}
                  tabIndex={0}
                  role="button"
                  aria-expanded={true}
                  className="lg:w-[65%] w-full bg-white border-2 border-[#191918]/15 rounded-[32px] p-8 sm:p-10 shadow-[0_8px_32px_rgba(0,0,0,0.06)] flex flex-col justify-between cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2 select-none relative group"
                >
                  <div>
                    {/* Top Row: Icon + Badge + Close Button */}
                    <div className="flex items-center justify-between w-full mb-8">
                      <div className="flex items-center gap-4">
                        <div
                          className={`w-20 h-20 sm:w-24 sm:h-24 rounded-[26px] ${expandedFeature.bgColor} flex items-center justify-center shrink-0`}
                        >
                          <ExpandedIcon className="w-8 h-8 sm:w-9 sm:h-9 stroke-[1.75] text-[#191918]" />
                        </div>
                        <div>
                          <span className="text-[11px] font-extrabold px-3 py-1 rounded-full bg-[#191918] text-white shadow-xs tracking-tight">
                            {expandedFeature.tag}
                          </span>
                          <span className="ml-2.5 text-xs font-semibold text-[#8C8B85]">
                            Milestone {expandedIndex + 1} of 6
                          </span>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setExpandedIndex(null);
                        }}
                        className="p-2.5 rounded-full hover:bg-slate-100 text-slate-400 hover:text-slate-900 transition-colors"
                        aria-label="Collapse card"
                      >
                        <X className="w-5 h-5" />
                      </button>
                    </div>

                    {/* Title */}
                    <h3 className="font-serif font-bold text-2xl sm:text-3xl lg:text-4xl text-[#191918] mb-4 tracking-tight">
                      {expandedFeature.title}
                    </h3>

                    {/* Full Description Revealed */}
                    <p className="text-sm sm:text-base lg:text-lg text-[#55544E] leading-relaxed max-w-2xl font-normal">
                      {expandedFeature.description}
                    </p>
                  </div>

                  {/* Bottom Metadata & Collapse Hint */}
                  <div className="mt-10 pt-6 border-t border-[#F0EFEA] flex items-center justify-between text-xs text-[#8C8B85]">
                    <span className="font-medium">Primary Focus Roadmap</span>
                    <span className="font-semibold text-indigo-600 group-hover:underline flex items-center gap-1">
                      Click card to collapse
                    </span>
                  </div>
                </motion.div>
              )}

              {/* Compact Remaining Cards (~1/3 width on desktop) */}
              <div className="lg:w-[35%] w-full flex flex-col gap-3 justify-between">
                {otherFeatures.map((item) => {
                  const Icon = item.icon;
                  return (
                    <motion.div
                      key={item.originalIndex}
                      layoutId={`roadmap-card-${item.originalIndex}`}
                      onClick={() => handleCardClick(item.originalIndex)}
                      onKeyDown={(e) => handleKeyDown(e, item.originalIndex)}
                      tabIndex={0}
                      role="button"
                      aria-expanded={false}
                      className="bg-white border border-[#E6E4DF] hover:border-slate-400/80 rounded-[22px] p-4 sm:p-5 flex items-center gap-4 transition-all duration-200 hover:shadow-sm cursor-pointer group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 select-none"
                    >
                      <div
                        className={`w-12 h-12 rounded-[16px] ${item.bgColor} flex items-center justify-center shrink-0 transition-transform duration-200 group-hover:scale-105`}
                      >
                        <Icon className="w-5 h-5 stroke-[1.75] text-[#191918]" />
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-[#191918] text-white shadow-xs tracking-tight">
                            {item.tag}
                          </span>
                        </div>
                        <h4 className="font-bold text-xs sm:text-sm text-[#191918] truncate group-hover:text-black transition-colors">
                          {item.title}
                        </h4>
                      </div>

                      <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-slate-900 group-hover:translate-x-0.5 transition-all shrink-0" />
                    </motion.div>
                  );
                })}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </section>
  );
};
