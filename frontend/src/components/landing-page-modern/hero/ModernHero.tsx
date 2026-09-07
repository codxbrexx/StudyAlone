import { useState } from 'react';
import { motion } from 'framer-motion';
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
    description: 'Adaptive focus patterns & automatic PDF quiz generator',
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

          {/* Desktop Illustration - visible only on large screens */}
          <img
            src={CLOUDINARY_ASSETS.heroLight}
            alt="StudyAlone Hero Illustration"
            aria-hidden="true"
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

        <div
          className="relative z-10 w-full min-h-[100vh] flex flex-col"
        >
          {/* Content row — fills the viewport */}
          <div
            className="flex-1 flex items-stretch w-full px-4 sm:px-8 lg:px-16 xl:px-24 pt-20 sm:pt-24 lg:pt-[100px]"
          >
            {/* LEFT column — headline, sub, CTAs */}
            <div
              className="flex flex-col justify-center w-full lg:w-[46%] pb-8 sm:pb-12 lg:pb-20"
            >
              {/* Headline — Solid Indigo */}
              <motion.div
                initial={{ opacity: 0, y: 32 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1], delay: 0.05 }}
              >
                <h2
                  className="font-serif font-black tracking-tight text-3xl xs:text-4xl sm:text-6xl lg:text-7xl xl:text-[5.5rem]"
                  style={{ color: '#0f172a', lineHeight: 0.98 }}
                >
                  Transform<br />
                  Your<br />
                  <span style={{ color: '#4338CA' }}>
                    Productivity
                  </span>
                </h2>
              </motion.div>

              {/* Sub-text */}
              <motion.p
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1], delay: 0.18 }}
                className="mt-4 sm:mt-6 text-sm sm:text-base md:text-lg leading-relaxed text-slate-600 max-w-[360px] sm:max-w-[420px]"
              >
                We engineer immersive focus experiences through real-time study rooms, spatial audio, and adaptive AI learning.
              </motion.p>

              {/* CTA Buttons */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1], delay: 0.28 }}
                className="mt-6 sm:mt-8 mb-6 flex flex-col sm:flex-row w-full sm:w-auto gap-3.5"
              >
                <InteractiveHoverButton
                  onClick={() => navigate('/register')}
                  text="Get Started Free"
                  className="bg-indigo-600 border-indigo-600 text-white font-bold text-xs sm:text-sm uppercase tracking-wider py-3.5 px-8 shadow-lg shadow-indigo-600/25"
                />
                <button
                  onClick={handleGuestLogin}
                  disabled={isLoading}
                  className="inline-flex items-center justify-center px-7 py-3.5 bg-white/90 hover:bg-slate-50 text-slate-800 font-bold text-xs sm:text-sm uppercase tracking-wider border border-slate-300/80 rounded-full transition-all shadow-sm hover:scale-105 active:scale-95 text-center disabled:opacity-50"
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
              </motion.div>

              {/* Early Bird Offer Hero Card / Banner */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1], delay: 0.35 }}
                onClick={() => navigate('/register')}
                className="mb-6 p-3 sm:p-4.5 rounded-2xl bg-gradient-to-r from-amber-500/15 via-white/95 to-amber-500/10 border-2 border-amber-400/80 shadow-md hover:shadow-lg transition-all duration-300 cursor-pointer group backdrop-blur-md max-w-xl"
              >
                <div className="flex items-center gap-3.5">
                  <div className="w-10 h-10 rounded-xl bg-amber-400/30 border border-amber-500/50 flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform">
                    <span className="text-xl">🎁</span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full bg-amber-400 text-amber-950 font-sans">
                        Early Bird Offer
                      </span>
                      <span className="text-[11px] font-bold text-emerald-800 flex items-center gap-1 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                        Valid till 25 Dec 2026 only
                      </span>
                    </div>
                    <p className="text-xs sm:text-sm font-extrabold text-slate-900 mt-1">
                      Register yourself today &amp; get <span className="text-amber-800 underline decoration-amber-500 decoration-2 underline-offset-2">1 Year of Plus completely free!</span>
                    </p>
                  </div>
                </div>
              </motion.div>

              {/* Mobile & Tablet Feature Strip (<1024px) */}
              <div className="flex lg:hidden items-center gap-3 overflow-x-auto pb-4 pt-2 no-scrollbar [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
                {sideCards.map((card) => {
                  const Icon = card.icon;
                  return (
                    <div
                      key={card.title}
                      className="shrink-0 w-60 sm:w-64 p-3 sm:p-3.5 rounded-2xl bg-white/95 backdrop-blur-md border border-slate-200/90 shadow-sm flex items-start gap-3"
                    >
                      <div className={`shrink-0 p-2 rounded-xl border ${card.bgColor}`}>
                        <Icon className="w-4 h-4" />
                      </div>
                      <div>
                        <p className="text-xs font-bold text-slate-900 mb-0.5">{card.title}</p>
                        <p className="text-[11px] text-slate-500 leading-snug line-clamp-2">{card.description}</p>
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
              {sideCards.map((card, i) => {
                const Icon = card.icon;
                return (
                  <motion.div
                    key={card.title}
                    initial={{ opacity: 0, x: 50 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1], delay: 0.3 + i * 0.12 }}
                    whileHover={{ y: -4, transition: { duration: 0.18 } }}
                    className="flex items-start gap-3.5 p-4 rounded-2xl bg-white/90 backdrop-blur-md border border-slate-200/90 shadow-[0_4px_20px_rgba(15,23,42,0.04)] hover:border-indigo-300 transition-all duration-300"
                  >
                    <div className={`shrink-0 p-2.5 rounded-xl border ${card.bgColor}`}>
                      <Icon className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-slate-900 mb-0.5">
                        {card.title}
                      </p>
                      <p className="text-[11px] text-slate-500 leading-normal">
                        {card.description}
                      </p>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </div>
      </section>
    </>
  );
};
