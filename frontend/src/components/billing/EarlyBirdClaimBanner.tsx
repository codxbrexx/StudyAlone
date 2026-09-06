/**
 * EarlyBirdClaimBanner
 * Clean, minimal, translucent gray horizontal top banner:
 * "Offer ends Dec 25: 1 Year Plus Plan for ~~$79~~ Free · [Claim]"
 *
 * Click behavior:
 * - If email is unverified -> opens the OTP Verification Card.
 * - When verified -> automatically activates 1 Year Plus Free.
 * - If email is already verified -> immediately activates 1 Year Plus Free.
 */

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Sparkles, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAuth } from '@/context/AuthContext';
import { EmailVerificationModal } from '@/components/auth/EmailVerificationModal';
import api from '@/services/api';
import { toast } from 'sonner';

const PROMO_END = new Date('2026-12-25T23:59:59Z');
const isPromoActive = () => new Date() <= PROMO_END;

interface EarlyBirdClaimBannerProps {
  className?: string;
  forceShow?: boolean;
}

export function EarlyBirdClaimBanner({ className, forceShow = false }: EarlyBirdClaimBannerProps) {
  const { user, refreshUser } = useAuth();
  const [dismissed, setDismissed] = useState<boolean>(() => {
    try {
      return sessionStorage.getItem('studyalone_dismiss_promo_banner') === 'true';
    } catch {
      return false;
    }
  });
  const [showVerifyModal, setShowVerifyModal] = useState(false);
  const [isClaiming, setIsClaiming] = useState(false);

  const plan = user?.subscription?.plan ?? 'free';
  const status = user?.subscription?.status ?? 'active';
  const isEmailVerified = Boolean(user?.emailVerified);
  const isGuest = Boolean(user?.isGuest);

  const isActivePaidPlan = plan !== 'free' && status === 'active';

  // Do not show if:
  // - Dismissed in this tab/session (unless forceShow is true)
  // - Already claimed / active paid plan (unless forceShow is true)
  // - User is guest (guests must register first)
  // - Promo is over
  if ((!forceShow && (dismissed || isActivePaidPlan || isGuest)) || !isPromoActive()) {
    return null;
  }

  const handleDismiss = () => {
    setDismissed(true);
    try {
      sessionStorage.setItem('studyalone_dismiss_promo_banner', 'true');
    } catch {}
  };

  const handleClaimClick = async () => {
    // If not verified, open the OTP verification card
    if (!isEmailVerified) {
      setShowVerifyModal(true);
      return;
    }

    setIsClaiming(true);
    try {
      const res = await api.post('/subscription/upgrade', { plan: 'plus' });
      await refreshUser();
      toast.success(res.data?.message || '🎉 1 Year of Plus activated! Enjoy StudyAlone Plus.');
      handleDismiss();
    } catch (err: any) {
      const msg = err?.response?.data?.message || 'Failed to claim. Please try again.';
      if (msg.toLowerCase().includes('verify your email')) {
        setShowVerifyModal(true);
      } else {
        toast.error(msg);
      }
    } finally {
      setIsClaiming(false);
    }
  };

  const handleVerifiedAndClaim = async () => {
    setIsClaiming(true);
    try {
      await api.post('/subscription/upgrade', { plan: 'plus' });
      await refreshUser();
      toast.success('🎉 Email verified & 1 Year of Plus activated!');
      handleDismiss();
    } catch {
      toast.info('Email verified! Click Claim to activate your free year of Plus.');
    } finally {
      setIsClaiming(false);
    }
  };

  return (
    <>
      <AnimatePresence>
        {!dismissed && (
          <motion.aside
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
            aria-label="Promotional Offer"
            className={cn(
              'relative z-40 w-full overflow-hidden shrink-0 select-none font-sans',
              // Clean, translucent gray matching minimal modern design
              'bg-[#121316]/70 backdrop-blur-md border-b border-white/[0.08] text-neutral-300',
              className
            )}
          >
            <div className="max-w-7xl mx-auto px-4 sm:px-6 py-1.5 flex items-center justify-between sm:justify-end gap-3 text-xs">
              {/* Minimal Text with Strikethrough Price */}
              <div className="flex items-center gap-2 text-neutral-300">
                <Sparkles className="w-3.5 h-3.5 text-amber-400/80 shrink-0" />
                <span className="text-neutral-400 text-[11px] sm:text-xs">
                  Offer ends Dec 25:
                </span>
                <span className="font-medium text-white text-[11px] sm:text-xs">
                  1-Year Plus Plan for{' '}
                  <span className="line-through text-neutral-500 font-normal mr-1">$79</span>
                  <span className="text-white font-semibold">Free</span>
                </span>
              </div>

              {/* Minimal Claim Button & Close Icon */}
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={handleClaimClick}
                  disabled={isClaiming}
                  className={cn(
                    'inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-semibold transition-all duration-150 active:scale-95 cursor-pointer shadow-sm',
                    'bg-white/10 hover:bg-white/20 text-white border border-white/20 hover:border-white/40',
                    'disabled:opacity-50 disabled:cursor-not-allowed'
                  )}
                >
                  {isClaiming ? (
                    <>
                      <Loader2 className="w-3 h-3 animate-spin" />
                      <span>Claiming…</span>
                    </>
                  ) : (
                    <span>Claim</span>
                  )}
                </button>

                <button
                  type="button"
                  onClick={handleDismiss}
                  className="p-1 rounded-full text-neutral-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
                  title="Dismiss"
                  aria-label="Dismiss offer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </motion.aside>
        )}
      </AnimatePresence>

      {/* OTP Verification Modal */}
      <EmailVerificationModal
        isOpen={showVerifyModal}
        onClose={() => setShowVerifyModal(false)}
        onVerified={handleVerifiedAndClaim}
      />
    </>
  );
}
