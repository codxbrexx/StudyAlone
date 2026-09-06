import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  User,
  MessageSquare,
  Settings,
  Users,
  ExternalLink,
  ChevronRight,
  LogOut,
  Sliders,
  Gift,
  Mail,
  ShieldCheck,
  Sparkles,
  Zap,
  Crown,
  Loader2,
  RefreshCw,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { toast } from 'sonner';
import { EmailVerificationModal } from '@/components/auth/EmailVerificationModal';
import { RazorpayCheckout } from '@/components/billing/RazorpayCheckout';
import api from '@/services/api';

interface ProfileDropdownProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenFocusRooms?: () => void;
  onOpenRoomSettings?: () => void;
  onOpenOwnProfile?: () => void;
  onOpenSettings?: () => void;
}

const PROMO_END = new Date('2026-12-25T23:59:59Z');
const isPromoActive = () => new Date() <= PROMO_END;

export const ProfileDropdown: React.FC<ProfileDropdownProps> = ({
  isOpen,
  onClose,
  onOpenFocusRooms,
  onOpenRoomSettings,
  onOpenOwnProfile,
  onOpenSettings,
}) => {
  const navigate = useNavigate();
  const { user, logout, refreshUser } = useAuth();

  const [showVerifyModal, setShowVerifyModal] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [isClaiming, setIsClaiming] = useState(false);

  if (!isOpen) return null;

  const displayName = user?.name || 'Md Mozammil Ali';
  const plan = user?.subscription?.plan ?? 'free';
  const status = user?.subscription?.status ?? 'active';
  const isEmailVerified = Boolean(user?.emailVerified);
  const isGuest = Boolean(user?.isGuest);
  const isFreePlan = plan === 'free' || status !== 'active';

  const handleLogout = () => {
    logout();
    onClose();
    toast.info('Logged out successfully');
    navigate('/login');
  };

  const handleClaimOffer = async () => {
    if (!isEmailVerified) {
      setShowVerifyModal(true);
      return;
    }

    setIsClaiming(true);
    try {
      const res = await api.post('/subscription/upgrade', { plan: 'plus' });
      await refreshUser();
      toast.success(res.data?.message || '🎉 1 Year of Plus activated successfully!');
      onClose();
    } catch (err: any) {
      const msg = err?.response?.data?.message || 'Failed to claim offer.';
      if (msg.includes('verify your email')) {
        setShowVerifyModal(true);
      } else {
        toast.error(msg);
      }
    } finally {
      setIsClaiming(false);
    }
  };

  const handleResetToFree = async () => {
    try {
      await api.post('/subscription/upgrade', { plan: 'free' });
      await refreshUser();
      toast.info('Switched to Free plan. You can now re-test the Claim Early Bird flow!');
    } catch {
      toast.error('Failed to reset plan');
    }
  };

  return (
    <>
      <AnimatePresence>
        <motion.div
          initial={{ opacity: 0, y: 10, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 10, scale: 0.95 }}
          transition={{ duration: 0.15, ease: 'easeOut' }}
          className="fixed top-16 right-3 sm:top-20 sm:right-8 z-50 w-80 max-w-[calc(100vw-1.5rem)] bg-[#0b0c0e]/95 backdrop-blur-2xl border border-white/15 rounded-2xl p-4 shadow-2xl text-white font-sans text-xs select-none space-y-2"
        >
          {/* Header with Name, Plan Badge and Close button */}
          <div className="flex items-center justify-between px-2 pb-2.5 border-b border-white/10">
            <div className="flex flex-col min-w-0 pr-2">
              <span className="font-bold text-sm text-white truncate max-w-[190px]">
                {displayName}
              </span>
              <div className="flex items-center gap-1.5 mt-0.5">
                <span className="text-[10px] text-white/50 font-medium truncate">
                  {user?.email}
                </span>
                {isEmailVerified ? (
                  <ShieldCheck className="w-3 h-3 text-emerald-400 shrink-0" title="Email Verified" />
                ) : (
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse shrink-0" title="Email Unverified" />
                )}
              </div>
            </div>
            <button
              onClick={onClose}
              className="text-white/50 hover:text-white transition-colors p-1.5 rounded-xl hover:bg-white/10 cursor-pointer shrink-0"
              title="Close"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Promotional & Verification Actions */}
          <div className="space-y-1.5 pt-1">
            {/* 1. Early Bird Claim Button (for free plan users while promo active) */}
            {!isGuest && isFreePlan && isPromoActive() && (
              <button
                onClick={handleClaimOffer}
                disabled={isClaiming}
                className="w-full flex items-center justify-between p-2.5 rounded-xl bg-gradient-to-r from-amber-500/20 via-orange-500/15 to-emerald-500/20 border border-amber-500/40 hover:border-amber-400 transition-all cursor-pointer group shadow-sm text-left"
              >
                <div className="flex items-center gap-2.5">
                  <div className="w-7 h-7 rounded-lg bg-amber-500/20 flex items-center justify-center text-amber-400 shrink-0">
                    <Gift className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="flex items-center gap-1.5">
                      <span className="font-bold text-amber-300 text-xs">Claim 1-Year Plus Free</span>
                      <Sparkles className="w-3 h-3 text-amber-400" />
                    </div>
                    <span className="text-[10px] text-white/60 block">Early Bird · Ends Dec 25, 2026</span>
                  </div>
                </div>
                {isClaiming ? (
                  <Loader2 className="w-4 h-4 animate-spin text-amber-300" />
                ) : (
                  <ChevronRight className="w-4 h-4 text-amber-400/80 group-hover:text-amber-300 group-hover:translate-x-0.5 transition-transform" />
                )}
              </button>
            )}

            {/* 2. Email Verification Prompt (if unverified) */}
            {!isGuest && !isEmailVerified && (
              <button
                onClick={() => setShowVerifyModal(true)}
                className="w-full flex items-center justify-between p-2 rounded-xl bg-violet-500/15 border border-violet-500/30 hover:bg-violet-500/25 transition-all cursor-pointer group text-left"
              >
                <div className="flex items-center gap-2">
                  <Mail className="w-4 h-4 text-violet-400 shrink-0" />
                  <div>
                    <span className="font-semibold text-violet-200 text-xs block">Verify Email Address</span>
                    <span className="text-[10px] text-white/50">Enter 6-digit OTP to verify</span>
                  </div>
                </div>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-violet-500/30 text-violet-300">
                  Verify
                </span>
              </button>
            )}

            {/* 3. Active Paid Plan Badge + Upgrade to Pro/Lifetime */}
            {!isFreePlan && (
              <div className="p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/25 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-emerald-400" />
                  <div>
                    <span className="font-bold text-emerald-300 text-xs uppercase tracking-wider block">
                      {plan} Plan Active
                    </span>
                    <span className="text-[10px] text-white/50">1-Year Free Access Activated</span>
                  </div>
                </div>
                <button
                  onClick={() => setShowPaymentModal(true)}
                  className="px-2 py-1 rounded-lg text-[10px] font-bold bg-white/10 hover:bg-white/20 text-white transition-colors"
                >
                  Upgrade
                </button>
              </div>
            )}
          </div>

          {/* Standard Menu Items */}
          <div className="space-y-0.5 pt-1 border-t border-white/10">
            {/* View Plans / Upgrade with Razorpay */}
            <button
              onClick={() => {
                setShowPaymentModal(true);
              }}
              className="w-full flex items-center justify-between px-3 py-2 rounded-xl text-neutral-200 hover:text-white hover:bg-white/10 transition-colors cursor-pointer group"
            >
              <div className="flex items-center gap-2.5">
                <Crown className="w-4 h-4 text-amber-400/80 group-hover:text-amber-300 transition-colors" />
                <span className="font-medium text-white">Membership Plans</span>
              </div>
              <span className="text-[10px] px-1.5 py-0.5 rounded bg-white/10 text-white/70 group-hover:text-white">
                Razorpay
              </span>
            </button>

            {/* Public Profile */}
            <button
              onClick={() => {
                if (onOpenOwnProfile) {
                  onOpenOwnProfile();
                } else {
                  navigate('/profile');
                }
                onClose();
              }}
              className="w-full flex items-center justify-between px-3 py-2 rounded-xl text-white/80 hover:text-white hover:bg-white/10 transition-colors cursor-pointer group"
            >
              <div className="flex items-center gap-2.5">
                <User className="w-4 h-4 text-white/60 group-hover:text-white transition-colors" />
                <span className="font-medium">Public Profile</span>
              </div>
              <ChevronRight className="w-3.5 h-3.5 text-white/40 group-hover:text-white" />
            </button>

            {/* Room / Focus Settings */}
            {onOpenRoomSettings && (
              <button
                onClick={() => {
                  onClose();
                  onOpenRoomSettings();
                }}
                className="w-full flex items-center justify-between px-3 py-2 rounded-xl text-white/80 hover:text-white hover:bg-white/10 transition-colors cursor-pointer group"
              >
                <div className="flex items-center gap-2.5">
                  <Sliders className="w-4 h-4 text-white/60 group-hover:text-white transition-colors" />
                  <span className="font-medium">Focus Room Settings</span>
                </div>
                <ChevronRight className="w-3.5 h-3.5 text-white/40 group-hover:text-white" />
              </button>
            )}

            {/* Find Study Room */}
            <button
              onClick={() => {
                onClose();
                if (onOpenFocusRooms) {
                  onOpenFocusRooms();
                } else {
                  navigate('/rooms');
                }
              }}
              className="w-full flex items-center justify-between px-3 py-2 rounded-xl text-white/80 hover:text-white hover:bg-white/10 transition-colors cursor-pointer group"
            >
              <div className="flex items-center gap-2.5">
                <MessageSquare className="w-4 h-4 text-white/60 group-hover:text-white transition-colors" />
                <span className="font-medium">Find Study Room</span>
              </div>
              <ChevronRight className="w-3.5 h-3.5 text-white/40 group-hover:text-white" />
            </button>

            {/* App Settings */}
            <button
              onClick={() => {
                if (onOpenSettings) {
                  onOpenSettings();
                } else {
                  navigate('/settings');
                }
                onClose();
              }}
              className="w-full flex items-center justify-between px-3 py-2 rounded-xl text-white/80 hover:text-white hover:bg-white/10 transition-colors cursor-pointer group"
            >
              <div className="flex items-center gap-2.5">
                <Settings className="w-4 h-4 text-white/60 group-hover:text-white transition-colors" />
                <span className="font-medium">App Settings</span>
              </div>
              <ChevronRight className="w-3.5 h-3.5 text-white/40 group-hover:text-white" />
            </button>

            {/* Developer/Testing: Reset to Free to re-test claim */}
            {!isFreePlan && (
              <button
                onClick={handleResetToFree}
                className="w-full flex items-center justify-between px-3 py-1.5 rounded-lg text-[10px] text-white/40 hover:text-white/70 hover:bg-white/5 transition-colors cursor-pointer"
                title="Reset account to Free plan to re-test claim promotion"
              >
                <div className="flex items-center gap-2">
                  <RefreshCw className="w-3 h-3" />
                  <span>Reset to Free (Test Promo)</span>
                </div>
              </button>
            )}

            <div className="my-1 border-t border-white/10" />

            {/* Logout */}
            <button
              onClick={handleLogout}
              className="w-full flex items-center justify-between px-3 py-2 rounded-xl text-rose-400 hover:bg-rose-500/10 transition-colors cursor-pointer group"
            >
              <div className="flex items-center gap-2.5">
                <LogOut className="w-4 h-4 text-rose-400" />
                <span className="font-semibold">Logout</span>
              </div>
              <ExternalLink className="w-3.5 h-3.5 text-rose-400/70 group-hover:text-rose-400" />
            </button>
          </div>
        </motion.div>
      </AnimatePresence>

      {/* Verification Modal */}
      <EmailVerificationModal
        isOpen={showVerifyModal}
        onClose={() => setShowVerifyModal(false)}
        onVerified={async () => {
          // After verification, auto-claim Plus
          try {
            await api.post('/subscription/upgrade', { plan: 'plus' });
            await refreshUser();
            toast.success('🎉 Email verified & 1-Year Plus activated!');
            onClose();
          } catch {
            toast.info('Email verified! Click Claim to activate your 1-Year Plus.');
          }
        }}
      />

      {/* Razorpay Checkout Modal */}
      <RazorpayCheckout
        isOpen={showPaymentModal}
        onClose={() => setShowPaymentModal(false)}
        defaultPlan="pro"
        onSuccess={() => {
          setShowPaymentModal(false);
          refreshUser();
          onClose();
        }}
      />
    </>
  );
};
