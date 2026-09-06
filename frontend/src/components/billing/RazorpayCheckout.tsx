/**
 * RazorpayCheckout
 * Production-ready Razorpay payment integration for StudyAlone.
 *
 * Usage:
 *   <RazorpayCheckout plan="plus" onSuccess={...} onClose={...} />
 *
 * Loads the official Razorpay checkout.js script dynamically.
 * Handles order creation → Razorpay modal → signature verification → subscription activation.
 */

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CreditCard, Sparkles, Zap, Crown, Check, Loader2, X, ShieldCheck } from 'lucide-react';
import { cn } from '@/lib/utils';
import api from '@/services/api';
import { useAuth } from '@/context/AuthContext';
import { EmailVerificationModal } from '@/components/auth/EmailVerificationModal';
import { toast } from 'sonner';

interface RazorpayOptions {
  key: string;
  amount: number;
  currency: string;
  name: string;
  description: string;
  order_id: string;
  prefill: { name: string; email: string };
  theme: { color: string };
  handler: (response: RazorpayResponse) => void;
  modal: { ondismiss: () => void };
}

interface RazorpayResponse {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
}

declare global {
  interface Window {
    Razorpay: new (options: RazorpayOptions) => { open: () => void; on: (event: string, handler: () => void) => void };
  }
}

const PLANS = [
  {
    id: 'plus' as const,
    name: 'Plus',
    icon: Sparkles,
    price: '₹799',
    period: '/year',
    amountRaw: 79900,
    color: 'from-violet-500 to-indigo-500',
    borderColor: 'border-violet-500/30',
    iconColor: 'text-violet-400',
    badgeColor: 'bg-violet-500/15 text-violet-300',
    features: [
      'Unlimited tasks & sessions',
      'Advanced analytics',
      'Priority AI features',
      'Custom themes & frames',
      'Focus Room hosting',
    ],
  },
  {
    id: 'pro' as const,
    name: 'Pro',
    icon: Zap,
    price: '₹1,499',
    period: '/year',
    amountRaw: 149900,
    color: 'from-amber-500 to-orange-500',
    borderColor: 'border-amber-500/30',
    iconColor: 'text-amber-400',
    badgeColor: 'bg-amber-500/15 text-amber-300',
    features: [
      'Everything in Plus',
      'AI Study Companion',
      'AI Analytics & Trends',
      'RAG Document Q&A',
      'Priority support',
    ],
    recommended: true,
  },
  {
    id: 'lifetime' as const,
    name: 'Lifetime',
    icon: Crown,
    price: '₹2,999',
    period: 'one-time',
    amountRaw: 299900,
    color: 'from-emerald-500 to-teal-500',
    borderColor: 'border-emerald-500/30',
    iconColor: 'text-emerald-400',
    badgeColor: 'bg-emerald-500/15 text-emerald-300',
    features: [
      'Everything in Pro',
      'Lifetime access (no renewal)',
      'All future features',
      'Founding member badge',
      '1:1 onboarding support',
    ],
  },
];

function loadRazorpayScript(): Promise<boolean> {
  return new Promise((resolve) => {
    if (window.Razorpay) {
      resolve(true);
      return;
    }
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.head.appendChild(script);
  });
}

interface RazorpayCheckoutProps {
  isOpen: boolean;
  onClose: () => void;
  defaultPlan?: 'plus' | 'pro' | 'lifetime';
  onSuccess?: () => void;
}

export function RazorpayCheckout({ isOpen, onClose, defaultPlan = 'plus', onSuccess }: RazorpayCheckoutProps) {
  const { user, refreshUser } = useAuth();
  const [selectedPlan, setSelectedPlan] = useState<'plus' | 'pro' | 'lifetime'>(defaultPlan);
  const [isProcessing, setIsProcessing] = useState(false);
  const [scriptLoaded, setScriptLoaded] = useState(false);
  const [showVerifyModal, setShowVerifyModal] = useState(false);

  useEffect(() => {
    if (isOpen) {
      loadRazorpayScript().then(setScriptLoaded);
    }
  }, [isOpen]);

  const handlePayment = async () => {
    if (!scriptLoaded) {
      toast.error('Payment system is loading. Please try again.');
      return;
    }

    // Must verify email before paying
    if (!user?.emailVerified) {
      toast.info('Please verify your email address before completing your payment.');
      setShowVerifyModal(true);
      return;
    }

    setIsProcessing(true);
    try {
      // Step 1: Create order on backend
      const { data: orderData } = await api.post('/payments/create-order', { plan: selectedPlan });

      // Step 2: Open Razorpay modal
      const rzp = new window.Razorpay({
        key: orderData.keyId,
        amount: orderData.amount,
        currency: orderData.currency,
        name: 'StudyAlone',
        description: orderData.description,
        order_id: orderData.orderId,
        prefill: {
          name: user?.name || '',
          email: user?.email || '',
        },
        theme: { color: '#6366f1' },
        handler: async (response: RazorpayResponse) => {
          // Step 3: Verify payment on backend
          try {
            await api.post('/payments/verify', {
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
              plan: selectedPlan,
            });
            await refreshUser();
            toast.success(`🎉 ${selectedPlan.charAt(0).toUpperCase() + selectedPlan.slice(1)} plan activated!`);
            onSuccess?.();
            onClose();
          } catch (verifyErr: any) {
            toast.error(verifyErr?.response?.data?.message || 'Payment verification failed. Contact support.');
          } finally {
            setIsProcessing(false);
          }
        },
        modal: {
          ondismiss: () => {
            setIsProcessing(false);
          },
        },
      });

      rzp.open();
    } catch (err: any) {
      const msg = err?.response?.data?.message || 'Failed to initiate payment. Please try again.';
      if (msg.toLowerCase().includes('verify your email')) {
        setShowVerifyModal(true);
      } else {
        toast.error(msg);
      }
      setIsProcessing(false);
    }
  };

  const plan = PLANS.find((p) => p.id === selectedPlan)!;

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[998] flex items-center justify-center p-4"
          style={{ background: 'rgba(0,0,0,0.8)', backdropFilter: 'blur(10px)' }}
          onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 24 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 24 }}
            transition={{ type: 'spring', stiffness: 350, damping: 26 }}
            className="relative w-full max-w-2xl bg-[#111118] border border-white/10 rounded-2xl shadow-2xl overflow-hidden"
          >
            {/* Top gradient bar */}
            <div className={cn('h-0.5 bg-gradient-to-r', plan.color)} />

            {/* Header */}
            <div className="flex items-center justify-between p-6 pb-4 border-b border-white/5">
              <div>
                <h2 className="text-lg font-bold text-white">Choose Your Plan</h2>
                <p className="text-white/40 text-sm mt-0.5">Secure checkout powered by Razorpay</p>
              </div>
              <button
                onClick={onClose}
                className="p-2 rounded-lg text-white/30 hover:text-white/60 hover:bg-white/5 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Plan cards */}
            <div className="p-6 grid grid-cols-1 sm:grid-cols-3 gap-3">
              {PLANS.map((p) => (
                <button
                  key={p.id}
                  onClick={() => setSelectedPlan(p.id)}
                  className={cn(
                    'relative text-left p-4 rounded-xl border-2 transition-all duration-200 group',
                    selectedPlan === p.id
                      ? cn('border-2', p.borderColor, 'bg-white/5')
                      : 'border-white/8 hover:border-white/15 hover:bg-white/3'
                  )}
                >
                  {p.recommended && (
                    <span className="absolute -top-2.5 left-1/2 -translate-x-1/2 px-2 py-0.5 rounded-full text-[10px] font-bold bg-gradient-to-r from-amber-500 to-orange-500 text-black">
                      POPULAR
                    </span>
                  )}
                  <div className={cn('w-8 h-8 rounded-lg bg-gradient-to-br flex items-center justify-center mb-3', p.color)}>
                    <p.icon className="w-4 h-4 text-white" />
                  </div>
                  <div className="flex items-baseline gap-1 mb-2">
                    <span className="text-xl font-bold text-white">{p.price}</span>
                    <span className="text-xs text-white/40">{p.period}</span>
                  </div>
                  <p className="text-sm font-semibold text-white/80 mb-2">{p.name}</p>
                  <ul className="space-y-1">
                    {p.features.map((f) => (
                      <li key={f} className="flex items-start gap-1.5">
                        <Check className={cn('w-3 h-3 mt-0.5 shrink-0', p.iconColor)} />
                        <span className="text-[11px] text-white/50">{f}</span>
                      </li>
                    ))}
                  </ul>
                  {selectedPlan === p.id && (
                    <div className={cn('absolute top-2 right-2 w-5 h-5 rounded-full bg-gradient-to-br flex items-center justify-center', p.color)}>
                      <Check className="w-3 h-3 text-white" />
                    </div>
                  )}
                </button>
              ))}
            </div>

            {/* Footer CTA */}
            <div className="p-6 pt-2 border-t border-white/5 flex items-center gap-4">
              <div className="flex-1">
                <div className="flex items-center gap-1.5 text-xs text-white/30">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
                  256-bit SSL · PCI-DSS compliant · Secure by Razorpay
                </div>
              </div>
              <button
                onClick={handlePayment}
                disabled={isProcessing || !scriptLoaded}
                className={cn(
                  'flex items-center gap-2 px-6 py-3 rounded-xl font-bold text-sm text-white',
                  'bg-gradient-to-r shadow-lg transition-all duration-200',
                  plan.color,
                  'hover:opacity-90 hover:shadow-xl hover:-translate-y-0.5',
                  'disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none'
                )}
              >
                {isProcessing ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Processing…
                  </>
                ) : (
                  <>
                    <CreditCard className="w-4 h-4" />
                    Pay {plan.price}
                  </>
                )}
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}

      {/* Email Verification Modal triggered before payment */}
      <EmailVerificationModal
        isOpen={showVerifyModal}
        onClose={() => setShowVerifyModal(false)}
        onVerified={() => {
          setShowVerifyModal(false);
          toast.success('Email verified! You can now proceed to pay.');
        }}
        customTitle="Verify Email Before Payment"
        customSubtitle="For account security and subscription invoicing, please verify your email address before proceeding with payment."
      />
    </AnimatePresence>
  );
}
