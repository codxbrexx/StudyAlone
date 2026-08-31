import { Mic, Trophy, Smartphone, Brain, GraduationCap, MessageSquarePlus } from 'lucide-react';

export const RoadmapSection = () => {
  const upcomingFeatures = [
    {
      icon: Mic,
      tag: 'Q4 2026',
      title: 'AI Voice Study Companion',
      description: 'Interactive AI voice companion that quizzes you verbally on your uploaded study notes and PDF documents.',
      bgColor: 'bg-[#F0F9FF]',
    },
    {
      icon: GraduationCap,
      tag: 'Q4 2026',
      title: 'Verified Campus Hubs',
      description: 'Join verified university focus rooms (MIT, Harvard, Oxford) and rank on your school’s study leaderboard.',
      bgColor: 'bg-[#ECFDF5]',
    },
    {
      icon: Trophy,
      tag: 'Q1 2027',
      title: 'Sprint Tournaments & Rewards',
      description: 'Compete in weekly 24-hour multiplayer focus marathons with real study badges, gift vouchers & prizes.',
      bgColor: 'bg-[#FFFBEB]',
    },
    {
      icon: Smartphone,
      tag: 'Q1 2027',
      title: 'Native Mobile & Widget Suite',
      description: 'Dedicated iOS & Android apps with live lockscreen widgets, standby focus timers & background audio.',
      bgColor: 'bg-[#FFF0F2]',
    },
    {
      icon: Brain,
      tag: 'Q2 2027',
      title: 'Neural Brainwave Focus Sync',
      description: 'Integrate hardware EEG sensors (Muse/Neurable) to track deep focus vs fatigue levels in real time.',
      bgColor: 'bg-[#FAF5FF]',
    },
    {
      icon: MessageSquarePlus,
      tag: 'Q2 2027',
      title: 'Community Feature Voting',
      description: 'Vote on upcoming feature requests directly from your dashboard and shape the roadmap of DeepStudy.',
      bgColor: 'bg-[#EEF2FF]',
    },
  ];

  return (
    <section className="relative w-full py-16 md:py-24 px-4 sm:px-8 lg:px-16 max-w-7xl mx-auto select-none" id="roadmap">
      {/* Section Header */}
      <div className="text-center max-w-3xl mx-auto mb-16">
        <h2 className="font-serif text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight text-[#191918]">
          What We’re Building Next
        </h2>
        <p className="text-sm sm:text-base text-[#666560] mt-3 max-w-xl mx-auto font-normal">
          DeepStudy is built by students and engineers who study every day. Here’s a glimpse into the innovations launching next.
        </p>
      </div>

      {/* Grid of Roadmap Features — Clean Stationary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 sm:gap-10">
        {upcomingFeatures.map((item, index) => {
          const Icon = item.icon;
          return (
            <div
              key={index}
              className="flex flex-col items-center text-center p-8 sm:p-10 rounded-[32px] bg-white border border-[#E6E4DF] shadow-[0_4px_24px_rgba(0,0,0,0.02)]"
            >
              {/* Soft Borderless Pastel Squircle Container with Offset Dark Pill Tag */}
              <div className="relative mb-6">
                <div className={`w-24 h-24 rounded-[26px] ${item.bgColor} flex items-center justify-center`}>
                  <Icon className="w-8 h-8 stroke-[1.75] text-[#191918]" />
                </div>
                <span className="absolute -top-2.5 right-1.5 text-[10px] font-extrabold px-2.5 py-0.5 rounded-full bg-[#191918] text-white shadow-xs tracking-tight z-10">
                  {item.tag}
                </span>
              </div>

              {/* Title & Description */}
              <h3 className="font-bold text-lg sm:text-xl text-[#191918] mb-3">
                {item.title}
              </h3>
              <p className="text-xs sm:text-sm text-[#666560] leading-relaxed max-w-[280px] font-normal">
                {item.description}
              </p>
            </div>
          );
        })}
      </div>
    </section>
  );
};
