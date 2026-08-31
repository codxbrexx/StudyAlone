import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Check, Sparkles, Zap, ShieldCheck, ArrowRight, X, ArrowLeft, Star, Infinity as InfinityIcon } from 'lucide-react';
import { toast } from 'sonner';
import { CLOUDINARY_ASSETS } from '../constants/cloudinaryAssets';

export function Plans() {
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'yearly'>('yearly');
  const navigate = useNavigate();

  const handleSelectPlan = (planName: string) => {
    toast.success(`Selected ${planName} Plan!`, {
      description: 'Please sign in or create an account to activate your subscription.',
    });
    navigate('/register');
  };

  return (
    <div className="min-h-screen w-full bg-[#FAF9F5] text-[#191918] selection:bg-indigo-100 selection:text-indigo-900 font-sans flex flex-col justify-between">
      {/* Navigation Header */}
      <header className="w-full px-6 sm:px-12 py-4 flex items-center justify-between z-10 shrink-0 border-b border-[#E6E4DF] bg-white/80 backdrop-blur-md sticky top-0">
        <Link to="/" className="flex items-center gap-3 group">
          <img
            src={CLOUDINARY_ASSETS.iconDark}
            alt="DeepStudy Logo"
            className="h-8 w-8 object-contain transition-transform group-hover:scale-105 duration-300"
          />
          <div className="flex items-center gap-2">
            <span className="font-serif text-2xl font-bold tracking-tight text-[#191918]">
              DeepStudy
            </span>
            <span className="bg-[#191918] text-amber-400 text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full tracking-wider">
              PLUS
            </span>
          </div>
        </Link>

        <div className="flex items-center gap-3 sm:gap-4">
          <Link
            to="/login"
            className="text-xs font-medium text-[#666560] hover:text-[#191918] transition-colors px-3 py-1.5 rounded-lg hover:bg-[#F4F4F0]"
          >
            Sign In
          </Link>
          <Link
            to="/register"
            className="text-xs font-medium bg-[#191918] text-white hover:bg-[#333330] transition-colors px-4 py-2 rounded-xl shadow-sm"
          >
            Register
          </Link>
          <Link
            to="/"
            className="text-[#75736C] hover:text-[#191918] p-2 rounded-full hover:bg-[#EFECE6] transition-colors"
            title="Return to Home"
          >
            <X className="h-5 w-5" />
          </Link>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="w-full max-w-7xl mx-auto px-6 sm:px-12 py-12 sm:py-16 flex-1">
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
            <span>DeepStudy Membership Plans</span>
          </div>

          <h1 className="font-serif text-3xl sm:text-5xl lg:text-6xl font-normal tracking-tight text-[#191918]">
            Eliminate Noise. Amplify Results.
          </h1>
          <p className="font-serif italic text-base sm:text-xl text-[#666560] mt-4">
            Supercharge your study workflow with AI exam planners, custom focus scenes & unlimited private rooms.
          </p>

          {/* Billing Switch */}
          <div className="mt-8 inline-flex items-center gap-3 p-1.5 rounded-full bg-white border border-[#E6E4DF] shadow-sm">
            <button
              onClick={() => setBillingCycle('monthly')}
              className={`px-5 py-2 rounded-full text-xs font-medium transition-all ${
                billingCycle === 'monthly'
                  ? 'bg-[#191918] text-white shadow-sm'
                  : 'text-[#666560] hover:text-[#191918]'
              }`}
            >
              Monthly Billing
            </button>
            <button
              onClick={() => setBillingCycle('yearly')}
              className={`px-5 py-2 rounded-full text-xs font-medium transition-all flex items-center gap-1.5 ${
                billingCycle === 'yearly'
                  ? 'bg-[#191918] text-white shadow-sm'
                  : 'text-[#666560] hover:text-[#191918]'
              }`}
            >
              <span>Annual Billing</span>
              <span className="text-[10px] font-semibold bg-emerald-500/20 text-emerald-700 px-2 py-0.5 rounded-full">
                Save 35%
              </span>
            </button>
          </div>
        </div>

        {/* Pricing Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8 items-stretch max-w-6xl mx-auto mb-12">
          {/* Card 1: Free */}
          <div className="bg-white border border-[#E6E4DF] rounded-[28px] p-6 sm:p-8 flex flex-col justify-between shadow-[0_4px_20px_rgba(0,0,0,0.03)] hover:shadow-[0_12px_36px_rgba(0,0,0,0.07)] transition-all duration-300 hover:-translate-y-1">
            <div>
              <div className="text-[#666560] text-xs font-semibold uppercase tracking-wider mb-2">
                Free Plan
              </div>
              <h2 className="font-serif text-2xl font-bold text-[#191918]">DeepStudy Free</h2>
              <p className="text-xs text-[#666560] mt-1 min-h-[36px]">
                Essential focus timers & public study rooms for everyday productivity.
              </p>

              <div className="my-6">
                <span className="text-4xl font-serif font-normal text-[#191918]">$0</span>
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
              onClick={() => handleSelectPlan('DeepStudy Free')}
              className="w-full mt-8 py-3 px-4 rounded-xl border border-[#E6E4DF] text-[#191918] font-medium text-xs hover:bg-[#F4F4F0] transition-colors"
            >
              Continue with Free
            </button>
          </div>

          {/* Card 2: DeepStudy Plus (Light Yellow Theme) */}
          <div className="bg-[#FFFDF5] border-2 border-amber-300 rounded-[28px] p-6 sm:p-8 flex flex-col justify-between shadow-[0_8px_28px_rgba(251,191,36,0.15)] hover:shadow-[0_16px_40px_rgba(251,191,36,0.25)] transition-all duration-300 hover:-translate-y-1 relative">
            <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 px-3.5 py-1 rounded-full bg-amber-400 text-amber-950 text-[11px] font-bold uppercase tracking-wider flex items-center gap-1 shadow-sm">
              <Sparkles className="w-3 h-3 fill-current" />
              <span>Best Value</span>
            </div>

            <div>
              <div className="text-amber-800 text-xs font-semibold uppercase tracking-wider mb-2 flex items-center gap-1">
                <span>DeepStudy Plus</span>
                <span className="bg-amber-200/80 text-amber-900 text-[10px] px-1.5 py-0.5 rounded-full font-bold">PLUS</span>
              </div>
              <h2 className="font-serif text-2xl font-bold text-amber-950">Plus Scholar</h2>
              <p className="text-xs text-amber-900/70 mt-1 min-h-[36px]">
                Unlimited tasks, custom study scenes & ad-free immersion.
              </p>

              <div className="my-6 flex items-baseline">
                <span className="text-4xl font-serif font-normal text-amber-950">
                  ${billingCycle === 'yearly' ? '9.99' : '1.99'}
                </span>
                <span className="text-xs text-amber-900/60 ml-1.5">
                  / {billingCycle === 'yearly' ? 'year' : 'month'}
                </span>
              </div>

              <ul className="space-y-3.5 border-t border-amber-200/60 pt-6 text-xs text-amber-950">
                <li className="flex items-center gap-2.5 font-semibold text-amber-900">
                  <Check className="w-4 h-4 text-amber-600 shrink-0" />
                  <span>Unlimited tags, tasks & notes</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Check className="w-4 h-4 text-amber-600 shrink-0" />
                  <span>All Ambient Soundscapes & Music</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Check className="w-4 h-4 text-amber-600 shrink-0" />
                  <span>Personalized Study Scenes</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Check className="w-4 h-4 text-amber-600 shrink-0" />
                  <span>Unlimited Study History (No Expiration)</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Check className="w-4 h-4 text-amber-600 shrink-0" />
                  <span>Ad-Free & Plus Profile Badge</span>
                </li>
              </ul>
            </div>

            <button
              onClick={() => handleSelectPlan('DeepStudy Plus')}
              className="w-full mt-8 py-3.5 px-4 rounded-xl bg-amber-400 hover:bg-amber-300 text-amber-950 font-bold text-xs transition-colors flex items-center justify-center gap-2 shadow-sm"
            >
              <span>Get DeepStudy Plus</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          {/* Card 3: DeepStudy Premium AI (Orange Theme) */}
          <div className="bg-[#191918] text-white rounded-[28px] p-6 sm:p-8 flex flex-col justify-between shadow-[0_16px_40px_rgba(249,115,22,0.15)] relative hover:-translate-y-1.5 transition-all duration-300 border border-orange-500/30">
            <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 px-3.5 py-1 rounded-full bg-orange-500 text-white text-[11px] font-bold uppercase tracking-wider flex items-center gap-1 shadow-sm">
              <Zap className="w-3 h-3 fill-current" />
              <span>AI Supercharged</span>
            </div>

            <div>
              <div className="text-orange-400 text-xs font-semibold uppercase tracking-wider mb-2 flex items-center gap-1">
                <span>DeepStudy Premium</span>
                <Star className="w-3.5 h-3.5 text-orange-400 fill-orange-400" />
              </div>
              <h2 className="font-serif text-2xl font-bold text-white">Premium AI</h2>
              <p className="text-xs text-[#A1A09A] mt-1 min-h-[36px]">
                Advanced AI schedule optimization, exam generator & private focus rooms.
              </p>

              <div className="my-6 flex items-baseline">
                <span className="text-4xl font-serif font-normal text-white">
                  ${billingCycle === 'yearly' ? '19.99' : '3.99'}
                </span>
                <span className="text-xs text-[#A1A09A] ml-1.5">
                  / {billingCycle === 'yearly' ? 'year' : 'month'}
                </span>
              </div>

              <ul className="space-y-3.5 border-t border-[#333330] pt-6 text-xs text-[#E6E4DF]">
                <li className="flex items-center gap-2.5 font-semibold text-orange-400">
                  <Check className="w-4 h-4 text-orange-400 shrink-0" />
                  <span>Everything in Plus included</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Check className="w-4 h-4 text-orange-400 shrink-0" />
                  <span>Advanced AI Study Analytics & Trends</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Check className="w-4 h-4 text-orange-400 shrink-0" />
                  <span>AI-Driven Schedule Optimization</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Check className="w-4 h-4 text-orange-400 shrink-0" />
                  <span>AI Task Breakdown & Exam Insights</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Check className="w-4 h-4 text-orange-400 shrink-0" />
                  <span>Unlimited Private Focus Rooms & Priority Support</span>
                </li>
              </ul>
            </div>

            <button
              onClick={() => handleSelectPlan('DeepStudy Premium')}
              className="w-full mt-8 py-3.5 px-4 rounded-xl bg-orange-500 hover:bg-orange-400 text-white font-semibold text-xs transition-colors flex items-center justify-center gap-2 shadow-sm"
            >
              <span>Get Premium AI</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Lifetime Banner (Royal Blue Theme) */}
        <div className="w-full max-w-4xl mx-auto bg-gradient-to-r from-[#0F172A] via-[#1E293B] to-[#0F172A] rounded-[24px] p-6 sm:p-8 text-white flex flex-col md:flex-row items-center justify-between gap-6 border border-blue-500/30 shadow-xl relative overflow-hidden mb-12">
          <div className="flex items-center gap-4 z-10">
            <div className="w-12 h-12 rounded-2xl bg-blue-500/20 border border-blue-400/40 flex items-center justify-center text-blue-400 shrink-0">
              <InfinityIcon className="w-6 h-6" />
            </div>
            <div>
              <div className="inline-flex items-center gap-2 text-xs font-semibold text-blue-400 uppercase tracking-wider mb-1">
                <span>Limited Time Founder Pass</span>
              </div>
              <h4 className="font-serif text-xl sm:text-2xl font-bold">
                Lifetime Access for just <span className="text-blue-400">$19.99</span>
              </h4>
              <p className="text-xs text-blue-200/70 mt-1">
                Pay once, access all current & future DeepStudy Plus & Premium features forever.
              </p>
            </div>
          </div>

          <button
            onClick={() => handleSelectPlan('Lifetime Special Pass')}
            className="bg-blue-600 hover:bg-blue-500 text-white font-bold px-6 py-3 rounded-xl text-xs transition-all shadow-md shadow-blue-950/60 shrink-0 flex items-center gap-2 z-10"
          >
            <span>Claim Lifetime Pass</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        {/* Guarantee Section */}
        <div className="w-full max-w-2xl mx-auto flex items-center justify-center gap-2 opacity-80 text-xs text-[#666560]">
          <ShieldCheck className="w-4 h-4 text-emerald-600" />
          <span>14-day money-back guarantee. No questions asked.</span>
        </div>
      </main>

      {/* Footer */}
      <footer className="w-full px-6 sm:px-12 py-6 text-center text-[11px] text-[#9C9A92] border-t border-[#E6E4DF] bg-white">
        By selecting a plan, you agree to DeepStudy’s{' '}
        <Link to="/terms-of-service" className="underline hover:text-[#191918] transition-colors">
          Terms of Service
        </Link>{' '}
        and{' '}
        <Link to="/privacy-policy" className="underline hover:text-[#191918] transition-colors">
          Privacy Policy
        </Link>
        .
      </footer>
    </div>
  );
}
