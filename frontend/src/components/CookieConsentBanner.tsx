import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Cookie, X } from 'lucide-react';
import api from '@/services/api';

export function CookieConsentBanner() {
  const [isVisible, setIsVisible] = useState(() => {
    return !localStorage.getItem('cookie-consent');
  });

  const logConsentToDatabase = async (preferences: any) => {
    try {
      await api.post('/gdpr/log-consent', { preferences });
    } catch {
      // Backend may be offline or unauthenticated during consent log
    }
  };

  const handleAcceptAll = () => {
    const preferences = {
      essential: true,
      analytics: true,
      marketing: true,
      timestamp: new Date().toISOString(),
    };
    localStorage.setItem('cookie-consent', JSON.stringify(preferences));
    logConsentToDatabase(preferences);
    setIsVisible(false);
  };

  const handleRejectAll = () => {
    const preferences = {
      essential: true,
      analytics: false,
      marketing: false,
      timestamp: new Date().toISOString(),
    };
    localStorage.setItem('cookie-consent', JSON.stringify(preferences));
    logConsentToDatabase(preferences);
    setIsVisible(false);
  };

  if (!isVisible) return null;

  return (
    <AnimatePresence>
      <motion.aside
        aria-label="Cookie Preferences"
        initial={{ opacity: 0, y: 20, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 20, scale: 0.98 }}
        transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
        className="fixed bottom-4 left-4 right-4 sm:left-auto sm:right-6 sm:bottom-6 sm:max-w-md md:max-w-lg z-[100] select-none pointer-events-auto"
      >
        <div className="relative rounded-2xl bg-[#1e1e1f] border border-[#343435] p-4.5 sm:p-5 shadow-[0_16px_48px_rgba(0,0,0,0.85)] text-white">
          <div className="flex items-start justify-between gap-3 mb-2.5">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-8 h-8 rounded-xl bg-indigo-500/15 border border-indigo-500/30 flex items-center justify-center shrink-0 text-indigo-400 shadow-xs">
                <Cookie className="w-4.5 h-4.5" />
              </div>
              <h3 className="font-bold text-white text-base sm:text-lg tracking-tight truncate">
                Cookie Preferences
              </h3>
            </div>
            <button
              type="button"
              onClick={() => setIsVisible(false)}
              className="w-7 h-7 rounded-lg text-neutral-400 hover:text-white hover:bg-white/10 flex items-center justify-center transition-colors cursor-pointer shrink-0"
              aria-label="Close"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <p className="text-xs sm:text-sm text-neutral-300 leading-relaxed mb-4">
            We use cookies to enhance your experience and improve our services.{' '}
            <a
              href="/privacy-policy"
              className="text-indigo-400 hover:text-indigo-300 underline underline-offset-2 font-medium transition-colors inline-block"
            >
              Learn more
            </a>
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={handleRejectAll}
              className="w-full sm:w-auto px-3.5 py-2 rounded-xl text-xs sm:text-sm font-medium text-neutral-200 hover:text-white bg-[#282829] hover:bg-[#343435] border border-[#3f3f46] transition-colors shadow-xs active:scale-95 cursor-pointer text-center"
            >
              Reject Non-Essential
            </button>
            <button
              type="button"
              onClick={handleAcceptAll}
              className="w-full sm:w-auto px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-500 shadow-md shadow-indigo-600/30 transition-all active:scale-95 cursor-pointer text-center"
            >
              Accept All
            </button>
          </div>
        </div>
      </motion.aside>
    </AnimatePresence>
  );
}
