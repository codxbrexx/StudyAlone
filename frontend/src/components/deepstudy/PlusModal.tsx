import React, { useState } from 'react';
import { X, Check, ShieldCheck, Sparkles } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'sonner';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import api from '@/services/api';

interface PlusModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const PlusModal: React.FC<PlusModalProps> = ({ isOpen, onClose }) => {
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'yearly'>('yearly');
  const [expandedFaq, setExpandedFaq] = useState<number | null>(null);
  const [isSubscribing, setIsSubscribing] = useState<string | null>(null);
  const { isAuthenticated, refreshUser } = useAuth();
  const navigate = useNavigate();

  if (!isOpen) return null;

  const handleSubscribe = async (plan: 'plus' | 'pro' | 'Pro' | 'lifetime') => {
    if (!isAuthenticated) {
      toast.success('Early Access Celebration: 1-Year Free Access!', {
        description: 'Please sign in or create an account to activate your subscription.',
      });
      onClose();
      navigate('/register');
      return;
    }

    try {
      setIsSubscribing(plan);
      const planKey = plan.toLowerCase();
      const res = await api.post('/subscription/upgrade', { plan: planKey });
      await refreshUser();
      toast.success(res.data.message || `🎉 1-Year Free ${plan} Activated!`, {
        description: 'All features unlocked through mid-2027. Enjoy your supercharged study session!',
      });
      onClose();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to activate subscription');
    } finally {
      setIsSubscribing(null);
    }
  };

  const faqs = [
    {
      question: 'Can I use my account on multiple devices?',
      answer: 'Yes! Just sign in with the same account on any device.',
    },
    {
      question: 'What payment methods do you accept?',
      answer: 'We accept major credit and debit cards. More payment methods coming soon.',
    },
    {
      question: 'How do I cancel?',
      answer: 'Email support@StudyAlone.app and we will process your cancellation within 24 hours.',
    },
    {
      question: 'Can I switch between plans?',
      answer: 'Yes, you can upgrade or downgrade at any time. Changes take effect immediately.',
    },
    {
      question: 'Is my data safe?',
      answer: 'Absolutely. We use industry-standard encryption to protect your data and never sell it to third parties.',
    },
    {
      question: 'What is included in the AI Analysis?',
      answer: 'Pro users get personalized study insights, task breakdowns, and schedule optimization powered by our advanced AI to maximize productivity.',
    },
    {
      question: 'Is there a free trial for Pro?',
      answer: 'Yes! We offer a 7-day free trial on the Pro yearly plan so you can experience the power of AI-driven studying risk-free.',
    },
    {
      question: 'Do you offer student discounts?',
      answer: 'Yes, we offer a 50% discount for students. Contact support@StudyAlone.app with your .edu email to claim it.',
    },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 py-8 sm:py-12 overflow-y-auto">
      {/* Backdrop */}
      {/* Backdrop (clean transparent, no dark shade or dimming) */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
                className="fixed inset-0 bg-transparent" 
      />

      {/* Modal */}
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 10 }}
                className="relative w-full max-w-3xl max-h-[85vh] overflow-y-auto scrollbar-none [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden bg-[#0c0e14]/35 backdrop-blur-2xl border border-white/20 rounded-2xl sm:rounded-3xl shadow-2xl font-sans my-auto" 
      >
        <button
          onClick={onClose}
          className="absolute top-6 right-6 p-2 rounded-full hover:bg-white/10 text-white/60 hover:text-white transition-colors z-10"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="p-10 flex flex-col items-center">
          <h2 className="text-3xl font-bold text-white mb-2 flex items-center gap-2">
            StudyAlone <span className="text-[#FFB800] italic">Plus</span>
          </h2>
          <p className="text-white/60 text-lg mb-4">Eliminate Noise. Amplify Results.</p>

          {/* 1-Year Free Promo Banner */}
          <div className="mb-8 px-4 py-2 rounded-full bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-xs font-bold tracking-wide flex items-center gap-2 shadow-sm flex-wrap justify-center">
            <Sparkles className="w-3.5 h-3.5 text-emerald-400 fill-emerald-400" />
            <span>Early Bird Offer: 100% Free for 1 Year • Valid Till Dec 25, 2026 Only</span>
          </div>

          {/* Toggle */}
          <div className="flex items-center gap-4 mb-10 text-sm font-semibold">
            <span className={billingCycle === 'monthly' ? 'text-white' : 'text-white/50'}>Monthly</span>
            <button
              onClick={() => setBillingCycle(b => b === 'monthly' ? 'yearly' : 'monthly')}
              className="w-12 h-6 rounded-full bg-white/20 relative transition-colors duration-300 flex items-center"
              style={{ backgroundColor: billingCycle === 'yearly' ? '#4d9eff' : 'rgba(255,255,255,0.2)' }}
            >
              <div 
                className={`w-5 h-5 bg-white rounded-full shadow-sm transform transition-transform duration-300 absolute ${billingCycle === 'yearly' ? 'translate-x-6' : 'translate-x-1'}`} 
              />
            </button>
            <span className={billingCycle === 'yearly' ? 'text-white flex items-center gap-1' : 'text-white/50 flex items-center gap-1'}>
              Yearly <span className="text-green-400 text-xs">(save 35%)</span>
            </span>
          </div>

          {/* Pricing Cards */}
          <div className="flex flex-col gap-6 w-full max-w-2xl mb-12 relative pb-8">
            {/* Free Plan */}
            <div className="p-7 sm:p-8 rounded-3xl border border-white/15 bg-[#12141c] shadow-2xl relative overflow-hidden text-white">
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-2xl font-black text-white tracking-tight">Free</h3>
                <span className="text-[11px] font-bold bg-white/10 px-3 py-1 rounded-full text-white/80 border border-white/10">
                  Current plan
                </span>
              </div>
              <div className="text-2xl font-black text-white/70 mb-6">
                $0 <span className="text-sm font-medium text-white/40">/forever</span>
              </div>
              <ul className="space-y-3.5">
                {[
                  'Limited tags',
                  'Limited tasks',
                  'Limited analytics',
                  'Limited notes',
                  'Ambient sounds',
                ].map((feature, i) => (
                  <li key={i} className="flex items-center gap-3 text-white/70 text-sm font-medium">
                    <div className="p-1 rounded-full bg-white/10 text-white/60">
                      <Check className="w-3.5 h-3.5" />
                    </div>
                    {feature}
                  </li>
                ))}
              </ul>
            </div>

            {/* Plus Plan (Gold / Yellow Theme) */}
            <div className="p-7 sm:p-8 rounded-3xl border-2 border-[#FFB800]/60 bg-[#161510] shadow-[0_12px_40px_rgba(0,0,0,0.8),0_0_35px_rgba(255,184,0,0.12)] relative overflow-hidden text-white">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <h3 className="text-2xl font-black text-[#FFB800] tracking-tight">Plus</h3>
                  <span className="text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded-full bg-[#FFB800]/20 text-[#FFB800] border border-[#FFB800]/40">
                    Most Popular
                  </span>
                </div>
              </div>
              <div className="mb-6">
                <div className="flex items-baseline gap-2 flex-wrap">
                  <span className="text-xl font-black text-white/40 line-through">
                    ${billingCycle === 'yearly' ? '9.99' : '1.99'}
                  </span>
                  <span className="text-3xl font-black text-white">
                    $0
                  </span>
                  <span className="text-[11px] font-bold text-[#FFB800] bg-[#FFB800]/20 border border-[#FFB800]/40 px-2 py-0.5 rounded-full">
                    FREE FOR 1 YEAR
                  </span>
                </div>
                <span className="text-xs text-white/60 block mt-1">
                  Full Plus access for 1 full year from registration • 0 payment required
                </span>
              </div>
              <ul className="space-y-3.5">
                {[
                  { text: 'Unlimited tags', highlight: false },
                  { text: 'Unlimited tasks', highlight: false },
                  { text: 'Unlimited notes', highlight: false },
                  { text: 'All ambient sounds', highlight: false },
                  { text: 'Personalized study scenes', highlight: true },
                  { text: 'Unlimited history', highlight: false },
                  { text: 'No ads', highlight: false },
                  { text: 'Plus user badge', highlight: true },
                ].map((item, i) => (
                  <li
                    key={i}
                    className={`flex items-center gap-3 text-sm font-semibold ${
                      item.highlight ? 'text-[#FFB800]' : 'text-white/90'
                    }`}
                  >
                    <div
                      className={`p-1 rounded-full ${
                        item.highlight ? 'bg-[#FFB800]/20 text-[#FFB800]' : 'bg-white/10 text-white/80'
                      }`}
                    >
                      <Check className="w-3.5 h-3.5" />
                    </div>
                    {item.text}
                  </li>
                ))}
              </ul>
              <button
                onClick={() => handleSubscribe('plus')}
                disabled={isSubscribing === 'plus'}
                className="mt-7 w-full py-3.5 rounded-2xl bg-[#FFB800] hover:bg-[#e6a600] text-black font-extrabold text-sm transition-all shadow-[0_0_25px_rgba(255,184,0,0.35)] hover:scale-[1.01] disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"
              >
                {isSubscribing === 'plus'
                  ? 'Activating…'
                  : 'Claim Free Plus (1 Year Free)'}
              </button>
            </div>

            {/* Pro Plan (Pink / Rose Theme) */}
            <div className="p-7 sm:p-8 rounded-3xl border-2 border-pink-500/60 bg-[#19111c] shadow-[0_12px_40px_rgba(0,0,0,0.8),0_0_35px_rgba(236,72,153,0.15)] relative overflow-hidden text-white">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <h3 className="text-2xl font-black text-pink-400 tracking-tight">Pro</h3>
                  <span className="text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded-full bg-pink-500/20 text-pink-300 border border-pink-500/40">
                    Pro AI Suite
                  </span>
                </div>
              </div>
              <div className="mb-6">
                <div className="flex items-baseline gap-2 flex-wrap">
                  <span className="text-xl font-black text-white/40 line-through">
                    ${billingCycle === 'yearly' ? '19.99' : '3.99'}
                  </span>
                  <span className="text-3xl font-black text-white">
                    $0
                  </span>
                  <span className="text-[11px] font-bold text-pink-300 bg-pink-500/20 border border-pink-500/40 px-2 py-0.5 rounded-full">
                    FREE FOR 1 YEAR
                  </span>
                </div>
                <span className="text-xs text-white/60 block mt-1">
                  Complete Pro AI suite for 1 full year from registration • 100% Free
                </span>
              </div>
              <ul className="space-y-3.5">
                {[
                  { text: 'Everything in Plus', highlight: false },
                  { text: 'Advanced AI Study Analytics', highlight: true, badge: 'Building Next' },
                  { text: 'AI-driven schedule optimization', highlight: true, badge: 'Building Next' },
                  { text: 'AI Task breakdown & insights', highlight: true, badge: 'Building Next' },
                  { text: 'Priority Support', highlight: false },
                ].map((item, i) => (
                  <li
                    key={i}
                    className={`flex items-center justify-between gap-3 text-sm font-semibold ${
                      item.highlight ? 'text-pink-300' : 'text-white/90'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className={`p-1 rounded-full ${
                          item.highlight ? 'bg-pink-400/20 text-pink-400' : 'bg-pink-500/20 text-pink-500'
                        }`}
                      >
                        <Check className="w-3.5 h-3.5" />
                      </div>
                      <span>{item.text}</span>
                    </div>
                    {item.badge && (
                      <span className="text-[9px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/40 shrink-0">
                        {item.badge}
                      </span>
                    )}
                  </li>
                ))}
              </ul>

              <div className="mt-4 pt-3 border-t border-white/10 text-[11px] text-white/50 italic">
                * Note: AI Analysis & Schedule features are actively being built for our next release. All other Plus & Pro room/timer features are 100% live now.
              </div>

              <button
                onClick={() => handleSubscribe('pro')}
                disabled={isSubscribing === 'pro'}
                className="mt-7 w-full py-3.5 rounded-2xl bg-pink-500 hover:bg-pink-400 text-white font-extrabold text-sm transition-all shadow-[0_0_25px_rgba(236,72,153,0.35)] hover:scale-[1.01] disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"
              >
                {isSubscribing === 'pro'
                  ? 'Activating…'
                  : 'Claim Free Pro AI (1 Year Free)'}
              </button>
            </div>
          </div>

          {/* Guarantee Section */}
          <div className="w-full max-w-2xl flex items-center justify-center gap-2 mb-16 opacity-70 hover:opacity-100 transition-opacity">
            <ShieldCheck className="w-5 h-5 text-green-400" />
            <span className="text-sm font-medium text-white/80">14-day money-back guarantee. <span className="text-white/50">No questions asked.</span></span>
          </div>

          {/* FAQ */}
          <div className="w-full max-w-2xl text-left">
            <h2 className="text-2xl font-bold text-white text-center mb-8">FAQ</h2>
            <div className="space-y-0 border border-white/10 rounded-2xl overflow-hidden">
              {faqs.map((faq, i) => (
                <div key={i} className={`border-b border-white/10 last:border-b-0`}>
                  <button 
                    onClick={() => setExpandedFaq(expandedFaq === i ? null : i)}
                    className="w-full px-6 py-4 flex items-center justify-between text-left hover:bg-white/5 transition-colors"
                  >
                    <span className="font-semibold text-white">{faq.question}</span>
                    <X className={`w-4 h-4 text-white/50 transition-transform duration-300 ${expandedFaq === i ? 'rotate-0' : 'rotate-45'}`} />
                  </button>
                  <AnimatePresence>
                    {expandedFaq === i && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        className="overflow-hidden"
                      >
                        <div className="px-6 pb-4 text-white/60 text-sm">
                          {faq.answer}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              ))}
            </div>
          </div>
          
          <div className="mt-8 text-xs text-white/40">
            Got question? <a href="#" className="underline hover:text-white transition-colors">Email us!</a>
          </div>
        </div>
      </motion.div>
    </div>
  );
};
