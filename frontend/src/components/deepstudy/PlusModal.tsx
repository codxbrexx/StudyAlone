import React, { useState } from 'react';
import { X, Check, ShieldCheck, Sparkles, Zap, Crown, ArrowRight, ChevronDown, ChevronUp } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'sonner';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { EmailVerificationModal } from '@/components/auth/EmailVerificationModal';
import { RazorpayCheckout } from '@/components/billing/RazorpayCheckout';
import api from '@/services/api';

interface PlusModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const PlusModal: React.FC<PlusModalProps> = ({ isOpen, onClose }) => {
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'yearly'>('yearly');
  const [expandedFaq, setExpandedFaq] = useState<number | null>(null);
  const [isProcessing, setIsProcessing] = useState<string | null>(null);
  const [showVerifyModal, setShowVerifyModal] = useState(false);
  const [showRazorpayModal, setShowRazorpayModal] = useState(false);
  const [razorpayPlan, setRazorpayPlan] = useState<'plus' | 'pro' | 'lifetime'>('pro');
  const [pendingAction, setPendingAction] = useState<'claim_plus' | null>(null);

  const { user, isAuthenticated, refreshUser } = useAuth();
  const navigate = useNavigate();

  if (!isOpen) return null;

  const currentPlan = user?.subscription?.plan || 'free';
  const isEmailVerified = Boolean(user?.emailVerified);

  const handleSelectPlan = async (planKey: 'free' | 'plus' | 'pro' | 'lifetime', planName: string) => {
    if (!isAuthenticated) {
      toast.info(`Selected ${planName}`, {
        description: 'Please sign in or create an account to activate your subscription.',
      });
      onClose();
      navigate('/register');
      return;
    }

    if (currentPlan === planKey) {
      toast.info(`You are currently on the ${planName} plan.`);
      return;
    }

    // Downgrade to Free
    if (planKey === 'free') {
      try {
        setIsProcessing('free');
        const res = await api.post('/subscription/upgrade', { plan: 'free' });
        await refreshUser();
        toast.success(res.data.message || 'Switched to Free plan.');
      } catch (err: any) {
        toast.error(err.response?.data?.message || 'Failed to update plan');
      } finally {
        setIsProcessing(null);
      }
      return;
    }

    // Claim 1-Year Free Plus (Early Bird Promo)
    if (planKey === 'plus') {
      if (!isEmailVerified) {
        setPendingAction('claim_plus');
        setShowVerifyModal(true);
        return;
      }

      try {
        setIsProcessing('plus');
        const res = await api.post('/subscription/upgrade', { plan: 'plus' });
        await refreshUser();
        toast.success(res.data.message || '1 Year of Plus activated for free!', {
          description: 'All scenes, ambient audio, and unlimited tools are unlocked.',
        });
        onClose();
      } catch (err: any) {
        const msg = err.response?.data?.message || 'Failed to claim Plus';
        if (msg.toLowerCase().includes('verify your email')) {
          setPendingAction('claim_plus');
          setShowVerifyModal(true);
        } else {
          toast.error(msg);
        }
      } finally {
        setIsProcessing(null);
      }
      return;
    }

    // Paid Plans: Pro or Lifetime -> Razorpay Checkout
    if (planKey === 'pro' || planKey === 'lifetime') {
      if (!isEmailVerified) {
        toast.info('Please verify your email before proceeding to checkout.');
        setShowVerifyModal(true);
        return;
      }
      setRazorpayPlan(planKey);
      setShowRazorpayModal(true);
    }
  };

  const handleVerifiedEmail = async () => {
    setShowVerifyModal(false);
    await refreshUser();
    if (pendingAction === 'claim_plus') {
      setPendingAction(null);
      await handleSelectPlan('plus', 'StudyAlone Plus');
    }
  };

  const handlePaymentSuccess = async () => {
    setShowRazorpayModal(false);
    await refreshUser();
    toast.success('Payment verified! Your subscription is now active.', {
      description: 'Thank you for supporting StudyAlone. All pro capabilities are unlocked.',
    });
    onClose();
  };

  const faqs = [
    {
      question: 'How does the 1-Year Free Plus offer work?',
      answer: 'All registered scholars can claim 1 full year of StudyAlone Plus at $0 with zero credit card required. This unlocks personalized study scenes, all ambient sounds, unlimited notes, and tasks.',
    },
    {
      question: 'How do Razorpay payments work for Pro & Lifetime?',
      answer: 'We use Razorpay to support UPI (Google Pay, PhonePe, Paytm), credit/debit cards, net banking, and international cards securely with instant HMAC verification.',
    },
    {
      question: 'Can I switch or cancel my plan anytime?',
      answer: 'Yes. You can switch plans or downgrade to Free at any time. Changes take effect immediately without unexpected fees.',
    },
    {
      question: 'Is my data secure?',
      answer: 'Yes. We use industry-standard TLS encryption, strict OWASP headers, and never sell personal study data or habits to third parties.',
    },
    {
      question: 'Do you offer a refund policy for paid plans?',
      answer: 'We provide an unconditional 14-day money-back guarantee on all Pro and Lifetime subscriptions. Simply reach out to support@studyalone.app.',
    },
  ];

  return (
    <>
      <div
        onClick={onClose}
        className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 py-6 sm:py-10 overflow-y-auto bg-black/80 backdrop-blur-sm"
      >
        {/* Modal Container */}
        <motion.div
          onClick={(e) => e.stopPropagation()}
          initial={{ opacity: 0, scale: 0.96, y: 12 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.96, y: 12 }}
          transition={{ type: 'spring', stiffness: 350, damping: 28 }}
          className="relative w-full max-w-5xl max-h-[90vh] overflow-y-auto scrollbar-none [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden bg-[#1e1e1f] border border-[#343435] rounded-2xl sm:rounded-3xl shadow-2xl font-sans text-white my-auto p-6 sm:p-10"
        >
          {/* Close Button */}
          <button
            onClick={onClose}
            className="absolute top-5 right-5 p-2 rounded-xl text-white/40 hover:text-white hover:bg-white/[0.06] transition-colors cursor-pointer z-20"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>

          {/* Header */}
          <div className="flex flex-col items-center text-center max-w-2xl mx-auto mb-8 sm:mb-10">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/[0.05] border border-white/10 text-[11px] font-semibold text-white/70 uppercase tracking-wider mb-3">
              <span>Choose Your Plan</span>
            </div>

            <h2 className="text-2xl sm:text-4xl font-bold tracking-tight text-white mb-2">
              Eliminate Noise. Amplify Results.
            </h2>
            <p className="text-xs sm:text-sm text-white/50 leading-relaxed max-w-lg">
              Unlock your peak productivity with personalized ambient environments, AI study analytics, and unlimited private focus rooms.
            </p>

            {/* Active Plan Tag if authenticated */}
            {isAuthenticated && (
              <div className="mt-4 inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/[0.04] border border-white/10 text-xs text-white/70">
                <span className="text-white/40">Current Plan:</span>
                <span className="font-semibold text-white uppercase">{currentPlan}</span>
                {currentPlan === 'plus' && (
                  <span className="text-[10px] text-white/60 bg-white/10 px-1.5 py-0.5 rounded">
                    1-Year Free Active
                  </span>
                )}
              </div>
            )}

            {/* Monthly / Yearly Billing Switch */}
            <div className="mt-6 inline-flex items-center gap-1 p-1 rounded-xl bg-white/[0.04] border border-white/10 text-xs font-medium">
              <button
                type="button"
                onClick={() => setBillingCycle('monthly')}
                className={`px-4 py-1.5 rounded-lg transition-all cursor-pointer ${
                  billingCycle === 'monthly'
                    ? 'bg-white text-black font-semibold shadow-sm'
                    : 'text-white/60 hover:text-white'
                }`}
              >
                Monthly
              </button>
              <button
                type="button"
                onClick={() => setBillingCycle('yearly')}
                className={`px-4 py-1.5 rounded-lg transition-all flex items-center gap-1.5 cursor-pointer ${
                  billingCycle === 'yearly'
                    ? 'bg-white text-black font-semibold shadow-sm'
                    : 'text-white/60 hover:text-white'
                }`}
              >
                <span>Yearly</span>
                <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-bold ${
                  billingCycle === 'yearly' ? 'bg-black/10 text-black' : 'bg-white/10 text-white/80'
                }`}>
                  Save 35%
                </span>
              </button>
            </div>
          </div>

          {/* 4 Clean Plan Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5 mb-10">
            {/* Card 1: Free */}
            <div
              className={`rounded-2xl border p-5 flex flex-col justify-between transition-all duration-200 ${
                currentPlan === 'free'
                  ? 'bg-white/[0.04] border-white/30 ring-1 ring-white/20'
                  : 'bg-white/[0.02] border-white/10 hover:border-white/20'
              }`}
            >
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-white/50">
                    Free
                  </span>
                  {currentPlan === 'free' && (
                    <span className="text-[10px] font-medium bg-white/10 text-white/80 px-2 py-0.5 rounded-full">
                      Current
                    </span>
                  )}
                </div>
                <h3 className="text-xl font-bold text-white mb-1">Scholar</h3>
                <p className="text-xs text-white/40 min-h-[32px] mb-4 leading-relaxed">
                  Essential focus timers and public study spaces for everyday learning.
                </p>
                <div className="mb-5">
                  <span className="text-3xl font-bold text-white">$0</span>
                  <span className="text-xs text-white/40 ml-1">/ forever</span>
                </div>
                <ul className="space-y-2.5 border-t border-white/10 pt-4 text-xs text-white/70">
                  {[
                    'Standard Pomodoro & Stopwatch',
                    'Active tasks (up to 20)',
                    'Quick notes (up to 10)',
                    'Public Focus Rooms',
                    'Campus Study Hub access',
                    'Gamification & Level XP',
                  ].map((feat, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <Check className="w-3.5 h-3.5 text-white/60 shrink-0 mt-0.5" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <button
                type="button"
                onClick={() => handleSelectPlan('free', 'Free Scholar')}
                disabled={currentPlan === 'free' || isProcessing === 'free'}
                className={`w-full mt-6 py-2.5 px-3 rounded-xl text-xs font-medium transition-all ${
                  currentPlan === 'free'
                    ? 'bg-white/[0.04] text-white/30 border border-white/5 cursor-default'
                    : 'bg-white/10 hover:bg-white/20 text-white border border-white/15 cursor-pointer'
                }`}
              >
                {currentPlan === 'free' ? 'Current Plan' : 'Downgrade to Free'}
              </button>
            </div>

            {/* Card 2: Plus (1 Year Free Claim) */}
            <div
              className={`rounded-2xl border p-5 flex flex-col justify-between transition-all duration-200 relative ${
                currentPlan === 'plus'
                  ? 'bg-white/[0.05] border-white/40 ring-1 ring-white/30'
                  : 'bg-white/[0.03] border-white/20 hover:border-white/30'
              }`}
            >
              <div className="absolute -top-2.5 left-1/2 -translate-x-1/2 px-2.5 py-0.5 rounded-full bg-white text-black text-[10px] font-bold uppercase tracking-wider flex items-center gap-1 shadow-sm">
                <Sparkles className="w-3 h-3" />
                <span>1 Year Free</span>
              </div>

              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-white/70">
                    Plus
                  </span>
                  {currentPlan === 'plus' && (
                    <span className="text-[10px] font-medium bg-white/15 text-white px-2 py-0.5 rounded-full">
                      Active
                    </span>
                  )}
                </div>
                <h3 className="text-xl font-bold text-white mb-1">Plus Scholar</h3>
                <p className="text-xs text-white/40 min-h-[32px] mb-4 leading-relaxed">
                  Personalized study scenes, procedural audio, and zero distractions.
                </p>
                <div className="mb-5">
                  <div className="flex items-baseline gap-2">
                    <span className="text-lg text-white/30 line-through">
                      ${billingCycle === 'yearly' ? '9.99' : '1.99'}
                    </span>
                    <span className="text-3xl font-bold text-white">$0</span>
                    <span className="text-[10px] font-semibold bg-white/10 text-white/90 px-1.5 py-0.5 rounded">
                      1 YR FREE
                    </span>
                  </div>
                  <span className="text-[11px] text-white/40 block mt-1">
                    Early Bird Offer • No card required
                  </span>
                </div>
                <ul className="space-y-2.5 border-t border-white/10 pt-4 text-xs text-white/70">
                  {[
                    'Everything in Free',
                    'All ambient scenes & video backdrops',
                    'Procedural sounds & soundscapes',
                    'Unlimited tasks & notes',
                    'Unlimited study history',
                    'Smart Focus Guardian feed blocker',
                    'Plus Scholar profile badge',
                  ].map((feat, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <Check className="w-3.5 h-3.5 text-white/80 shrink-0 mt-0.5" />
                      <span className="text-white/90">{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <button
                type="button"
                onClick={() => handleSelectPlan('plus', 'StudyAlone Plus')}
                disabled={currentPlan === 'plus' || isProcessing === 'plus'}
                className={`w-full mt-6 py-2.5 px-3 rounded-xl text-xs font-semibold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                  currentPlan === 'plus'
                    ? 'bg-white/10 text-white/50 cursor-default'
                    : 'bg-white text-black hover:bg-white/90 active:scale-[0.99]'
                }`}
              >
                <span>{currentPlan === 'plus' ? 'Plus Active' : 'Claim Free 1-Year Plus'}</span>
                {currentPlan !== 'plus' && <ArrowRight className="w-3.5 h-3.5" />}
              </button>
            </div>

            {/* Card 3: Pro AI */}
            <div
              className={`rounded-2xl border p-5 flex flex-col justify-between transition-all duration-200 relative ${
                currentPlan === 'pro'
                  ? 'bg-white/[0.06] border-white/40 ring-1 ring-white/30'
                  : 'bg-white/[0.03] border-white/15 hover:border-white/25'
              }`}
            >
              <div className="absolute -top-2.5 left-1/2 -translate-x-1/2 px-2.5 py-0.5 rounded-full bg-white/10 border border-white/20 text-white text-[10px] font-bold uppercase tracking-wider flex items-center gap-1 shadow-sm">
                <Zap className="w-3 h-3" />
                <span>AI Suite</span>
              </div>

              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-white/70">
                    Pro AI
                  </span>
                  {currentPlan === 'pro' && (
                    <span className="text-[10px] font-medium bg-white/15 text-white px-2 py-0.5 rounded-full">
                      Active
                    </span>
                  )}
                </div>
                <h3 className="text-xl font-bold text-white mb-1">Pro Scholar</h3>
                <p className="text-xs text-white/40 min-h-[32px] mb-4 leading-relaxed">
                  AI cognitive study insights, exam planner, and private study rooms.
                </p>
                <div className="mb-5">
                  <span className="text-3xl font-bold text-white">
                    ${billingCycle === 'yearly' ? '19.99' : '3.99'}
                  </span>
                  <span className="text-xs text-white/40 ml-1">
                    /{billingCycle === 'yearly' ? 'year' : 'month'}
                  </span>
                  <span className="text-[11px] text-white/40 block mt-1">
                    Direct Razorpay checkout
                  </span>
                </div>
                <ul className="space-y-2.5 border-t border-white/10 pt-4 text-xs text-white/70">
                  {[
                    'Everything in Plus',
                    'AI Cognitive Synthesizer & Notes',
                    'AI Study Analytics & Trends',
                    'AI Schedule & Exam Optimization',
                    'Unlimited Private Focus Rooms',
                    'Priority 24/7 support',
                  ].map((feat, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <Check className="w-3.5 h-3.5 text-white/80 shrink-0 mt-0.5" />
                      <span className="text-white/90">{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <button
                type="button"
                onClick={() => handleSelectPlan('pro', 'Pro Scholar')}
                disabled={currentPlan === 'pro'}
                className={`w-full mt-6 py-2.5 px-3 rounded-xl text-xs font-semibold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                  currentPlan === 'pro'
                    ? 'bg-white/10 text-white/50 cursor-default'
                    : 'bg-white/10 hover:bg-white/20 text-white border border-white/20'
                }`}
              >
                <span>{currentPlan === 'pro' ? 'Pro AI Active' : 'Upgrade to Pro AI'}</span>
                {currentPlan !== 'pro' && <ArrowRight className="w-3.5 h-3.5" />}
              </button>
            </div>

            {/* Card 4: Lifetime Access */}
            <div
              className={`rounded-2xl border p-5 flex flex-col justify-between transition-all duration-200 relative ${
                currentPlan === 'lifetime'
                  ? 'bg-white/[0.06] border-white/40 ring-1 ring-white/30'
                  : 'bg-white/[0.02] border-white/10 hover:border-white/20'
              }`}
            >
              <div className="absolute -top-2.5 left-1/2 -translate-x-1/2 px-2.5 py-0.5 rounded-full bg-white/10 border border-white/20 text-white text-[10px] font-bold uppercase tracking-wider flex items-center gap-1 shadow-sm">
                <Crown className="w-3 h-3" />
                <span>Lifetime</span>
              </div>

              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-white/50">
                    Lifetime
                  </span>
                  {currentPlan === 'lifetime' && (
                    <span className="text-[10px] font-medium bg-white/15 text-white px-2 py-0.5 rounded-full">
                      Active
                    </span>
                  )}
                </div>
                <h3 className="text-xl font-bold text-white mb-1">Founding Member</h3>
                <p className="text-xs text-white/40 min-h-[32px] mb-4 leading-relaxed">
                  Single one-time payment. Own all current and future updates forever.
                </p>
                <div className="mb-5">
                  <span className="text-3xl font-bold text-white">$49.99</span>
                  <span className="text-xs text-white/40 ml-1">/ one-time</span>
                  <span className="text-[11px] text-white/40 block mt-1">
                    Zero monthly or recurring renewal fees
                  </span>
                </div>
                <ul className="space-y-2.5 border-t border-white/10 pt-4 text-xs text-white/70">
                  {[
                    'Everything in Pro AI included',
                    'Permanent access (never expires)',
                    'All future AI features & updates',
                    'Founding Scholar frame & badge',
                    'Direct 1:1 priority support',
                  ].map((feat, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <Check className="w-3.5 h-3.5 text-white/60 shrink-0 mt-0.5" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <button
                type="button"
                onClick={() => handleSelectPlan('lifetime', 'Lifetime Founding Member')}
                disabled={currentPlan === 'lifetime'}
                className={`w-full mt-6 py-2.5 px-3 rounded-xl text-xs font-medium transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                  currentPlan === 'lifetime'
                    ? 'bg-white/10 text-white/50 cursor-default'
                    : 'bg-white/5 hover:bg-white/10 text-white border border-white/10'
                }`}
              >
                <span>{currentPlan === 'lifetime' ? 'Lifetime Active' : 'Get Lifetime Access'}</span>
                {currentPlan !== 'lifetime' && <ArrowRight className="w-3.5 h-3.5" />}
              </button>
            </div>
          </div>

          {/* Guarantee Section */}
          <div className="flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-white/[0.02] border border-white/5 text-xs text-white/60 max-w-xl mx-auto mb-8">
            <ShieldCheck className="w-4 h-4 text-white/80 shrink-0" />
            <span>14-day money-back guarantee on paid plans • No questions asked.</span>
          </div>

          {/* FAQ Accordion */}
          <div className="max-w-2xl mx-auto">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-white/40 text-center mb-4">
              Frequently Asked Questions
            </h4>
            <div className="border border-white/10 rounded-xl overflow-hidden divide-y divide-white/10">
              {faqs.map((faq, idx) => {
                const isFaqOpen = expandedFaq === idx;
                return (
                  <div key={idx} className="bg-white/[0.01]">
                    <button
                      type="button"
                      onClick={() => setExpandedFaq(isFaqOpen ? null : idx)}
                      className="w-full py-3 px-4 flex items-center justify-between text-left text-xs font-medium text-white/80 hover:text-white transition-colors cursor-pointer"
                    >
                      <span>{faq.question}</span>
                      {isFaqOpen ? (
                        <ChevronUp className="w-3.5 h-3.5 text-white/40 shrink-0" />
                      ) : (
                        <ChevronDown className="w-3.5 h-3.5 text-white/40 shrink-0" />
                      )}
                    </button>
                    <AnimatePresence>
                      {isFaqOpen && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          className="overflow-hidden"
                        >
                          <p className="px-4 pb-3 text-xs text-white/50 leading-relaxed">
                            {faq.answer}
                          </p>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>
          </div>
        </motion.div>
      </div>

      {/* Razorpay Modal */}
      <RazorpayCheckout
        isOpen={showRazorpayModal}
        defaultPlan={razorpayPlan}
        onClose={() => setShowRazorpayModal(false)}
        onSuccess={handlePaymentSuccess}
      />

      {/* Email Verification Modal */}
      <EmailVerificationModal
        isOpen={showVerifyModal}
        onClose={() => setShowVerifyModal(false)}
        onVerified={handleVerifiedEmail}
        customTitle="Verify your email to continue"
        customSubtitle="Enter the 6-digit code sent to your email address to activate your membership plan."
      />
    </>
  );
};

export const ChoosePlanModal = PlusModal;

