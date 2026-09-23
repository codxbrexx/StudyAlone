import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Download, X, Smartphone, Share2, PlusSquare } from 'lucide-react';
import { toast } from 'sonner';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

export const InstallAppPrompt: React.FC = () => {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isVisible, setIsVisible] = useState(false);
  const [isIOS, setIsIOS] = useState(false);
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  useEffect(() => {
    // 1. Check if running in standalone mode (already installed as PWA)
    const isStandalone =
      window.matchMedia('(display-mode: standalone)').matches ||
      (window.navigator as any).standalone === true ||
      document.referrer.includes('android-app://');

    if (isStandalone) {
      return;
    }

    // 2. Clear legacy permanent 24h localStorage block so users always see the prompt
    try {
      localStorage.removeItem('deepstudy_install_prompt_dismissed');
    } catch {}

    // 3. Only suppress if dismissed during this current browser session
    try {
      if (sessionStorage.getItem('deepstudy_install_prompt_dismissed_session') === 'true') {
        return;
      }
    } catch {}

    // 4. Detect iOS device
    const userAgent = window.navigator.userAgent.toLowerCase();
    const isIOSDevice =
      /iphone|ipad|ipod/.test(userAgent) ||
      (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    setIsIOS(isIOSDevice);

    // Track visit count (DB-3: Defer prompt on first paint)
    let isFirstVisit = false;
    try {
      const currentVisits = parseInt(localStorage.getItem('deepstudy_visit_count') || '0', 10);
      if (currentVisits === 0) {
        isFirstVisit = true;
      }
      localStorage.setItem('deepstudy_visit_count', String(currentVisits + 1));
    } catch {}

    // Check if user has completed a session or visited more than once (DB-3 deferral)
    const isReturningOrActiveUser = () => {
      try {
        if (!isFirstVisit) return true;
        const guestSessions = JSON.parse(localStorage.getItem('guest-sessions') || '[]');
        if (Array.isArray(guestSessions) && guestSessions.length > 0) return true;
        if (localStorage.getItem('deepstudy_has_completed_session') === 'true') return true;
      } catch {}
      return false;
    };

    // Only display on tablet or mobile screens (< 1024px), never on large devices
    const isMobileOrTablet = () => window.innerWidth < 1024;

    // 5. Handle native PWA install prompt event (Android / Mobile Chromium)
    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
      if (isMobileOrTablet() && isReturningOrActiveUser()) {
        setIsVisible(true);
      }
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);

    // On iOS Safari (which doesn't support beforeinstallprompt), show manual instructions after return visit
    const autoShowTimer = setTimeout(() => {
      if (isIOSDevice && isMobileOrTablet() && isReturningOrActiveUser()) {
        setIsVisible(true);
      }
    }, 3000);

    const handleResize = () => {
      if (!isMobileOrTablet()) {
        setIsVisible(false);
      }
    };
    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('resize', handleResize);
      clearTimeout(autoShowTimer);
    };
  }, []);

  const handleInstallClick = async () => {
    if (deferredPrompt) {
      try {
        await deferredPrompt.prompt();
        const { outcome } = await deferredPrompt.userChoice;
        if (outcome === 'accepted') {
          toast.success('Thank you for installing StudyAlone!');
          setIsVisible(false);
        }
        setDeferredPrompt(null);
      } catch (err) {
        console.error('Install prompt failed:', err);
      }
    } else if (isIOS) {
      setShowIOSGuide((prev) => !prev);
    } else {
      setShowIOSGuide((prev) => !prev);
    }
  };

  const handleDismiss = () => {
    setIsVisible(false);
    setShowIOSGuide(false);
    try {
      sessionStorage.setItem('deepstudy_install_prompt_dismissed_session', 'true');
    } catch {}
  };

  if (!isVisible) return null;

  return (
    <AnimatePresence>
      <motion.aside
        aria-label="Install StudyAlone Application"
        initial={{ opacity: 0, y: -20, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: -20, scale: 0.98 }}
        transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
        className="fixed top-3 sm:top-4 left-3 right-3 sm:left-auto sm:right-6 sm:max-w-sm z-50 select-none pointer-events-auto lg:hidden"
      >
        <div className="relative rounded-2xl bg-[#1e1e1f] border border-[#343435] p-2 sm:p-2.5 shadow-[0_12px_36px_rgba(0,0,0,0.6)] text-white">
          <div className="flex items-center gap-2.5 sm:gap-3">
            {/* App Icon */}
            <div className="w-8.5 h-8.5 sm:w-9 sm:h-9 rounded-xl bg-[#282829] border border-[#343435] p-1 flex items-center justify-center shrink-0 shadow-sm overflow-hidden">
              <img
                src="/icon-192.png"
                alt="StudyAlone"
                className="w-full h-full object-contain rounded-lg"
                onError={(e) => {
                  e.currentTarget.style.display = 'none';
                }}
              />
              <Smartphone className="w-4 h-4 text-white/80 hidden only:block" />
            </div>

            {/* Content Text */}
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-1.5">
                <h4 className="text-[11.5px] sm:text-xs font-bold text-white tracking-tight truncate">
                  Install StudyAlone
                </h4>
                <span className="text-[8.5px] font-bold uppercase tracking-wider text-indigo-300 bg-indigo-500/20 px-1 py-0.2 rounded border border-indigo-500/30 shrink-0">
                  App
                </span>
              </div>
              <p className="text-[10px] sm:text-[10.5px] text-neutral-400 truncate mt-0.5 hidden min-[360px]:block">
                Fast, distraction-free focus app
              </p>
            </div>

            {/* Quick Actions */}
            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={handleInstallClick}
                className="h-6.5 px-2.5 rounded-lg bg-white hover:bg-neutral-100 text-black font-bold text-[10.5px] flex items-center gap-1 shadow-xs transition-all active:scale-95 cursor-pointer"
              >
                <Download className="w-2.5 h-2.5 stroke-[2.5]" />
                <span>{isIOS && showIOSGuide ? 'Got It' : 'Install'}</span>
              </button>

              <button
                type="button"
                onClick={handleDismiss}
                aria-label="Dismiss installation prompt"
                className="w-6 h-6 rounded-md text-neutral-400 hover:text-white hover:bg-white/10 flex items-center justify-center transition-colors cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* iOS Safari step-by-step guidance popout */}
          {showIOSGuide && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="mt-2 pt-2 border-t border-white/10 text-[10.5px] text-white/80 space-y-1"
            >
              <div className="flex items-center gap-1.5 text-white/70">
                <span className="w-3.5 h-3.5 rounded-full bg-white/10 flex items-center justify-center font-bold text-[8.5px] text-white shrink-0">
                  1
                </span>
                <span>
                  Tap <strong className="text-white">Share</strong>{' '}
                  <Share2 className="w-3 h-3 inline mx-0.5 text-blue-400" /> in Safari
                </span>
              </div>
              <div className="flex items-center gap-1.5 text-white/70">
                <span className="w-3.5 h-3.5 rounded-full bg-white/10 flex items-center justify-center font-bold text-[8.5px] text-white shrink-0">
                  2
                </span>
                <span>
                  Select <strong className="text-white">Add to Home Screen</strong>{' '}
                  <PlusSquare className="w-3 h-3 inline mx-0.5 text-emerald-400" />
                </span>
              </div>
            </motion.div>
          )}
        </div>
      </motion.aside>
    </AnimatePresence>
  );
};
