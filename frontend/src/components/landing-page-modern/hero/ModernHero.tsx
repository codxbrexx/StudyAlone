import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../../context/AuthContext';
import { Users, Brain, Loader2, Clock, BarChart3, Target } from 'lucide-react';
import { LoadingPage } from '../../ui/LoadingPage';
import { InteractiveHoverButton } from '../../ui/interactive-hover-button';
import { CLOUDINARY_ASSETS } from '../../../constants/cloudinaryAssets';

const sideCards = [
  {
    icon: Users,
    title: 'Group Focus Rooms',
    description: 'Study synchronously with peers in public or private lofi rooms',
    bgColor: 'bg-indigo-50 border-indigo-100 text-indigo-600',
  },
  {
    icon: Brain,
    title: 'AI Study Copilot',
    description: 'Adaptive focus patterns & cognitive PDF study synthesizer',
    bgColor: 'bg-purple-50 border-purple-100 text-purple-600',
  },
  {
    icon: Clock,
    title: 'Live Study Sessions',
    description: 'Synchronized Pomodoro timers & spatial lofi audio streams',
    bgColor: 'bg-emerald-50 border-emerald-100 text-emerald-600',
  },
  {
    icon: BarChart3,
    title: 'Analytics & Heatmaps',
    description: 'Track daily focus streaks, session metrics & leaderboard ranks',
    bgColor: 'bg-amber-50 border-amber-100 text-amber-600',
  },
  {
    icon: Target,
    title: 'Smart Task Planner',
    description: 'Prioritize assignments, auto-estimate study time & hit deadlines',
    bgColor: 'bg-rose-50 border-rose-100 text-rose-600',
  },
];

export const ModernHero = () => {
  const navigate = useNavigate();
  const { loginAsGuest } = useAuth();
  const [isLoading, setIsLoading] = useState(false);

  const handleGuestLogin = async () => {
    try {
      setIsLoading(true);
      await loginAsGuest();
      navigate('/dashboard');
    } catch {
      // Error is handled by context toast
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      {isLoading && <LoadingPage customMessage="Setting up guest session..." />}
      <section
        className="relative w-full overflow-hidden selection:bg-indigo-500 selection:text-white"
        style={{ minHeight: '100vh', backgroundColor: '#f8f9fc' }}
      >
        {/* Hero Background Illustration with subtle, refined light blur overlay */}
        <div className="absolute inset-0 z-0 overflow-hidden">
          {/* Clean modern gradient on mobile & tablet to avoid visual clutter and text clashes */}
          <div className="absolute inset-0 bg-gradient-to-b from-indigo-50/70 via-[#f8f9fc] to-[#f8f9fc] lg:hidden" />

          {/* Soft decorative glow blobs so mobile/tablet isn't just a flat gradient */}
          <div className="absolute -top-10 -right-16 w-72 h-72 rounded-full bg-indigo-300/25 blur-3xl lg:hidden" />
          <div className="absolute top-[38%] -left-20 w-72 h-72 rounded-full bg-purple-300/20 blur-3xl lg:hidden" />
          <div className="absolute bottom-0 right-0 w-64 h-64 rounded-full bg-rose-200/20 blur-3xl lg:hidden" />

          {/* Desktop Illustration - visible only on large screens */}
          <img
            src={CLOUDINARY_ASSETS.heroLight}
            alt="StudyAlone distraction-free virtual study room workspace with Pomodoro timer"
            fetchPriority="high"
            loading="eager"
            decoding="async"
            width="1440"
            height="900"
            crossOrigin="anonymous"
            referrerPolicy="no-referrer"
            onError={(e) => {
              (e.currentTarget as HTMLImageElement).src = CLOUDINARY_ASSETS.heroLight;
            }}
            className="hidden lg:block w-full h-full object-cover opacity-95"
            style={{ objectPosition: 'center center' }}
          />
          {/* Top edge blur & white fade (for navbar readability) */}
          <div className="absolute inset-x-0 top-0 h-26 bg-gradient-to-b from-white/80 via-white/30 to-transparent backdrop-blur-[2px] pointer-events-none z-1" />

          {/* Bottom edge blur & fade (for smooth section transition) */}
          <div className="absolute inset-x-0 bottom-0 h-44 bg-gradient-to-t from-[#f8f9fc] via-[#f8f9fc]/70 to-transparent backdrop-blur-[2px] pointer-events-none z-1" />
        </div>

        <div className="relative z-10 w-full min-h-[100vh] flex flex-col">
          {/* Content row — fills the viewport */}
          <div className="flex-1 flex items-stretch w-full px-4 sm:px-8 lg:px-16 xl:px-24 pt-20 sm:pt-24 lg:pt-[100px]">
            {/* LEFT column — headline, sub, CTAs */}
            <div className="flex flex-col justify-center w-full lg:w-[46%] pb-8 sm:pb-12 lg:pb-20">
              {/* Semantic Eyebrow Badge */}
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-indigo-50 border border-indigo-100/80 text-indigo-700 text-xs font-semibold mb-4 w-fit shadow-xs">
                <span>24/7 Virtual Study Rooms & Pomodoro Workspace</span>
              </div>

              {/* Headline — Semantic H1 */}
              <div>
                <h1
                  className="font-serif font-black tracking-tight text-3xl xs:text-4xl sm:text-6xl lg:text-7xl xl:text-[5.5rem]"
                  style={{ color: '#0f172a', lineHeight: 0.98 }}
                >
                  Transform<br />
                  Your<br />
                  <span style={{ color: '#4338CA' }}>
                    Productivity
                  </span>
                </h1>
              </div>

              {/* Sub-text */}
              <p className="mt-4 sm:mt-6 text-sm sm:text-base md:text-lg leading-relaxed text-slate-600 max-w-[360px] sm:max-w-[420px]">
                We engineer immersive focus experiences through real-time study rooms, spatial audio, and adaptive AI learning.
              </p>

              {/* CTA Buttons */}
              <div className="mt-6 sm:mt-8 mb-6 flex flex-col sm:flex-row w-full sm:w-auto gap-3.5">
                <InteractiveHoverButton
                  onClick={() => navigate('/register')}
                  text="Get Started Free"
                  className="bg-indigo-600 border-indigo-600 text-white font-bold text-xs sm:text-sm uppercase tracking-wider py-3.5 px-8 shadow-lg shadow-indigo-600/25"
                />
                <button
                  type="button"
                  onClick={handleGuestLogin}
                  disabled={isLoading}
                  className="inline-flex items-center justify-center px-7 py-3.5 bg-white/90 hover:bg-slate-50 text-slate-800 font-bold text-xs sm:text-sm uppercase tracking-wider border border-slate-300/80 rounded-full transition-colors shadow-xs text-center disabled:opacity-50 cursor-pointer"
                >
                  {isLoading ? (
                    <>
                      <Loader2 size={16} className="animate-spin mr-2" />
                      Starting...
                    </>
                  ) : (
                    'Try Guest Mode'
                  )}
                </button>
              </div>

              {/* Mobile & Tablet Feature Grid (<1024px) — shows every card at a glance instead of a half-hidden scroll strip */}
              <div className="grid lg:hidden grid-cols-2 gap-3 pt-2">
                {sideCards.map((card, index) => {
                  const Icon = card.icon;
                  const isLast = index === sideCards.length - 1;
                  return (
                    <div
                      key={card.title}
                      className={`p-3 sm:p-3.5 rounded-2xl bg-white/95 backdrop-blur-md border border-slate-200/90 shadow-xs hover:border-indigo-200 hover:shadow-sm transition-all flex items-start gap-3 ${
                        isLast && sideCards.length % 2 === 1 ? 'col-span-2' : ''
                      }`}
                    >
                      <div className={`shrink-0 p-2 rounded-xl border ${card.bgColor}`}>
                        <Icon className="w-4 h-4 stroke-[1.75]" />
                      </div>
                      <div>
                        <p className="text-xs font-bold text-slate-900 mb-0.5">{card.title}</p>
                        <p className="text-[11px] text-slate-500 leading-snug">{card.description}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* CENTER spacer — hero background shows through */}
            <div className="flex-1 hidden lg:block" />

            {/* RIGHT column — floating info cards with modern rounded styling */}
            <div
              className="hidden lg:flex flex-col justify-center gap-3.5"
              style={{ width: '280px', paddingBottom: '80px' }}
            >
              {sideCards.map((card) => {
                const Icon = card.icon;
                return (
                  <div
                    key={card.title}
                    className="flex items-start gap-3.5 p-4 rounded-2xl bg-white/90 backdrop-blur-md border border-slate-200/90 shadow-[0_4px_20px_rgba(15,23,42,0.04)] hover:border-indigo-300 hover:shadow-[0_8px_25px_rgba(99,102,241,0.08)] hover:-translate-y-0.5 transition-all duration-200 group cursor-default"
                  >
                    <div className={`shrink-0 p-2.5 rounded-xl border ${card.bgColor} group-hover:scale-105 transition-transform duration-200`}>
                      <Icon className="w-4 h-4 stroke-[1.75]" />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-slate-900 mb-0.5">
                        {card.title}
                      </p>
                      <p className="text-[11px] text-slate-500 leading-normal">
                        {card.description}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>
    </>
  );
};
