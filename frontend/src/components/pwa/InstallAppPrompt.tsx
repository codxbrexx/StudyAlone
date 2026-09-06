import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Download, X, Smartphone, Share2, PlusSquare, Sparkles } from 'lucide-react';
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

    // 2. Check if dismissed recently (within 24 hours)
    const dismissedAt = localStorage.getItem('deepstudy_install_prompt_dismissed');
    if (dismissedAt) {
      const elapsedHours = (Date.now() - parseInt(dismissedAt, 10)) / (1000 * 60 * 60);
      if (elapsedHours < 24) {
        return;
      }
    }

    // 3. Detect iOS device
    const userAgent = window.navigator.userAgent.toLowerCase();
    const isIOSDevice =
      /iphone|ipad|ipod/.test(userAgent) ||
      (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    setIsIOS(isIOSDevice);

    // 4. Detect mobile screen or device
    const isMobileDevice =
      isIOSDevice ||
      /android|webos|blackberry|iemobile|opera mini/i.test(userAgent) ||
      window.innerWidth < 768;

    if (!isMobileDevice) {
      return;
    }

    // 5. Handle native PWA install prompt event (Android / Chromium)
    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
      setIsVisible(true);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);

    // For iOS Safari (which does not trigger beforeinstallprompt), show after 3 seconds on mobile
    let iosTimer: any;
    if (isIOSDevice) {
      iosTimer = setTimeout(() => {
        setIsVisible(true);
      }, 3000);
    }

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      if (iosTimer) clearTimeout(iosTimer);
    };
  }, []);

  const handleInstallClick = async () => {
    if (deferredPrompt) {
      try {
        await deferredPrompt.prompt();
        const choice = await deferredPrompt.userChoice;
        if (choice.outcome === 'accepted') {
          toast.success('Thank you for installing StudyAlone!');
          setIsVisible(false);
          setDeferredPrompt(null);
        } else {
          handleDismiss();
        }
      } catch (err) {
        console.error('Error invoking PWA install prompt:', err);
      }
    } else if (isIOS) {
      // Toggle iOS step-by-step instructions
      setShowIOSGuide(true);
    } else {
      toast.info("To install, tap your browser's menu (⋮) and select 'Install app' or 'Add to Home screen'.");
    }
  };

  const handleDismiss = () => {
    setIsVisible(false);
    setShowIOSGuide(false);
    try {
      localStorage.setItem('deepstudy_install_prompt_dismissed', Date.now().toString());
    } catch {}
  };

  if (!isVisible) return null;

  return (
    <AnimatePresence>
      <motion.aside
        aria-label="Install StudyAlone Application"
        initial={{ opacity: 0, y: 30, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 20, scale: 0.95 }}
        transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
        className="fixed bottom-20 md:bottom-6 left-3 right-3 sm:left-auto sm:right-6 sm:max-w-md z-50 select-none pointer-events-auto"
      >
        <div className="relative rounded-2xl bg-[#0e1118]/95 border border-white/20 p-4 sm:p-5 shadow-[0_16px_48px_rgba(0,0,0,0.7)] backdrop-blur-2xl text-white">
          {/* Subtle top amber highlight pill */}
          <div className="flex items-center justify-between mb-3">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-indigo-500/20 border border-indigo-500/30 text-[10px] font-bold tracking-wider text-indigo-300 uppercase">
              <Sparkles className="w-3 h-3 text-indigo-400" />
              <span>Mobile App Available</span>
            </div>
            <button
              onClick={handleDismiss}
              aria-label="Dismiss installation prompt"
              className="w-7 h-7 rounded-full bg-white/5 hover:bg-white/10 flex items-center justify-center text-white/50 hover:text-white transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Body with App Icon & Copy */}
          <div className="flex items-start gap-3.5 mb-4">
            <div className="w-12 h-12 rounded-2xl bg-[#181a20] border border-white/10 flex items-center justify-center p-1.5 shrink-0 shadow-lg overflow-hidden">
              <img
                src="/deep_study_logo.png"
                alt="StudyAlone App"
                className="w-full h-full object-contain rounded-xl"
                onError={(e) => {
                  e.currentTarget.style.display = 'none';
                }}
              />
              <Smartphone className="w-6 h-6 text-white/80 hidden only:block" />
            </div>

            <div className="flex-1 min-w-0">
              <h3 className="text-sm font-bold text-white tracking-tight leading-snug">
                Install StudyAlone as an App
              </h3>
              <p className="text-xs text-white/70 leading-relaxed mt-0.5">
                Add to your home screen for full-screen focus, faster loading, and zero browser distractions.
              </p>
            </div>
          </div>

          {/* iOS Safari step-by-step guidance popout */}
          {showIOSGuide && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="p-3 mb-3.5 rounded-xl bg-white/5 border border-white/10 text-xs text-white/80 space-y-2"
            >
              <p className="font-semibold text-white flex items-center gap-1.5">
                <span>To install on iPhone / iPad:</span>
              </p>
              <div className="flex items-center gap-2 text-white/70">
                <span className="w-5 h-5 rounded-full bg-white/10 flex items-center justify-center font-bold text-[10px] text-white">1</span>
                <span>Tap the <strong className="text-white">Share</strong> button <Share2 className="w-3.5 h-3.5 inline mx-0.5 text-blue-400" /> in Safari</span>
              </div>
              <div className="flex items-center gap-2 text-white/70">
                <span className="w-5 h-5 rounded-full bg-white/10 flex items-center justify-center font-bold text-[10px] text-white">2</span>
                <span>Select <strong className="text-white">Add to Home Screen</strong> <PlusSquare className="w-3.5 h-3.5 inline mx-0.5 text-emerald-400" /></span>
              </div>
            </motion.div>
          )}

          {/* Action Buttons */}
          <div className="flex items-center gap-2.5">
            <button
              onClick={handleInstallClick}
              className="flex-1 py-2.5 px-4 rounded-xl bg-white hover:bg-white/90 text-black font-bold text-xs flex items-center justify-center gap-2 shadow-lg transition-all active:scale-[0.98] cursor-pointer"
            >
              <Download className="w-3.5 h-3.5 stroke-[2.5]" />
              <span>{isIOS && showIOSGuide ? 'Got It' : 'Install App'}</span>
            </button>

            <button
              onClick={handleDismiss}
              className="py-2.5 px-3.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-white/70 hover:text-white font-semibold text-xs transition-colors cursor-pointer"
            >
              Not Now
            </button>
          </div>
        </div>
      </motion.aside>
    </AnimatePresence>
  );
};
