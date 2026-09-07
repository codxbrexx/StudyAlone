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

    // Show prompt at top after a brief 1-second delay for mobile devices
    const autoShowTimer = setTimeout(() => {
      setIsVisible(true);
    }, 1000);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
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
      localStorage.setItem('deepstudy_install_prompt_dismissed', Date.now().toString());
    } catch {}
  };

  if (!isVisible) return null;

  return (
    <AnimatePresence>
      <motion.aside
        aria-label="Install StudyAlone Application"
        initial={{ opacity: 0, y: -25, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: -20, scale: 0.96 }}
        transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
        className="fixed top-3 sm:top-5 left-3 right-3 sm:left-auto sm:right-6 sm:max-w-md z-50 select-none pointer-events-auto"
      >
        <div className="relative rounded-2xl bg-[#0e1118]/95 border border-white/20 p-4 sm:p-5 shadow-[0_16px_48px_rgba(0,0,0,0.7)] backdrop-blur-2xl text-white">
          {/* Top Row with Pill & Close Button */}
          <div className="flex items-center justify-between mb-3">
            <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-300 bg-indigo-500/20 px-2 py-0.5 rounded-full border border-indigo-500/30">
              Install App
            </span>
            <button
              onClick={handleDismiss}
              aria-label="Dismiss installation prompt"
              className="w-6 h-6 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white/60 hover:text-white transition-colors cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Body with App Icon & Copy */}
          <div className="flex items-start gap-3.5 mb-4">
            <div className="w-12 h-12 rounded-2xl bg-[#181a20] border border-white/10 flex items-center justify-center p-1.5 shrink-0 shadow-lg overflow-hidden">
              <img
                src="/icon-192.png"
                alt="StudyAlone App Icon"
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
