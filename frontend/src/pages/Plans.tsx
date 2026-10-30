import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Check, Sparkles, Zap, ShieldCheck, ArrowRight, X, ArrowLeft, Star, Crown } from 'lucide-react';
import { toast } from 'sonner';
import { CLOUDINARY_ASSETS } from '../constants/cloudinaryAssets';
import { useAuth } from '@/context/AuthContext';
import { EmailVerificationModal } from '@/components/auth/EmailVerificationModal';
import { RazorpayCheckout } from '@/components/billing/RazorpayCheckout';
import { SEOHead } from '@/components/seo/SEOHead';
import api from '@/services/api';

export function Plans() {
  const [isUpgrading, setIsUpgrading] = useState(false);
  const [isCancelling, setIsCancelling] = useState(false);
  const [showVerifyModal, setShowVerifyModal] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [paymentPlan, setPaymentPlan] = useState<'plus' | 'pro' | 'lifetime'>('pro');
  const [pendingAction, setPendingAction] = useState<'claim_plus' | 'pay_pro' | 'pay_lifetime' | null>(null);

  const navigate = useNavigate();
  const { user, isAuthenticated, refreshUser } = useAuth();

  const currentPlan = user?.subscription?.plan || 'free';
  const isEmailVerified = Boolean(user?.emailVerified);

  const handleCancelSubscription = async () => {
    if (!window.confirm('Are you sure you want to cancel your subscription? Your benefits will remain active until the end of the current billing cycle.')) {
      return;
    }

    try {
      setIsCancelling(true);
      const res = await api.post('/subscription/cancel');
      await refreshUser();
      toast.success(res.data.message || 'Subscription will be canceled at period end.');
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to cancel subscription.');
    } finally {
      setIsCancelling(false);
    }
  };

  const handleSelectPlan = async (planKey: 'free' | 'plus' | 'pro' | 'lifetime', planName: string) => {
    if (!isAuthenticated) {
      toast.success(`Selected ${planName}!`, {
        description: 'Please sign in or create an account to proceed.',
      });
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
        setIsUpgrading(true);
        const res = await api.post('/subscription/upgrade', { plan: 'free' });
        await refreshUser();
        toast.success(res.data.message || 'Switched to Free plan.');
      } catch (err: any) {
        toast.error(err.response?.data?.message || 'Failed to update plan');
      } finally {
        setIsUpgrading(false);
      }
      return;
    }

    // Claim 1-Year Free Plus Early Bird
    if (planKey === 'plus') {
      if (!isEmailVerified) {
        setPendingAction('claim_plus');
        setShowVerifyModal(true);
        return;
      }

      try {
        setIsUpgrading(true);
        const res = await api.post('/subscription/upgrade', { plan: 'plus' });
        await refreshUser();
        toast.success(res.data.message || '1 Year of Plus activated for free!');
      } catch (err: any) {
        const msg = err.response?.data?.message || 'Failed to claim Plus';
        if (msg.toLowerCase().includes('verify your email')) {
          setPendingAction('claim_plus');
          setShowVerifyModal(true);
        } else {
          toast.error(msg);
        }
      } finally {
        setIsUpgrading(false);
      }
      return;
    }

    // Paid Plans (Pro or Lifetime) -> Require verified email first, then open Razorpay
    if (planKey === 'pro' || planKey === 'lifetime') {
      if (!isEmailVerified) {
        setPendingAction(planKey === 'pro' ? 'pay_pro' : 'pay_lifetime');
        setShowVerifyModal(true);
        return;
      }

      // Email is verified -> open Razorpay payment checkout
      setPaymentPlan(planKey);
      setShowPaymentModal(true);
    }
  };

  const handleVerificationSuccess = async () => {
    if (pendingAction === 'claim_plus') {
      try {
        setIsUpgrading(true);
        const res = await api.post('/subscription/upgrade', { plan: 'plus' });
        await refreshUser();
        toast.success(res.data.message || 'Email verified & 1 Year of Plus activated!');
      } catch {
        toast.info('Email verified! Click Claim to activate your Plus membership.');
      } finally {
        setIsUpgrading(false);
        setPendingAction(null);
      }
    } else if (pendingAction === 'pay_pro') {
      setPendingAction(null);
      setPaymentPlan('pro');
      setShowPaymentModal(true);
    } else if (pendingAction === 'pay_lifetime') {
      setPendingAction(null);
      setPaymentPlan('lifetime');
      setShowPaymentModal(true);
    }
  };

  return (
    <div className="min-h-screen w-full max-w-full overflow-x-hidden bg-[#F8FAFC] text-[#191918] selection:bg-indigo-100 selection:text-indigo-900 font-sans flex flex-col justify-between">
      <SEOHead
        title="StudyAlone Pricing — Free Forever & Scholar Plans"
        description="Start studying for free with unlimited timers and public focus rooms. Unlock AI study companions and private study rooms from $1.99/mo."
        canonicalUrl="https://studyalone.app/plans"
      />
      {/* Navigation Header */}
      <header className="w-full px-3 sm:px-6 md:px-12 py-3 sm:py-4 flex items-center justify-between z-10 shrink-0 border-b border-[#E6E4DF] bg-white/80 backdrop-blur-md sticky top-0 max-w-full">
        <Link to="/" className="flex items-center gap-2 sm:gap-3 group shrink min-w-0">
          <img
            src={CLOUDINARY_ASSETS.iconDark}
            alt="StudyAlone Logo"
            className="h-7 w-7 sm:h-8 sm:w-8 object-contain transition-transform group-hover:scale-105 duration-300 shrink-0"
          />
          <div className="flex items-center gap-1.5 sm:gap-2 truncate">
            <span className="font-serif text-lg sm:text-2xl font-bold tracking-tight text-[#191918] truncate">
              StudyAlone
            </span>
            <span className="bg-[#191918] text-amber-400 text-[9px] sm:text-[10px] font-extrabold uppercase px-1.5 sm:px-2 py-0.5 rounded-full tracking-wider shrink-0">
              PLUS
            </span>
          </div>
        </Link>

        <div className="flex items-center gap-1.5 sm:gap-4 shrink-0">
          {isAuthenticated ? (
            <Link
              to="/dashboard"
              className="text-xs font-semibold bg-[#191918] text-white hover:bg-[#333330] transition-colors px-3 sm:px-4 py-1.5 sm:py-2 rounded-xl shadow-sm"
            >
              Dashboard
            </Link>
          ) : (
            <>
              <Link
                to="/login"
                className="text-[11px] sm:text-xs font-medium text-[#666560] hover:text-[#191918] transition-colors px-2 sm:px-3 py-1 sm:py-1.5 rounded-lg hover:bg-[#F4F4F0]"
              >
                Sign In
              </Link>
              <Link
                to="/register"
                className="text-[11px] sm:text-xs font-medium bg-[#191918] text-white hover:bg-[#333330] transition-colors px-2.5 sm:px-4 py-1.5 sm:py-2 rounded-xl shadow-sm"
              >
                Register
              </Link>
            </>
          )}
          <Link
            to="/"
            className="text-[#75736C] hover:text-[#191918] p-1 sm:p-2 rounded-full hover:bg-[#EFECE6] transition-colors"
            title="Return to Home"
          >
            <X className="h-4 w-4 sm:h-5 sm:w-5" />
          </Link>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="w-full max-w-7xl mx-auto px-3.5 sm:px-8 md:px-12 py-8 sm:py-16 flex-1 min-w-0">
        {/* Back Link */}
        <div className="mb-8">
          <button
            onClick={() => navigate(-1)}
            className="inline-flex items-center gap-2 text-xs font-medium text-[#666560] hover:text-[#191918] transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back</span>
          </button>
        </div>

        {/* Hero Banner */}
        <div className="text-center max-w-3xl mx-auto mb-12 sm:mb-16">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#EFECE6] border border-[#E0DDD5] text-[#191918] text-xs font-semibold uppercase tracking-wider mb-4 shadow-sm">
            <span>StudyAlone Membership Plans</span>
          </div>

          <h1 className="font-serif text-3xl sm:text-5xl lg:text-6xl font-normal tracking-tight text-[#191918]">
            Eliminate Noise. Amplify Results.
          </h1>
          <p className="font-serif italic text-base sm:text-xl text-[#666560] mt-4">
            Supercharge your study workflow with AI exam planners, custom focus scenes & unlimited private rooms.
          </p>

          {/* Billing note: Plus and Pro are annual-only, Lifetime is a one-time
              payment — there is no monthly SKU on the backend (see
              backend/src/controllers/razorpayController.js PLAN_CONFIG), so
              this page shows exactly the amounts that will actually be
              charged rather than a Monthly/Yearly toggle with no effect on
              the real checkout. */}
          <div className="mt-8 inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white border border-[#E6E4DF] shadow-sm text-xs font-medium text-[#666560]">
            <span>Annual billing</span>
            <span className="text-[10px] font-semibold bg-emerald-500/20 text-emerald-700 px-2 py-0.5 rounded-full">
              Save 35% vs monthly
            </span>
          </div>

          {/* 1-Year Free Promotional Banner */}
          <div className="mt-8 max-w-2xl mx-auto bg-white border border-[#E6E4DF] rounded-2xl p-4 sm:p-5 flex items-center gap-4 text-left shadow-sm">
            <div className="w-11 h-11 rounded-xl bg-[#191918]/5 text-[#191918] flex items-center justify-center shrink-0 border border-[#191918]/10">
              <Sparkles className="w-5 h-5 text-[#191918]" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-xs font-bold uppercase tracking-wider text-[#191918]">
                  Early Bird Special
                </span>
                <span className="bg-[#191918] text-white text-[10px] font-extrabold px-2.5 py-0.5 rounded-full uppercase tracking-wide">
                  100% Free Plus for 1 Year
                </span>
                <span className="bg-[#F4F4F0] text-[#666560] border border-[#E6E4DF] text-[10px] font-bold px-2 py-0.5 rounded-full uppercase">
                  Valid Till Dec 25, 2026 Only
                </span>
              </div>
              <p className="text-xs text-[#55534E] mt-1.5 leading-relaxed">
                StudyAlone Plus is <strong>100% free for 1 full year</strong> when you register or claim! Offer is strictly valid for accounts registered on or before <strong>December 25, 2026</strong>. Zero credit card required!
              </p>
            </div>
          </div>

          {/* Active Subscription Status Banner */}
          {user?.subscription && (
            <div className="mt-6 max-w-3xl mx-auto bg-white border border-[#E6E4DF] rounded-2xl p-5 shadow-sm text-left flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-xs font-semibold text-[#666560] uppercase tracking-wider">Active Tier:</span>
                  <span className="px-2 py-0.5 rounded-full text-xs font-bold uppercase bg-indigo-500/10 text-indigo-700 border border-indigo-500/20">
                    {user.subscription.plan || 'Free'}
                  </span>
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold capitalize ${
                    user.subscription.status === 'active' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-amber-50 text-amber-700 border border-amber-200'
                  }`}>
                    {user.subscription.status || 'Active'}
                  </span>
                </div>
                {user.subscription.currentPeriodEnd && user.subscription.plan !== 'lifetime' && (
                  <p className="text-xs text-[#666560]">
                    Current billing period ends: <strong>{new Date(user.subscription.currentPeriodEnd).toLocaleDateString(undefined, { dateStyle: 'long' })}</strong>
                  </p>
                )}
                {user.subscription.plan === 'lifetime' && (
                  <p className="text-xs text-[#666560]">
                    <strong>Lifetime Membership</strong>: Active indefinitely with no renewal fees.
                  </p>
                )}
                {user.subscription.cancelAtPeriodEnd && (
                  <p className="text-xs text-amber-700 font-medium">
                    Scheduled for cancellation at the end of current period.
                  </p>
                )}
              </div>

              {user.subscription.plan !== 'free' && user.subscription.plan !== 'lifetime' && !user.subscription.cancelAtPeriodEnd && (
                <button
                  type="button"
                  onClick={handleCancelSubscription}
                  disabled={isCancelling}
                  className="px-3.5 py-1.5 rounded-xl border border-red-200 bg-red-50 hover:bg-red-100 text-red-600 text-xs font-semibold transition-colors cursor-pointer shrink-0"
                >
                  {isCancelling ? 'Processing...' : 'Cancel at Period End'}
                </button>
              )}
            </div>
          )}
        </div>

        {/* Pricing Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6 max-w-7xl mx-auto mb-12">
          {/* Card 1: Free */}
          <div className={`bg-white border rounded-[28px] p-6 sm:p-8 flex flex-col justify-between shadow-[0_4px_20px_rgba(0,0,0,0.03)] hover:shadow-[0_12px_36px_rgba(0,0,0,0.07)] transition-all duration-300 hover:-translate-y-1 ${currentPlan === 'free' ? 'border-neutral-800 ring-2 ring-neutral-800' : 'border-[#E6E4DF]'}`}>
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-[#666560] text-xs font-semibold uppercase tracking-wider">
                  Free Plan
                </span>
                {currentPlan === 'free' && (
                  <span className="bg-neutral-200 text-neutral-800 text-[10px] font-bold px-2 py-0.5 rounded-full">
                    Your Current Plan
                  </span>
                )}
              </div>
              <h2 className="font-serif text-2xl font-bold text-[#191918]">StudyAlone Free</h2>
              <p className="text-xs text-[#666560] mt-1 min-h-[36px]">
                Essential focus timers & public study rooms for everyday productivity.
              </p>

              <div className="my-6">
                <span className="text-4xl font-serif font-normal text-[#191918]">₹0</span>
                <span className="text-xs text-[#9C9A92] ml-1">/ forever</span>
              </div>

              <ul className="space-y-3.5 border-t border-[#F0EEE9] pt-6 text-xs text-[#33322E]">
                <li className="flex items-center justify-between gap-2.5">
                  <div className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>Active tasks (up to 20)</span>
                  </div>
                  <Link to="/tasks" className="text-[10px] text-neutral-500 hover:text-neutral-900 underline">
                    Tasks →
                  </Link>
                </li>
                <li className="flex items-center justify-between gap-2.5">
                  <div className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>Notes (up to 10) & 30d history</span>
                  </div>
                  <Link to="/notes" className="text-[10px] text-neutral-500 hover:text-neutral-900 underline">
                    Notes →
                  </Link>
                </li>
                <li className="flex items-center justify-between gap-2.5">
                  <div className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>Standard Pomodoro & Stopwatch</span>
                  </div>
                  <Link to="/dashboard" className="text-[10px] text-neutral-500 hover:text-neutral-900 underline">
                    Timer →
                  </Link>
                </li>
                <li className="flex items-center justify-between gap-2.5">
                  <div className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>Public Focus Rooms</span>
                  </div>
                  <Link to="/rooms" className="text-[10px] text-neutral-500 hover:text-neutral-900 underline">
                    Rooms →
                  </Link>
                </li>
                <li className="flex items-center justify-between gap-2.5">
                  <div className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>Gamification & Badges</span>
                  </div>
                  <Link to="/progression" className="text-[10px] text-neutral-500 hover:text-neutral-900 underline">
                    Roadmap →
                  </Link>
                </li>
              </ul>
            </div>

            <button
              onClick={() => handleSelectPlan('free', 'StudyAlone Free')}
              disabled={currentPlan === 'free' || isUpgrading}
              className={`w-full mt-8 py-3 px-4 rounded-xl border text-xs font-medium transition-colors ${
                currentPlan === 'free'
                  ? 'bg-neutral-100 text-neutral-400 border-neutral-200 cursor-default'
                  : 'border-[#E6E4DF] text-[#191918] hover:bg-[#F4F4F0] cursor-pointer'
              }`}
            >
              {currentPlan === 'free' ? 'Current Plan' : 'Downgrade to Free'}
            </button>
          </div>

          {/* Card 2: StudyAlone Plus (Executive White & Black Focus) */}
          <div className={`bg-white border-2 rounded-[28px] p-6 sm:p-8 flex flex-col justify-between shadow-[0_8px_30px_rgba(0,0,0,0.06)] hover:shadow-[0_16px_40px_rgba(0,0,0,0.12)] transition-all duration-300 hover:-translate-y-1 relative ${currentPlan === 'plus' ? 'border-[#191918] ring-2 ring-[#191918]' : 'border-[#191918]'}`}>
            <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 px-3.5 py-1 rounded-full bg-[#191918] text-white text-[11px] font-bold uppercase tracking-wider flex items-center gap-1 shadow-sm">
              <Sparkles className="w-3 h-3 fill-current" />
              <span>Best Value</span>
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <div className="text-[#191918] text-xs font-semibold uppercase tracking-wider flex items-center gap-1.5">
                  <span>StudyAlone Plus</span>
                  <span className="bg-neutral-100 text-[#191918] border border-neutral-200 text-[10px] px-1.5 py-0.5 rounded-md font-bold">PLUS</span>
                </div>
                {currentPlan === 'plus' && (
                  <span className="bg-neutral-100 text-[#191918] border border-neutral-200 text-[10px] font-bold px-2 py-0.5 rounded-full">
                    Your Current Plan
                  </span>
                )}
              </div>
              <h2 className="font-serif text-2xl font-bold text-[#191918]">Plus Scholar</h2>
              <p className="text-xs text-[#666560] mt-1 min-h-[36px]">
                Unlimited tasks, custom study scenes & ad-free immersion.
              </p>

              <div className="my-6">
                <div className="flex items-baseline gap-2 flex-wrap">
                  {/* ₹799/year matches PLAN_CONFIG.plus.amount (79900 paise)
                      in backend/src/controllers/razorpayController.js — this
                      is the real price a user would pay outside the early
                      bird window, not a placeholder. */}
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
                <li className="flex items-center justify-between gap-2.5 font-semibold text-[#191918]">
                  <div className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-[#191918] shrink-0" />
                    <span>Unlimited tags, tasks & notes</span>
                  </div>
                  <Link to="/tasks" className="text-[10px] text-[#666560] hover:text-[#191918] underline font-normal">
                    Tasks →
                  </Link>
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
              disabled={currentPlan === 'plus' || isUpgrading}
              className={`w-full mt-8 py-3.5 px-4 rounded-xl font-bold text-xs transition-all flex items-center justify-center gap-2 shadow-sm ${
                currentPlan === 'plus'
                  ? 'bg-neutral-100 text-neutral-400 border border-neutral-200 cursor-default'
                  : 'bg-[#191918] hover:bg-[#333330] text-white cursor-pointer'
              }`}
            >
              <span>{currentPlan === 'plus' ? 'Plus Active (Free Access)' : 'Claim Free 1-Year Plus'}</span>
              {currentPlan !== 'plus' && <ArrowRight className="w-4 h-4" />}
            </button>
          </div>

          {/* Card 3: StudyAlone Pro AI (Executive Dark Theme) */}
          <div className={`bg-[#191918] text-white rounded-[28px] p-6 sm:p-8 flex flex-col justify-between shadow-[0_16px_40px_rgba(0,0,0,0.18)] relative hover:-translate-y-1.5 transition-all duration-300 border ${currentPlan === 'pro' ? 'border-white ring-2 ring-white/60' : 'border-white/10'}`}>
            <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 px-3.5 py-1 rounded-full bg-white text-[#191918] text-[11px] font-bold uppercase tracking-wider flex items-center gap-1 shadow-sm">
              <Zap className="w-3 h-3 fill-current" />
              <span>AI Supercharged</span>
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <div className="text-white/80 text-xs font-semibold uppercase tracking-wider flex items-center gap-1">
                  <span>StudyAlone Pro</span>
                  <Star className="w-3.5 h-3.5 text-white fill-white" />
                </div>
                {currentPlan === 'pro' && (
                  <span className="bg-white/20 text-white text-[10px] font-bold px-2 py-0.5 rounded-full border border-white/20">
                    Your Current Plan
                  </span>
                )}
              </div>
              <h2 className="font-serif text-2xl font-bold text-white">Pro AI</h2>
              <p className="text-xs text-[#A1A09A] mt-1 min-h-[36px]">
                Advanced AI schedule optimization, exam generator & private focus rooms.
              </p>

              <div className="my-6">
                <div className="flex items-baseline gap-2 flex-wrap">
                  {/* ₹1,499/year matches PLAN_CONFIG.pro.amount (149900 paise)
                      — this is exactly what the Razorpay checkout modal
                      charges when this card's button is clicked. */}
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
                <li className="flex items-center justify-between gap-2.5">
                  <div className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-white shrink-0" />
                    <span>Unlimited Private Focus Rooms</span>
                  </div>
                  <Link to="/rooms" className="text-[10px] text-white/70 hover:text-white underline font-normal">
                    Rooms →
                  </Link>
                </li>
              </ul>

              <div className="mt-4 pt-3 border-t border-white/10 text-[11px] text-[#A1A09A]/80 italic">
                * Note: AI Analysis & Schedule features are actively being built for our next release. All other Plus & Pro room/timer features are 100% live now.
              </div>
            </div>

            <button
              onClick={() => handleSelectPlan('pro', 'StudyAlone Pro AI')}
              disabled={currentPlan === 'pro' || isUpgrading}
              className={`w-full mt-8 py-3.5 px-4 rounded-xl font-bold text-xs transition-all flex items-center justify-center gap-2 shadow-sm ${
                currentPlan === 'pro'
                  ? 'bg-neutral-800 text-neutral-400 border border-white/10 cursor-default'
                  : 'bg-white hover:bg-neutral-200 text-[#191918] cursor-pointer'
              }`}
            >
              <span>{currentPlan === 'pro' ? 'Pro AI Active' : 'Upgrade to Pro AI'}</span>
              {currentPlan !== 'pro' && <ArrowRight className="w-4 h-4" />}
            </button>
          </div>

          {/* Card 4: StudyAlone Lifetime (Midnight Obsidian Theme) */}
          <div className={`bg-[#111118] text-white rounded-[28px] p-6 sm:p-8 flex flex-col justify-between shadow-[0_16px_40px_rgba(0,0,0,0.25)] relative hover:-translate-y-1.5 transition-all duration-300 border ${currentPlan === 'lifetime' ? 'border-white ring-2 ring-white/60' : 'border-white/10'}`}>
            <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 px-3.5 py-1 rounded-full bg-white/10 text-white border border-white/20 text-[11px] font-bold uppercase tracking-wider flex items-center gap-1 shadow-sm backdrop-blur-sm">
              <Crown className="w-3 h-3 fill-current" />
              <span>One-Time Pass</span>
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <div className="text-white/80 text-xs font-semibold uppercase tracking-wider flex items-center gap-1">
                  <span>StudyAlone Lifetime</span>
                  <Crown className="w-3.5 h-3.5 text-white/80" />
                </div>
                {currentPlan === 'lifetime' && (
                  <span className="bg-white/20 text-white text-[10px] font-bold px-2 py-0.5 rounded-full border border-white/20">
                    Your Current Plan
                  </span>
                )}
              </div>
              <h2 className="font-serif text-2xl font-bold text-white">Lifetime Access</h2>
              <p className="text-xs text-[#A1A09A] mt-1 min-h-[36px]">
                One payment for permanent access to all Pro features and upcoming tools forever.
              </p>

              <div className="my-6">
                <div className="flex items-baseline gap-2 flex-wrap">
                  <span className="text-4xl font-serif font-black text-white">
                    ₹2,999
                  </span>
                  <span className="text-xs text-[#A1A09A] font-medium">
                    / one-time payment
                  </span>
                </div>
                <span className="text-xs text-[#A1A09A] block mt-1.5 font-medium">
                  Zero recurring fees • Full access forever
                </span>
              </div>

              <ul className="space-y-3.5 border-t border-white/10 pt-6 text-xs text-[#E6E4DF]">
                <li className="flex items-center gap-2.5 font-semibold text-white">
                  <Check className="w-4 h-4 text-white shrink-0" />
                  <span>Everything in Pro included forever</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Check className="w-4 h-4 text-white shrink-0" />
                  <span>Permanent access with zero renewals</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Check className="w-4 h-4 text-white shrink-0" />
                  <span>Exclusive Founding Member profile badge</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Check className="w-4 h-4 text-white shrink-0" />
                  <span>All future premium feature updates</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Check className="w-4 h-4 text-white shrink-0" />
                  <span>Priority 24/7 dedicated support</span>
                </li>
              </ul>

              <div className="mt-4 pt-3 border-t border-white/10 text-[11px] text-[#A1A09A]/80 italic">
                * Note: AI Analysis & Schedule features are actively being built for our next release. All other Plus & Pro room/timer features are 100% live now.
              </div>
            </div>

            <button
              onClick={() => handleSelectPlan('lifetime', 'StudyAlone Lifetime Membership')}
              disabled={currentPlan === 'lifetime' || isUpgrading}
              className={`w-full mt-8 py-3.5 px-4 rounded-xl font-bold text-xs transition-all flex items-center justify-center gap-2 shadow-sm ${
                currentPlan === 'lifetime'
                  ? 'bg-neutral-800 text-neutral-400 border border-white/10 cursor-default'
                  : 'bg-white hover:bg-neutral-200 text-[#191918] cursor-pointer'
              }`}
            >
              <span>{currentPlan === 'lifetime' ? 'Lifetime Active' : 'Get Lifetime Access'}</span>
              {currentPlan !== 'lifetime' && <ArrowRight className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Guarantee Section */}
        <div className="w-full max-w-2xl mx-auto flex items-center justify-center gap-2 opacity-80 text-xs text-[#666560]">
          <ShieldCheck className="w-4 h-4 text-emerald-600" />
          <span>14-day money-back guarantee. No questions asked.</span>
        </div>
      </main>

      {/* Footer */}
      <footer className="w-full px-6 sm:px-12 py-6 text-center text-[11px] text-[#9C9A92] border-t border-[#E6E4DF] bg-white">
        By selecting a plan, you agree to StudyAlone’s{' '}
        <Link to="/terms-of-service" className="underline hover:text-[#191918] transition-colors">
          Terms of Service
        </Link>{' '}
        and{' '}
        <Link to="/privacy-policy" className="underline hover:text-[#191918] transition-colors">
          Privacy Policy
        </Link>
        .
      </footer>

      {/* Email Verification Modal */}
      <EmailVerificationModal
        isOpen={showVerifyModal}
        onClose={() => {
          setShowVerifyModal(false);
          setPendingAction(null);
        }}
        onVerified={handleVerificationSuccess}
        customTitle={
          pendingAction === 'claim_plus'
            ? 'Verify to Claim 1-Year Plus'
            : 'Verify Email to Proceed'
        }
        customSubtitle={
          pendingAction === 'claim_plus'
            ? undefined
            : 'Please verify your email address before continuing with payment.'
        }
      />

      {/* Razorpay Payment Checkout Modal */}
      <RazorpayCheckout
        isOpen={showPaymentModal}
        onClose={() => setShowPaymentModal(false)}
        defaultPlan={paymentPlan}
        onSuccess={() => {
          setShowPaymentModal(false);
          refreshUser();
        }}
      />
    </div>
  );
}
