import { useEffect, useState } from 'react';
import useEmblaCarousel from 'embla-carousel-react';
import {
  Timer,
  ListTodo,
  BarChart2,
  Music2,
  Clock,
  Users,
  Trophy,
  BookMarked,
  Sparkles,
  Star,
  Zap,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { CLOUDINARY_ASSETS } from '../../../constants/cloudinaryAssets';

const detailedFeatures = [
  {
    icon: Timer,
    color: 'indigo',
    title: 'Designed for deep, uninterrupted work.',
    subtitle: 'Focus Engine',
    features: [
      'Universal bottom dock connecting timer, tasks, rooms, notes, journal, and AI in 1-click',
      'Fully customizable Pomodoro & Stopwatch intervals with smart auto-cycle breaks',
      'Single-key Zen Mode (M) hiding all UI chrome for absolute concentration',
    ],
  },
  {
    icon: Users,
    color: 'rose',
    title: 'Study together with real-time co-working synergies.',
    subtitle: 'Multiplayer Focus Rooms',
    features: [
      'Join live public & private study spaces with synchronized Pomodoro timers',
      'Unlock team synergy XP multipliers (1.2x Duo, 1.35x Trio, 1.5x Squad bonus)',
      'Shared collective focus goals with +50 XP group celebration milestones',
      'Synchronized ambient audio presets (SYNCED/SOLO) across all room members',
    ],
  },
  {
    icon: Sparkles,
    color: 'cyan',
    title: 'AI that structures dense material into deep study blocks.',
    subtitle: 'Cognitive Study AI',
    features: [
      'Upload PDFs & lecture slides to generate Executive Mental Models and study sheets',
      'Interactive Feynman Active Recall prompts with hints and collapsible reveals',
      'Automated Chapter-to-Pomodoro task decomposition with 1-click task import',
      'Context-aware study copilot grounded strictly in your uploaded materials',
    ],
  },
  {
    icon: BookMarked,
    color: 'amber',
    title: 'Turn daily focus sessions into lasting knowledge retention.',
    subtitle: 'Learning Journal',
    features: [
      'Automatic post-session debrief modal capturing reflections, energy & focus ratings',
      'Chronological retrospective timeline at /journal with milestone breakthrough ribbons',
      'Track conceptual models, formulas, and milestones across study sessions',
      'Search and filter study history by subject, tag, or breakthrough moment',
    ],
  },
  {
    icon: Trophy,
    color: 'fuchsia',
    title: 'Level up your academic identity with XP and badges.',
    subtitle: 'Gamification & Tiers',
    features: [
      '15-tier exponential level progression from Initiate to Grandmaster',
      '21-badge rarity shelf (Common to Legendary) celebrating consistency milestones',
      'Daily streak shields protecting your hard-earned study streaks from accidental breaks',
      'Compete on global, school, and room-level focus leaderboards with live podium rankings',
    ],
  },
  {
    icon: ListTodo,
    color: 'emerald',
    title: 'Your study tasks and assignments, structured with clarity.',
    subtitle: 'Task Manager',
    features: [
      'Visual drag-and-drop Kanban boards with custom priorities and deadlines',
      '1-click convert AI syllabus breakdown into scheduled task blocks',
      'Seamlessly link tasks directly to your active Pomodoro session',
    ],
  },
  {
    icon: BarChart2,
    color: 'violet',
    title: 'Understand your peak cognitive hours and patterns.',
    subtitle: 'Productivity Analytics',
    features: [
      '24-hour daily focus hourly bar charts with day-by-day navigation',
      '52-week activity heatmaps tracking daily consistency and session velocity',
      'Digital Habits analytics and 1-click CSV data export for attendance records',
    ],
  },
  {
    icon: Music2,
    color: 'pink',
    title: 'Your music and spatial soundscapes, your flow.',
    subtitle: 'Spotify & Ambient Audio',
    features: [
      'Play, pause, and skip directly from StudyAlone without context switching',
      'Zero-download procedural Web Audio mixer (Rain, Birds, Campfire, Brown Noise)',
      'Curated HD ambient scenes (Lofi Cafe, Rainy Window, Cyberpunk Studio)',
    ],
  },
  {
    icon: Clock,
    color: 'amber',
    title: 'Know exactly where your billable and study hours go.',
    subtitle: 'Time Tracking & Extension',
    features: [
      'Clock-in / clock-out attendance logging for lab sessions and remote work',
      'Companion Chrome Extension with bi-directional timer and task deep sync',
      'Automatic session history with tag categories and exportable timesheets',
    ],
  },
];

const colorMap: Record<string, { bg: string; text: string; badge: string; dot: string }> = {
  indigo: { bg: 'bg-indigo-500/10', text: 'text-indigo-600', badge: 'bg-indigo-500/20', dot: 'bg-indigo-500' },
  rose: { bg: 'bg-rose-500/10', text: 'text-rose-600', badge: 'bg-rose-500/20', dot: 'bg-rose-500' },
  fuchsia: { bg: 'bg-fuchsia-500/10', text: 'text-fuchsia-600', badge: 'bg-fuchsia-500/20', dot: 'bg-fuchsia-500' },
  emerald: { bg: 'bg-emerald-500/10', text: 'text-emerald-600', badge: 'bg-emerald-500/20', dot: 'bg-emerald-500' },
  violet: { bg: 'bg-violet-500/10', text: 'text-violet-600', badge: 'bg-violet-500/20', dot: 'bg-violet-500' },
  pink: { bg: 'bg-pink-500/10', text: 'text-pink-600', badge: 'bg-pink-500/20', dot: 'bg-pink-500' },
  amber: { bg: 'bg-amber-500/10', text: 'text-amber-600', badge: 'bg-amber-500/20', dot: 'bg-amber-500' },
  cyan: { bg: 'bg-cyan-500/10', text: 'text-cyan-600', badge: 'bg-cyan-500/20', dot: 'bg-cyan-500' },
};

type Feature = (typeof detailedFeatures)[number];

const FeatureVisual = ({ feature }: { feature: Feature }) => {
  switch (feature.subtitle) {
    case 'Focus Engine':
      return (
        <img
          src={CLOUDINARY_ASSETS.deepWorkElements}
          alt="Deep Work Focus Session"
          crossOrigin="anonymous"
          referrerPolicy="no-referrer"
          onError={(e) => { (e.currentTarget as HTMLImageElement).src = CLOUDINARY_ASSETS.deepWorkElements; }}
          className="w-full h-auto object-contain"
        />
      );
    case 'Multiplayer Focus Rooms':
      return (
        <img
          src={CLOUDINARY_ASSETS.roomUi}
          alt="Multiplayer Focus Rooms"
          crossOrigin="anonymous"
          referrerPolicy="no-referrer"
          onError={(e) => { (e.currentTarget as HTMLImageElement).src = CLOUDINARY_ASSETS.roomUi; }}
          className="w-full h-auto object-contain"
        />
      );
    case 'Cognitive Study AI':
      return (
        <img
          src={CLOUDINARY_ASSETS.aiElements}
          alt="StudyAlone AI"
          crossOrigin="anonymous"
          referrerPolicy="no-referrer"
          onError={(e) => { (e.currentTarget as HTMLImageElement).src = CLOUDINARY_ASSETS.aiElements; }}
          className="w-full h-auto object-contain"
        />
      );
    case 'Learning Journal':
      return (
        <div className="w-full max-w-lg bg-white/95 rounded-3xl p-6 sm:p-7 border border-[#E6E4DF] shadow-[0_12px_40px_rgba(0,0,0,0.06)] space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-[#F0EFEA]">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-2xl bg-amber-500/10 text-amber-600 border border-amber-500/20">
                <BookMarked className="w-5 h-5" />
              </div>
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-amber-700">
                  Post-Session Debrief
                </span>
                <h4 className="text-sm font-bold text-slate-900">Distributed Systems • Consensus Protocols</h4>
              </div>
            </div>
            <span className="text-xs font-bold px-3 py-1 rounded-full bg-amber-50 text-amber-800 border border-amber-200/80">
              Milestone
            </span>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="p-3 rounded-xl bg-[#FAF9F5] border border-[#E6E4DF]/80">
              <div className="text-[11px] font-semibold text-slate-500 mb-1">Focus Quality</div>
              <div className="flex items-center gap-1 text-amber-500">
                {[1, 2, 3, 4, 5].map((s) => (
                  <Star key={s} className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                ))}
                <span className="text-xs font-bold text-slate-700 ml-1">5/5</span>
              </div>
            </div>
            <div className="p-3 rounded-xl bg-[#FAF9F5] border border-[#E6E4DF]/80">
              <div className="text-[11px] font-semibold text-slate-500 mb-1">Energy Level</div>
              <div className="flex items-center gap-1 text-amber-500">
                {[1, 2, 3, 4].map((s) => (
                  <Zap key={s} className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                ))}
                <span className="text-xs font-bold text-slate-700 ml-1">High</span>
              </div>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-[#FAF9F5] border border-[#E6E4DF]/80 space-y-1.5">
            <div className="flex items-center justify-between text-xs font-bold text-slate-800">
              <span>Session Breakthrough</span>
              <span className="text-[11px] text-emerald-600 font-semibold flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5" /> Saved to /journal
              </span>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              "Mastered leader election timeouts and log replication invariants. Ready for tomorrow&apos;s distributed algorithms sprint."
            </p>
          </div>

          <div className="flex items-center justify-between pt-2 text-xs text-slate-500 font-medium">
            <div className="flex items-center gap-1.5">
              <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 font-mono text-[11px]">#Midterms</span>
              <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 font-mono text-[11px]">#Algorithms</span>
            </div>
            <div className="flex items-center gap-1 text-indigo-600 font-semibold">
              <Clock className="w-3.5 h-3.5" />
              <span>50m Focus logged</span>
            </div>
          </div>
        </div>
      );
    case 'Gamification & Tiers':
      return (
        <img
          src={CLOUDINARY_ASSETS.leaderboardUi}
          alt="Gamification & Leaderboards"
          crossOrigin="anonymous"
          referrerPolicy="no-referrer"
          onError={(e) => { (e.currentTarget as HTMLImageElement).src = CLOUDINARY_ASSETS.leaderboardUi; }}
          className="w-full h-auto object-contain"
        />
      );
    case 'Task Manager':
      return (
        <img
          src={CLOUDINARY_ASSETS.planFocus}
          alt="Plan & Focus Task Manager"
          crossOrigin="anonymous"
          referrerPolicy="no-referrer"
          onError={(e) => { (e.currentTarget as HTMLImageElement).src = CLOUDINARY_ASSETS.planFocus; }}
          className="w-full h-auto object-contain"
        />
      );
    case 'Productivity Analytics':
      return (
        <img
          src={CLOUDINARY_ASSETS.productivityElement}
          alt="Productivity Analytics"
          crossOrigin="anonymous"
          referrerPolicy="no-referrer"
          onError={(e) => { (e.currentTarget as HTMLImageElement).src = CLOUDINARY_ASSETS.productivityElement; }}
          className="w-full h-auto object-contain"
        />
      );
    case 'Spotify & Ambient Audio':
      return (
        <img
          src={CLOUDINARY_ASSETS.spotifyElements}
          alt="Spotify Control"
          crossOrigin="anonymous"
          referrerPolicy="no-referrer"
          onError={(e) => { (e.currentTarget as HTMLImageElement).src = CLOUDINARY_ASSETS.spotifyElements; }}
          className="w-full h-auto object-contain"
        />
      );
    case 'Time Tracking & Extension':
      return (
        <img
          src={CLOUDINARY_ASSETS.timeTrackerElements}
          alt="Time Tracking"
          crossOrigin="anonymous"
          referrerPolicy="no-referrer"
          onError={(e) => { (e.currentTarget as HTMLImageElement).src = CLOUDINARY_ASSETS.timeTrackerElements; }}
          className="w-full h-auto object-contain"
        />
      );
    default:
      return null;
  }
};

const FeatureCard = ({ feature }: { feature: Feature }) => {
  const Icon = feature.icon;
  const colors = colorMap[feature.color as keyof typeof colorMap];

  return (
    <div className="bg-white rounded-3xl border border-[#E6E4DF] shadow-[0_12px_40px_rgba(0,0,0,0.05)] p-6 sm:p-10 md:p-12 flex flex-col md:flex-row items-center gap-8 md:gap-14 h-full">
      {/* Text Content */}
      <div className="md:w-1/2 space-y-5 md:space-y-6">
        <div className="inline-flex items-center gap-3 px-4 py-2 rounded-lg bg-slate-100/80">
          <div className={`p-2 rounded-lg ${colors.bg}`}>
            <Icon className={`w-5 h-5 ${colors.text}`} />
          </div>
          <span className={`text-sm font-semibold ${colors.text}`}>{feature.subtitle}</span>
        </div>

        <h3 className="text-2xl md:text-3xl font-bold text-slate-900 tracking-tight leading-tight">
          {feature.title}
        </h3>

        <ul className="space-y-3 md:space-y-4">
          {feature.features.map((feat, i) => (
            <li key={i} className="flex items-start gap-4">
              <div className={`w-1.5 h-1.5 rounded-full shrink-0 mt-2.5 ${colors.dot}`} />
              <span className="text-slate-600 text-base md:text-lg leading-relaxed">{feat}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* Visual Demo */}
      <div className="md:w-1/2 w-full flex justify-center items-center overflow-visible">
        <FeatureVisual feature={feature} />
      </div>
    </div>
  );
};

export const DetailedFeaturesSection = () => {
  const [emblaRef, emblaApi] = useEmblaCarousel({ loop: true, align: 'center' });
  const [selectedIndex, setSelectedIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      if (emblaApi) {
        emblaApi.scrollNext();
      }
    }, 6000);

    return () => clearInterval(interval);
  }, [emblaApi]);

  useEffect(() => {
    const onSelect = () => {
      setSelectedIndex(emblaApi?.selectedScrollSnap() ?? 0);
    };

    if (emblaApi) {
      emblaApi.on('select', onSelect);
      onSelect();
    }

    return () => {
      if (emblaApi) {
        emblaApi.off('select', onSelect);
      }
    };
  }, [emblaApi]);

  const scrollPrev = () => emblaApi?.scrollPrev();
  const scrollNext = () => emblaApi?.scrollNext();

  return (
    <section className="relative w-full bg-transparent py-20 md:py-32 lg:py-40 px-4 md:px-8 lg:px-20" id="features">
      <div className="mx-auto max-w-6xl">
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-12 md:mb-16">
          <h2 className="font-serif text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight text-[#191918]">
            Everything you need to focus
          </h2>
          <p className="text-sm sm:text-base text-[#666560] mt-4 leading-relaxed">
            Nine tools built into one workspace — swipe through to see what's inside.
          </p>
        </div>

        {/* Carousel */}
        <div className="embla overflow-hidden" ref={emblaRef}>
          <div className="embla__container flex gap-6 md:gap-8">
            {detailedFeatures.map((feature, index) => (
              <div key={index} className="embla__slide min-w-0 basis-full shrink-0">
                <FeatureCard feature={feature} />
              </div>
            ))}
          </div>
        </div>

        {/* Navigation */}
        <div className="flex items-center justify-between mt-8 md:mt-12">
          {/* Dots */}
          <div className="flex gap-2">
            {detailedFeatures.map((_, index) => (
              <button
                key={index}
                onClick={() => emblaApi?.scrollTo(index)}
                aria-label={`Go to feature ${index + 1}`}
                className={`h-2 rounded-full transition-all ${
                  index === selectedIndex
                    ? 'bg-indigo-600 w-8'
                    : 'bg-slate-300 hover:bg-slate-400 w-2'
                }`}
              />
            ))}
          </div>

          {/* Arrow Buttons */}
          <div className="flex gap-3">
            <button
              onClick={scrollPrev}
              aria-label="Previous feature"
              className="p-2.5 rounded-full border border-slate-200 hover:border-indigo-500/40 text-slate-400 hover:text-indigo-600 transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button
              onClick={scrollNext}
              aria-label="Next feature"
              className="p-2.5 rounded-full border border-slate-200 hover:border-indigo-500/40 text-slate-400 hover:text-indigo-600 transition-colors cursor-pointer"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};
