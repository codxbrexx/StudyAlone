import {
  Timer,
  ListTodo,
  BarChart2,
  Music2,
  Clock,
  Bot,
  Users,
  Trophy,
} from 'lucide-react';
import { CLOUDINARY_ASSETS } from '../../../constants/cloudinaryAssets';

const detailedFeatures = [
  {
    icon: Timer,
    color: 'indigo',
    title: 'Designed for deep work.',
    subtitle: 'Focus Engine',
    features: [
      'Fully customizable session lengths',
      'Auto-start cycles and smart break management',
      'Every session stored for analytics',
    ],
  },
  {
    icon: Users,
    color: 'rose',
    title: 'Study together in real-time virtual focus rooms.',
    subtitle: 'Multiplayer Focus Rooms',
    features: [
      'Join live public & private study spaces with synchronized Pomodoro timers',
      'Built-in customizable ambient sound mixer (Lofi, Rain, White Noise, Nature)',
      'See live participant presence, status updates, and group productivity counters',
      'Distraction-free environment built to keep your study sessions accountable',
    ],
  },
  {
    icon: Trophy,
    color: 'fuchsia',
    title: 'Level up your productivity with XP and achievements.',
    subtitle: 'Gamification & Tiers',
    features: [
      'Earn Focus XP for every completed timer session and daily streak',
      'Unlock milestone badges and advance through productivity tiers',
      'Compete on focus leaderboards and track your progress over time',
      'Personalize your focus profile with unlocked achievements and stats',
    ],
  },
  {
    icon: ListTodo,
    color: 'emerald',
    title: 'Your tasks, structured with clarity.',
    subtitle: 'Task Manager',
    features: [
      'Visual drag-and-drop kanban boards',
      'Custom categories and statuses',
      'Perfect for study plans and sprint planning',
    ],
  },
  {
    icon: BarChart2,
    color: 'violet',
    title: 'Understand how you work.',
    subtitle: 'Productivity Analytics',
    features: [
      'Daily and weekly performance insights',
      'Focus heatmaps and pattern analysis',
      'Session logs and breakdown reports',
    ],
  },
  {
    icon: Bot,
    color: 'cyan',
    title: 'AI that actually helps you focus.',
    subtitle: 'DeepStudy AI',
    features: [
      'Upload PDFs to chat with your study materials and generate pop quizzes',
      'Auto-adjusting Pomodoro intervals based on your historical drop-off times',
      'Generates tailored, week-by-week study schedules for upcoming exams',
      'Receive daily actionable insights derived strictly from your focus data',
    ],
  },
  {
    icon: Music2,
    color: 'pink',
    title: 'Your music, your flow.',
    subtitle: 'Spotify Control',
    features: [
      'Play, pause, skip directly from DeepStudy',
      'Manage playlists seamlessly',
      'No context switching required',
    ],
  },
  {
    icon: Clock,
    color: 'amber',
    title: 'Know exactly where your time goes.',
    subtitle: 'Time Tracking',
    features: [
      'Clock-in/clock-out functionality',
      'Automatic session logging',
      'Perfect for freelancers and remote workers',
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

export const DetailedFeaturesSection = () => {
  return (
    <section className="relative w-full bg-transparent py-20 md:py-32 lg:py-40 px-4 md:px-8 lg:px-20" id="features">
      <div className="mx-auto max-w-6xl">
        {/* Features List */}
        <div className="space-y-16 md:space-y-24">
          {detailedFeatures.map((feature, index) => {
            const Icon = feature.icon;
            const colors = colorMap[feature.color as keyof typeof colorMap];
            const isEven = index % 2 === 0;

            return (
              <div
                key={index}
                className={`flex flex-col ${isEven ? 'lg:flex-row' : 'lg:flex-row-reverse'} items-center gap-12 lg:gap-16`}
              >
                {/* Text Content */}
                <div className="lg:w-1/2 space-y-6">
                  {/* Badge */}
                  <div className="inline-flex items-center gap-3 px-4 py-2 rounded-lg bg-slate-100/80">
                    <div className={`p-2 rounded-lg ${colors.bg}`}>
                      <Icon className={`w-5 h-5 ${colors.text}`} />
                    </div>
                    <span className={`text-sm font-semibold ${colors.text}`}>
                      {feature.subtitle}
                    </span>
                  </div>

                  {/* Title */}
                  <h3 className="text-2xl md:text-3xl lg:text-4xl font-bold text-slate-900 tracking-tight leading-tight">
                    {feature.title}
                  </h3>

                  {/* Features List */}
                  <ul className="space-y-4">
                    {feature.features.map((feat, i) => (
                      <li
                        key={i}
                        className="flex items-start gap-4"
                      >
                        <div
                          className={`w-1.5 h-1.5 rounded-full shrink-0 mt-2.5 ${colors.dot}`}
                        />
                        <span className="text-slate-600 text-lg leading-relaxed">
                          {feat}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Visual Demo */}
                <div className="lg:w-1/2 w-full">
                  <div className="w-full flex justify-center items-center overflow-visible">
                    {feature.subtitle === 'Focus Engine' && (
                      <img
                        src={CLOUDINARY_ASSETS.deepWorkElements}
                        alt="Deep Work Focus Session"
                        crossOrigin="anonymous"
                        referrerPolicy="no-referrer"
                        onError={(e) => { (e.currentTarget as HTMLImageElement).src = CLOUDINARY_ASSETS.deepWorkElements; }}
                        className="w-full h-auto object-contain drop-shadow-2xl"
                      />
                    )}
                    {feature.subtitle === 'Multiplayer Focus Rooms' && (
                      <img
                        src={CLOUDINARY_ASSETS.roomUi}
                        alt="Multiplayer Focus Rooms"
                        crossOrigin="anonymous"
                        referrerPolicy="no-referrer"
                        onError={(e) => { (e.currentTarget as HTMLImageElement).src = CLOUDINARY_ASSETS.roomUi; }}
                        className="w-full h-auto object-contain drop-shadow-2xl"
                      />
                    )}
                    {feature.subtitle === 'Gamification & Tiers' && (
                      <img
                        src={CLOUDINARY_ASSETS.leaderboardUi}
                        alt="Gamification & Leaderboards"
                        crossOrigin="anonymous"
                        referrerPolicy="no-referrer"
                        onError={(e) => { (e.currentTarget as HTMLImageElement).src = CLOUDINARY_ASSETS.leaderboardUi; }}
                        className="w-full h-auto object-contain drop-shadow-2xl"
                      />
                    )}
                    {feature.subtitle === 'Task Manager' && (
                      <img
                        src={CLOUDINARY_ASSETS.planFocus}
                        alt="Plan & Focus Task Manager"
                        crossOrigin="anonymous"
                        referrerPolicy="no-referrer"
                        onError={(e) => { (e.currentTarget as HTMLImageElement).src = CLOUDINARY_ASSETS.planFocus; }}
                        className="w-full h-auto object-contain drop-shadow-2xl"
                      />
                    )}
                    {feature.subtitle === 'Productivity Analytics' && (
                      <img
                        src={CLOUDINARY_ASSETS.productivityElement}
                        alt="Productivity Analytics"
                        crossOrigin="anonymous"
                        referrerPolicy="no-referrer"
                        onError={(e) => { (e.currentTarget as HTMLImageElement).src = CLOUDINARY_ASSETS.productivityElement; }}
                        className="w-full h-auto object-contain drop-shadow-2xl"
                      />
                    )}
                    {feature.subtitle === 'DeepStudy AI' && (
                      <img
                        src={CLOUDINARY_ASSETS.aiElements}
                        alt="DeepStudy AI"
                        crossOrigin="anonymous"
                        referrerPolicy="no-referrer"
                        onError={(e) => { (e.currentTarget as HTMLImageElement).src = CLOUDINARY_ASSETS.aiElements; }}
                        className="w-full h-auto object-contain drop-shadow-2xl"
                      />
                    )}
                    {feature.subtitle === 'Spotify Control' && (
                      <img
                        src={CLOUDINARY_ASSETS.spotifyElements}
                        alt="Spotify Control"
                        crossOrigin="anonymous"
                        referrerPolicy="no-referrer"
                        onError={(e) => { (e.currentTarget as HTMLImageElement).src = CLOUDINARY_ASSETS.spotifyElements; }}
                        className="w-full h-auto object-contain drop-shadow-2xl"
                      />
                    )}
                    {feature.subtitle === 'Time Tracking' && (
                      <img
                        src={CLOUDINARY_ASSETS.timeTrackerElements}
                        alt="Time Tracking"
                        crossOrigin="anonymous"
                        referrerPolicy="no-referrer"
                        onError={(e) => { (e.currentTarget as HTMLImageElement).src = CLOUDINARY_ASSETS.timeTrackerElements; }}
                        className="w-full h-auto object-contain drop-shadow-2xl"
                      />
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
