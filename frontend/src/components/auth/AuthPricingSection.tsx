import { useNavigate } from 'react-router-dom';
import { Check, Zap, ShieldCheck, ArrowRight, Star, Sparkles } from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '@/context/AuthContext';

interface AuthPricingSectionProps {
  showPromotionalBanner?: boolean;
}

// Prices below match backend/src/controllers/razorpayController.js PLAN_CONFIG
// exactly (Plus ₹799/year, Pro ₹1,499/year). There is no monthly SKU on the
// backend, so this section — unlike its previous version — does not offer a
// Monthly/Yearly toggle with fake per-plan prices that the real checkout
// would ignore.
export function AuthPricingSection({ showPromotionalBanner = true }: AuthPricingSectionProps = {}) {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();

  // This used to just fire a toast and do nothing — clicking any plan card
  // "selected" it with no real effect, since this component (used on the
  // landing page and the Login/Register pages) has no logged-in session to
  // create a Razorpay order against. It now hands off to the one real,
  // backend-verified checkout flow (Plans.tsx + RazorpayCheckout), the same
  // flow the paid /plans page already uses correctly.
  const handleSelectPlan = (planKey: 'free' | 'plus' | 'pro', planName: string) => {
    if (planKey === 'free') {
      navigate(isAuthenticated ? '/dashboard' : '/register');
      return;
    }

    if (!isAuthenticated) {
      toast.success(`${planName} selected`, {
        description: 'Create your free account to continue — you can claim or pay for this plan right after.',
      });
      navigate('/register');
      return;
    }

    toast.success(`Redirecting to checkout for ${planName}...`);
    navigate('/plans');
  };

  return (
    <section className="w-full max-w-7xl mx-auto px-6 sm:px-12 py-12 sm:py-24 select-none">
      {/* Header */}
      <div className="text-center max-w-3xl mx-auto mb-12 sm:mb-16">
        <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-normal tracking-tight text-[#191918]">
          Eliminate Noise. Amplify Results.
        </h2>
        <p className="font-serif italic text-base sm:text-lg text-[#666560] mt-3">
          Free during beta. Upgrade for unlimited AI synthesis, private high-fidelity focus rooms, and deep behavioral analytics.
        </p>

        {/* Plus and Pro are annual-only and Lifetime is one-time — there is no
            monthly SKU on the backend (PLAN_CONFIG in
            razorpayController.js), so this no longer offers a Monthly/Yearly
            toggle that had no effect on what checkout would actually charge. */}
        <div className="flex items-center justify-center mt-8">
          <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#F4F4F0] border border-[#E6E4DF] text-xs sm:text-sm font-semibold text-[#666560]">
            <span>Annual billing</span>
            <span className="text-[10px] font-semibold bg-emerald-500/20 text-emerald-700 px-2 py-0.5 rounded-full">
              Save 35% vs monthly
            </span>
          </span>
        </div>

        {/* 1-Year Free Promotional Banner */}
        {showPromotionalBanner && (
          <div className="mt-8 max-w-2xl mx-auto bg-white border border-[#E6E4DF] rounded-2xl p-4 sm:p-5 flex items-center gap-4 text-left shadow-sm">
            <div className="w-11 h-11 rounded-xl bg-neutral-100 text-[#191918] flex items-center justify-center shrink-0 border border-[#E6E4DF]">
              <Sparkles className="w-5 h-5 stroke-[1.75]" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-xs font-bold uppercase tracking-wider text-[#191918]">
                  Early Bird Special
                </span>
                <span className="bg-[#191918] text-white text-[10px] font-bold px-2.5 py-0.5 rounded-full uppercase tracking-wide">
                  100% Free Plus for 1 Year
                </span>
                <span className="bg-neutral-100 text-[#666560] border border-neutral-200 text-[10px] font-semibold px-2 py-0.5 rounded-full uppercase">
                  Valid Till Dec 25, 2026 Only
                </span>
              </div>
              <p className="text-xs text-[#666560] mt-1.5 leading-relaxed">
                DeepStudy Plus is completely free for <strong>1 full year</strong> when you register! Offer is strictly valid for registrations on or before <strong>December 25, 2026</strong>. Zero credit card required!
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Pricing Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8 items-stretch mb-12">
        {/* Card 1: Free Starter */}
        <div className="bg-white border border-[#E6E4DF] rounded-[28px] p-6 sm:p-8 flex flex-col justify-between shadow-[0_4px_20px_rgba(0,0,0,0.03)] hover:shadow-[0_12px_36px_rgba(0,0,0,0.07)] transition-all duration-300">
          <div>
            <div className="text-[#666560] text-xs font-semibold uppercase tracking-wider mb-2">
              Free Plan
            </div>
            <h3 className="font-serif text-2xl font-bold text-[#191918]">StudyAlone Free</h3>
            <p className="text-xs text-[#666560] mt-1 min-h-[36px]">
              Essential focus timers & public study rooms for daily productivity.
            </p>

            <div className="my-6">
              <span className="text-4xl font-serif font-normal text-[#191918]">₹0</span>
              <span className="text-xs text-[#9C9A92] ml-1">/ forever</span>
            </div>

            <ul className="space-y-3.5 border-t border-[#F0EEE9] pt-6 text-xs text-[#33322E]">
              <li className="flex items-center gap-2.5">
                <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>Limited tags & tasks</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>Limited notes & basic analytics</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>Standard Pomodoro & Stopwatch</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>Basic Ambient Soundscapes</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>Public Focus Rooms Access</span>
              </li>
            </ul>
          </div>

          <button
            onClick={() => handleSelectPlan('free', 'StudyAlone Free')}
            className="w-full mt-8 py-3 px-4 rounded-xl border border-[#E6E4DF] text-[#191918] font-medium text-xs hover:bg-[#F4F4F0] transition-colors"
          >
            Current Plan
          </button>
        </div>

        {/* Card 2: StudyAlone Plus (Executive White & Black Theme) */}
        <div className="bg-white border-2 border-[#191918] rounded-[28px] p-6 sm:p-8 flex flex-col justify-between shadow-[0_8px_30px_rgba(0,0,0,0.06)] hover:shadow-[0_16px_40px_rgba(0,0,0,0.12)] transition-all duration-300 relative">
          <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 px-3.5 py-1 rounded-full bg-[#191918] text-white text-[11px] font-bold uppercase tracking-wider flex items-center gap-1 shadow-sm">
            <Sparkles className="w-3 h-3 fill-current" />
            <span>Best Value</span>
          </div>

          <div>
            <div className="text-[#191918] text-xs font-semibold uppercase tracking-wider mb-2 flex items-center gap-1.5">
              <span>StudyAlone Plus</span>
              <span className="bg-neutral-100 text-[#191918] border border-neutral-200 text-[10px] px-1.5 py-0.5 rounded-md font-bold">PLUS</span>
            </div>
            <h3 className="font-serif text-2xl font-bold text-[#191918]">Plus Scholar</h3>
            <p className="text-xs text-[#666560] mt-1 min-h-[36px]">
              Unlimited tasks, custom study scenes & ad-free immersion.
            </p>

            <div className="my-6">
              <div className="flex items-baseline gap-2 flex-wrap">
                {/* ₹799/year matches PLAN_CONFIG.plus.amount in
                    razorpayController.js — the real price after the early
                    bird window closes, not a placeholder. */}
                <span className="text-2xl font-serif text-[#9C9A92] line-through">
                  ₹799
                </span>
                <span className="text-4xl font-serif font-black text-[#191918]">
                  ₹0
                </span>
                <span className="text-[11px] font-bold text-emerald-800 bg-emerald-50 border border-emerald-300 px-2 py-0.5 rounded-full">
                  FREE FOR 1 YEAR
                </span>
              </div>
              <span className="text-xs text-[#666560] block mt-1.5 font-medium">
                Full Plus access for 1 full year from registration • No card required
              </span>
            </div>

            <ul className="space-y-3.5 border-t border-[#E6E4DF] pt-6 text-xs text-[#191918]">
              <li className="flex items-center gap-2.5 font-semibold text-[#191918]">
                <Check className="w-4 h-4 text-[#191918] shrink-0" />
                <span>Unlimited tags, tasks & notes</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Check className="w-4 h-4 text-[#191918] shrink-0" />
                <span>All Ambient Soundscapes & Music</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Check className="w-4 h-4 text-[#191918] shrink-0" />
                <span>Personalized Study Scenes</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Check className="w-4 h-4 text-[#191918] shrink-0" />
                <span>Unlimited Study History (No Expiration)</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Check className="w-4 h-4 text-[#191918] shrink-0" />
                <span>Ad-Free & Plus Profile Badge</span>
              </li>
            </ul>
          </div>

          <button
            onClick={() => handleSelectPlan('plus', 'StudyAlone Plus (1 Year Free)')}
            className="w-full mt-8 py-3.5 px-4 rounded-xl bg-[#191918] hover:bg-[#333330] text-white font-bold text-xs transition-colors flex items-center justify-center gap-2 shadow-sm"
          >
            <span>Claim Free 1-Year Plus</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        {/* Card 3: StudyAlone Pro (Executive Dark Theme) */}
        <div className="bg-[#191918] text-white rounded-[28px] p-6 sm:p-8 flex flex-col justify-between shadow-[0_16px_40px_rgba(0,0,0,0.18)] relative transition-all duration-300 border border-white/10">
          <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 px-3.5 py-1 rounded-full bg-white text-[#191918] text-[11px] font-bold uppercase tracking-wider flex items-center gap-1 shadow-sm">
            <Zap className="w-3 h-3 fill-current" />
            <span>AI Supercharged</span>
          </div>

          <div>
            <div className="text-white/80 text-xs font-semibold uppercase tracking-wider mb-2 flex items-center gap-1">
              <span>StudyAlone Pro</span>
              <Star className="w-3.5 h-3.5 text-white fill-white" />
            </div>
            <h3 className="font-serif text-2xl font-bold text-white">Pro AI</h3>
            <p className="text-xs text-[#A1A09A] mt-1 min-h-[36px]">
              Advanced AI schedule optimization, exam generator & private focus rooms.
            </p>

            <div className="my-6">
              <div className="flex items-baseline gap-2 flex-wrap">
                {/* ₹1,499/year matches PLAN_CONFIG.pro.amount — exactly what
                    the Razorpay checkout modal charges for this plan. */}
                <span className="text-4xl font-serif font-black text-white">
                  ₹1,499
                </span>
                <span className="text-xs text-[#A1A09A]">
                  /year
                </span>
              </div>
              <span className="text-xs text-[#A1A09A] block mt-1.5 font-medium">
                Supercharge your productivity with advanced AI features &amp; unlimited private rooms
              </span>
            </div>

            <ul className="space-y-3.5 border-t border-white/10 pt-6 text-xs text-[#E6E4DF]">
              <li className="flex items-center gap-2.5 font-semibold text-white">
                <Check className="w-4 h-4 text-white shrink-0" />
                <span>Everything in Plus included</span>
              </li>
              <li className="flex items-center justify-between gap-2.5">
                <div className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-white shrink-0" />
                  <span>Advanced AI Study Analytics & Trends</span>
                </div>
                <span className="text-[9px] font-bold uppercase px-2 py-0.5 rounded-full bg-white/10 text-white/80 border border-white/20 shrink-0">
                  Building Next
                </span>
              </li>
              <li className="flex items-center justify-between gap-2.5">
                <div className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-white shrink-0" />
                  <span>AI-Driven Schedule Optimization</span>
                </div>
                <span className="text-[9px] font-bold uppercase px-2 py-0.5 rounded-full bg-white/10 text-white/80 border border-white/20 shrink-0">
                  Building Next
                </span>
              </li>
              <li className="flex items-center justify-between gap-2.5">
                <div className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-white shrink-0" />
                  <span>AI Task Breakdown & Exam Insights</span>
                </div>
                <span className="text-[9px] font-bold uppercase px-2 py-0.5 rounded-full bg-white/10 text-white/80 border border-white/20 shrink-0">
                  Building Next
                </span>
              </li>
              <li className="flex items-center gap-2.5">
                <Check className="w-4 h-4 text-white shrink-0" />
                <span>Unlimited Private Focus Rooms & Priority Support</span>
              </li>
            </ul>

            <div className="mt-4 pt-3 border-t border-white/10 text-[11px] text-[#A1A09A]/80 italic">
              * Note: AI Analysis & Schedule features are actively being built for our next release. All other Plus & Pro room/timer features are 100% live now.
            </div>
          </div>

          <button
            onClick={() => handleSelectPlan('pro', 'StudyAlone Pro AI')}
            className="w-full mt-8 py-3.5 px-4 rounded-xl bg-white hover:bg-neutral-200 text-[#191918] font-bold text-xs transition-colors flex items-center justify-center gap-2 shadow-sm cursor-pointer"
          >
            <span>Upgrade to Pro AI</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Guarantee Note */}
      <div className="mt-8 flex items-center justify-center gap-2 opacity-80 text-xs text-[#666560]">
        <ShieldCheck className="w-4 h-4 text-emerald-600" />
        <span>14-day money-back guarantee. No questions asked.</span>
      </div>
    </section>
  );
}
