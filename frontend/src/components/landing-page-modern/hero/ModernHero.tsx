import { useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../../context/AuthContext';
import { Users, Brain, Loader2, Clock } from 'lucide-react';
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

        <div className="absolute inset-0 z-0">
          <img
            src={CLOUDINARY_ASSETS.heroLight}
            alt="DeepStudy Hero Illustration"
            aria-hidden="true"
            crossOrigin="anonymous"
            referrerPolicy="no-referrer"
            onError={(e) => {
              (e.currentTarget as HTMLImageElement).src = CLOUDINARY_ASSETS.heroLight;
            }}
            className="w-full h-full object-cover"
            style={{ objectPosition: 'center center' }}
          />

          {/* Top fade — blends into navbar */}
          <div
            className="absolute top-0 left-0 right-0 z-10"
            style={{
              height: '180px',
              background: 'linear-gradient(to bottom, #f8f9fc 0%, rgba(248,249,252,0.6) 40%, transparent 100%)',
            }}
          />
          <div
            className="absolute bottom-0 left-0 right-0"
            style={{
              height: '380px',
              background: 'linear-gradient(to top, #f8f9fc 0%, #f8f9fc 12%, rgba(248,249,252,0.92) 30%, rgba(248,249,252,0.7) 50%, rgba(248,249,252,0.3) 70%, transparent 100%)',
            }}
          />
        </div>

        <div
          className="relative z-10 w-full min-h-[100vh] flex flex-col"
        >
          {/* Content row — fills the viewport */}
          <div
            className="flex-1 flex items-stretch w-full px-6 lg:px-16 xl:px-24"
            style={{ paddingTop: '100px' }} /* clears fixed header */
          >
            {/* LEFT column — headline, sub, CTAs */}
            <div
              className="flex flex-col justify-center w-full lg:w-[46%] pb-12 lg:pb-20"
            >
              {/* Top Pill Badge */}
              <motion.div
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                className="mb-4"
              >
              </motion.div>

              {/* Headline */}
              <motion.div
                initial={{ opacity: 0, y: 32 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1], delay: 0.05 }}
              >
                <h2
                  className="font-serif font-black tracking-tight text-5xl sm:text-6xl lg:text-7xl xl:text-[5.5rem]"
                  style={{ color: '#0f172a', lineHeight: 0.98 }}
                >
                  Transform<br />
                  Your<br />
                  <span className="bg-gradient-to-r from-indigo-600 via-indigo-700 to-violet-600 bg-clip-text text-transparent">
                    Productivity
                  </span>
                </h2>
              </motion.div>

              {/* Sub-text */}
              <motion.p
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1], delay: 0.18 }}
                className="mt-6 text-sm sm:text-base md:text-lg leading-relaxed text-slate-600 max-w-[360px] sm:max-w-[420px]"
              >
                We engineer immersive focus experiences through real-time study rooms, spatial audio, and adaptive AI learning.
              </motion.p>

              {/* CTA Buttons */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1], delay: 0.28 }}
                className="mt-8 mb-8 flex flex-col sm:flex-row w-full sm:w-auto gap-3.5"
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
