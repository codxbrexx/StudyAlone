import { Rocket, Mic, Trophy, Smartphone, Brain, GraduationCap, Sparkles, MessageSquarePlus } from 'lucide-react';

export const RoadmapSection = () => {
  const upcomingFeatures = [
    {
      icon: Mic,
      tag: 'Q4 2026',
      title: 'AI Voice Study Companion',
      description: 'Interactive AI voice companion that quizzes you verbally on your uploaded study notes and PDF documents.',
      bgColor: 'bg-sky-50 border border-sky-100',
    },
    {
      icon: GraduationCap,
      tag: 'Q4 2026',
      title: 'Verified Campus Hubs',
      description: 'Join verified university focus rooms (MIT, Harvard, Oxford) and rank on your school’s study leaderboard.',
      bgColor: 'bg-emerald-50 border border-emerald-100',
    },
    {
      icon: Trophy,
      tag: 'Q1 2027',
      title: 'Sprint Tournaments & Rewards',
      description: 'Compete in weekly 24-hour multiplayer focus marathons with real study badges, gift vouchers & prizes.',
      bgColor: 'bg-amber-50 border border-amber-100',
    },
    {
      icon: Smartphone,
      tag: 'Q1 2027',
      title: 'Native Mobile & Widget Suite',
      description: 'Dedicated iOS & Android apps with live lockscreen widgets, standby focus timers & background audio.',
      bgColor: 'bg-rose-50 border border-rose-100',
    },
    {
      icon: Brain,
      tag: 'Q2 2027',
      title: 'Neural Brainwave Focus Sync',
      description: 'Integrate hardware EEG sensors (Muse/Neurable) to track deep focus vs fatigue levels in real time.',
      bgColor: 'bg-purple-50 border border-purple-100',
    },
    {
      icon: MessageSquarePlus,
      tag: 'Q2 2027',
      title: 'Community Feature Voting',
      description: 'Vote on upcoming feature requests directly from your dashboard and shape the roadmap of DeepStudy.',
      bgColor: 'bg-indigo-50 border border-indigo-100',
    },
  ];

  return (
    <section className="relative w-full py-16 md:py-24 px-4 sm:px-8 lg:px-16 max-w-7xl mx-auto" id="roadmap">
      {/* Section Header */}
      <div className="text-center max-w-3xl mx-auto mb-16">
        <h2 className="font-serif text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight text-slate-900">
          What We’re Building Next
        </h2>
        <p className="text-sm sm:text-base text-slate-600 mt-3 max-w-xl mx-auto">
          DeepStudy is built by students and engineers who study every day. Here’s a glimpse into the innovations launching next.
        </p>
      </div>

      {/* Grid of Roadmap Features matching the Soft Pastel Squircle Style */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 sm:gap-10">
        {upcomingFeatures.map((item, index) => {
          const Icon = item.icon;
          return (
            <div
              key={index}
              className="flex flex-col items-center text-center p-6 rounded-3xl bg-white border border-slate-100 shadow-[0_4px_24px_rgba(0,0,0,0.02)] hover:shadow-[0_12px_36px_rgba(0,0,0,0.06)] transition-all duration-300 group"
            >
              {/* Soft Pastel Rounded Squircle Icon Container */}
              <div className={`w-20 h-20 rounded-3xl ${item.bgColor} flex items-center justify-center transition-transform duration-300 relative`}>
                <Icon className="w-8 h-8 text-slate-900 stroke-[1.75]" />
                <span className="absolute -top-2 -right-2 text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-900 text-white shadow-sm">
                  {item.tag}
                </span>
              </div>

              {/* Title & Description */}
              <h3 className="font-bold text-base sm:text-lg text-slate-900 mt-5 group-hover:text-gray-700 transition-colors">
                {item.title}
              </h3>
              <p className="text-xs sm:text-sm text-slate-500 mt-2 leading-relaxed max-w-xs">
                {item.description}
              </p>
            </div>
          );
        })}
      </div>
    </section>
  );
};
