/**
 * EarlyBirdClaimBanner
 * Sticky top banner displayed on the dashboard (and in the FocusCanvas) for:
 *   - Free-tier users → Show "Claim 1 Year Plus Free" CTA
 *   - Unverified email users → Show "Verify your email" CTA
 *
 * Automatically hides once user has an active paid subscription.
 * Dismissible per-session (not persisted).
 */

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Gift, ShieldCheck, X, Sparkles, ArrowRight, Mail } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAuth } from '@/context/AuthContext';
import { EmailVerificationModal } from '@/components/auth/EmailVerificationModal';
import api from '@/services/api';
import { toast } from 'sonner';

const PROMO_END = new Date('2026-12-25T23:59:59Z');
const isPromoActive = () => new Date() <= PROMO_END;

interface EarlyBirdClaimBannerProps {
  /** Compact variant for FocusCanvas / sidebar contexts */
  compact?: boolean;
}

export function EarlyBirdClaimBanner({ compact = false }: EarlyBirdClaimBannerProps) {
  const { user, refreshUser } = useAuth();
  const [dismissed, setDismissed] = useState(false);
  const [showVerifyModal, setShowVerifyModal] = useState(false);
  const [isClaiming, setIsClaiming] = useState(false);

  const plan = user?.subscription?.plan ?? 'free';
  const status = user?.subscription?.status ?? 'active';
  const isEmailVerified = user?.emailVerified ?? false;
  const isGuest = user?.isGuest ?? false;

  // Don't show for:
  //   - Guest users
  //   - Already on paid plan that is active
  //   - Dismissed in this session
  //   - Promo expired
  const isActivePaidPlan = plan !== 'free' && status === 'active';
  if (isGuest || isActivePaidPlan || dismissed || !isPromoActive()) return null;

  const handleClaim = async () => {
    if (!isEmailVerified) {
      setShowVerifyModal(true);
      return;
    }
    setIsClaiming(true);
    try {
      await api.post('/subscription/upgrade', { plan: 'plus' });
      await refreshUser();
      toast.success('🎉 1 Year of Plus activated! Welcome to the family!');
      setDismissed(true);
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Failed to claim. Please try again.');
    } finally {
      setIsClaiming(false);
    }
  };

  const handleVerified = async () => {
    // After email verification, auto-claim the offer
    setIsClaiming(true);
    try {
      await api.post('/subscription/upgrade', { plan: 'plus' });
      await refreshUser();
      toast.success('🎉 Email verified & 1 Year of Plus activated!');
      setDismissed(true);
    } catch {
      toast.info('Email verified! You can now claim your free Plus year.');
    } finally {
      setIsClaiming(false);
    }
  };

  return (
    <>
      <AnimatePresence>
        <motion.div
          initial={{ opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -12, height: 0 }}
          transition={{ type: 'spring', stiffness: 300, damping: 24 }}
          className={cn(
            'relative overflow-hidden',
            compact
              ? 'rounded-xl mx-3 mb-2'
              : 'w-full'
          )}
        >
          {/* Background */}
          <div
            className={cn(
              'relative flex items-center gap-3 px-4 py-3',
              compact ? 'rounded-xl' : '',
              'bg-gradient-to-r from-[#1a1030] via-[#1e1245] to-[#1a1030]',
              'border border-violet-500/20'
            )}
          >
            {/* Shimmer overlay */}
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/[0.02] to-transparent pointer-events-none" />

            {/* Left icon */}
            <div className="shrink-0 w-8 h-8 rounded-lg bg-violet-500/20 border border-violet-500/30 flex items-center justify-center">
              {!isEmailVerified ? (
                <Mail className="w-4 h-4 text-violet-400" />
              ) : (
                <Gift className="w-4 h-4 text-amber-400" />
              )}
            </div>

            {/* Text content */}
            <div className="flex-1 min-w-0">
              {!isEmailVerified ? (
                <>
                  <p className="text-[13px] font-semibold text-white/90 leading-tight truncate">
                    Verify your email to claim 1 Year of Plus Free
                  </p>
                  <p className="text-[11px] text-white/40 mt-0.5">
                    Early Bird Offer · Valid till Dec 25, 2026
                  </p>
                </>
              ) : (
                <>
                  <p className="text-[13px] font-semibold text-white/90 leading-tight truncate">
                    <span className="text-amber-400">🎁 Early Bird:</span> Claim 1 Year of Plus{' '}
                    <span className="text-emerald-400 font-bold">completely free!</span>
                  </p>
                  <p className="text-[11px] text-white/40 mt-0.5">
                    Valid till Dec 25, 2026 · No credit card needed
                  </p>
                </>
              )}
            </div>

            {/* CTA Button */}
            <button
              onClick={handleClaim}
              disabled={isClaiming}
              className={cn(
                'shrink-0 flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all duration-200',
                !isEmailVerified
                  ? 'bg-violet-600 hover:bg-violet-500 text-white shadow-lg shadow-violet-500/20'
                  : 'bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-black shadow-lg shadow-amber-500/20',
                'disabled:opacity-60 disabled:cursor-not-allowed'
              )}
            >
              {isClaiming ? (
                <span className="flex items-center gap-1">
                  <span className="animate-spin">↻</span>
                  Claiming…
                </span>
              ) : !isEmailVerified ? (
                <>
                  <ShieldCheck className="w-3 h-3" />
                  Verify Email
                </>
              ) : (
                <>
                  <Sparkles className="w-3 h-3" />
                  Claim Free
                  <ArrowRight className="w-3 h-3" />
                </>
              )}
            </button>

            {/* Dismiss */}
            <button
              onClick={() => setDismissed(true)}
              className="shrink-0 p-1 rounded-md text-white/30 hover:text-white/60 hover:bg-white/5 transition-colors"
              aria-label="Dismiss"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </motion.div>
      </AnimatePresence>

      <EmailVerificationModal
        isOpen={showVerifyModal}
        onClose={() => setShowVerifyModal(false)}
        onVerified={handleVerified}
      />
    </>
  );
}
