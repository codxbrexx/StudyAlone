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

import { useState } from 'react';
import { isAxiosError } from 'axios';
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
    const fail = () => {
      window.clearTimeout(timeout);
      script.remove();
      resolve(false);
    };
    const timeout = window.setTimeout(fail, 10000);
    script.onload = () => {
      window.clearTimeout(timeout);
      if (window.Razorpay) resolve(true);
      else fail();
    };
    script.onerror = fail;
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
  const [selection, setSelection] = useState<{ initial: typeof defaultPlan; plan: typeof defaultPlan }>();
  const selectedPlan = selection?.initial === defaultPlan ? selection.plan : defaultPlan;
  const [isProcessing, setIsProcessing] = useState(false);
  const [showVerifyModal, setShowVerifyModal] = useState(false);
  const [pendingPayment, setPendingPayment] = useState<RazorpayResponse>();

  const close = () => {
    setSelection(undefined);
    onClose();
  };

  const verify = async (payment: RazorpayResponse) => {
    setIsProcessing(true);
    try {
      const { data } = await api.post<{ success: boolean; pending?: boolean }>('/payments/verify', payment);
      if (data.pending) {
        toast.info('Payment capture is pending. Check its status before trying to pay again.');
        return;
      }
      if (!data.success) throw new Error('Payment verification did not complete.');
    } catch {
      toast.error('Payment verification could not be completed. Check its status before trying to pay again.');
      return;
    } finally {
      setIsProcessing(false);
    }
    setPendingPayment(undefined);
    await refreshUser();
    toast.success('Payment confirmed.');
    onSuccess?.();
    close();
  };

  const handlePayment = async () => {
    if (isProcessing) return;
    if (pendingPayment) {
      await verify(pendingPayment);
      return;
    }

    if (!user?.emailVerified) {
      toast.info('Please verify your email address before completing your payment.');
      setShowVerifyModal(true);
      return;
    }

    setIsProcessing(true);
    try {
      if (!(await loadRazorpayScript())) {
        throw new Error('Could not load Razorpay Checkout. Please try again.');
      }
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
        handler: (response) => {
          if (response.razorpay_order_id !== orderData.orderId) {
            setIsProcessing(false);
            toast.error('Razorpay returned an unexpected order. Contact support for help verifying the payment.');
            return;
          }
          setPendingPayment(response);
          void verify(response);
        },
        modal: {
          ondismiss: () => {
            setIsProcessing(false);
          },
        },
      });

      rzp.open();
    } catch (err) {
      const msg = (isAxiosError<{ message?: string }>(err) ? err.response?.data.message : undefined)
        || (err instanceof Error && !isAxiosError(err) ? err.message : 'Failed to initiate payment. Please try again.');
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
          className="fixed inset-0 z-[998] flex items-center justify-center p-4 bg-black/80"
          onClick={(e) => { if (!isProcessing && e.target === e.currentTarget) close(); }}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 24 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 24 }}
            transition={{ type: 'spring', stiffness: 350, damping: 26 }}
            className="relative w-full max-w-2xl bg-[#111118] border border-white/10 rounded-2xl shadow-2xl overflow-hidden"
          >
            {/* Header */}
            <div className="flex items-center justify-between p-6 pb-4 border-b border-white/5">
              <div>
                <h2 className="text-lg font-bold text-white">Choose Your Plan</h2>
                <p className="text-white/40 text-sm mt-0.5">Secure checkout powered by Razorpay</p>
              </div>
              <button
                disabled={isProcessing}
                onClick={close}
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
                  disabled={isProcessing || !!pendingPayment}
                  onClick={() => setSelection({ initial: defaultPlan, plan: p.id })}
                  className={cn(
                    'relative text-left p-4 rounded-xl border transition-all duration-200 group cursor-pointer',
                    selectedPlan === p.id
                      ? 'border-white/40 bg-white/[0.06] ring-1 ring-white/20'
                      : 'border-white/10 hover:border-white/20 hover:bg-white/[0.02]'
                  )}
                >
                  {p.recommended && (
                    <span className="absolute -top-2.5 left-1/2 -translate-x-1/2 px-2.5 py-0.5 rounded-full text-[9px] font-bold bg-white text-black uppercase tracking-wider shadow-sm">
                      POPULAR
                    </span>
                  )}
                  <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center mb-3">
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
                        <Check className="w-3 h-3 mt-0.5 shrink-0 text-white/70" />
                        <span className="text-[11px] text-white/50">{f}</span>
                      </li>
                    ))}
                  </ul>
                  {selectedPlan === p.id && (
                    <div className="absolute top-2 right-2 w-5 h-5 rounded-full bg-white text-black flex items-center justify-center">
                      <Check className="w-3 h-3 text-black" />
                    </div>
                  )}
                </button>
              ))}
            </div>

            {/* Footer CTA */}
            <div className="p-6 pt-2 border-t border-white/5 flex items-center gap-4">
              <div className="flex-1">
                <div className="flex items-center gap-1.5 text-xs text-white/30">
                  <ShieldCheck className="w-3.5 h-3.5 text-white/60" />
                  256-bit SSL · PCI-DSS compliant · Secure by Razorpay
                </div>
              </div>
              <button
                onClick={handlePayment}
                disabled={isProcessing}
                className="flex items-center gap-2 px-6 py-3 rounded-xl font-bold text-sm bg-white text-black hover:bg-white/90 shadow-sm transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
              >
                {isProcessing ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin text-black" />
                    Processing…
                  </>
                ) : (
                  <>
                    <CreditCard className="w-4 h-4 text-black" />
                    {pendingPayment ? 'Check payment status' : `Pay ${plan.price}`}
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
