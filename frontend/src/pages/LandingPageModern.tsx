import { Suspense } from 'react';
import { ModernHero } from '../components/landing-page-modern/hero/ModernHero';
import { DetailedFeaturesSection } from '../components/landing-page-modern/detailed-features/DetailedFeaturesSection';
import { LandingVideoShowcase } from '../components/landing-page-modern/LandingVideoShowcase';
import { ComparisonSection } from '../components/landing-page-modern/ComparisonSection';
import { RoadmapSection } from '../components/landing-page-modern/RoadmapSection';
import { FAQSection } from '../components/landing-page-modern/FAQSection';
import { AuthPricingSection } from '../components/auth/AuthPricingSection';
import { FinalCTASection } from '../components/landing-page-modern/cta/FinalCTASection';
import { FooterSection } from '../components/landing-page-modern/footer/FooterSection';
import { Loader } from '../components/ui/Loader';
import Header from '../components/landing-page-modern/header/Header';
import { Link } from 'react-router-dom';
import { Sparkles, ArrowRight, Gift, Calendar } from 'lucide-react';

const LoadingFallback = () => (
  <div className="min-h-screen w-full bg-[#f8f9fc] flex items-center justify-center">
    <div className="text-center">
      <Loader message="Preparing your experience" size={50} />
    </div>
  </div>
);

export function LandingPageModern() {
  return (
    <div
      className="light min-h-screen overflow-x-hidden selection:bg-indigo-600 selection:text-white relative bg-[#FAF9F5]"
    >
      <Suspense fallback={<LoadingFallback />}>
        <div className="relative z-10 flex-grow flex flex-col pointer-events-auto w-full">
          <Header />
          <h1 className="sr-only">
            StudyAlone — Free Pomodoro Timer, Task Manager &amp; Productivity Dashboard
          </h1>
          <main aria-label="StudyAlone productivity app landing page">
            {/* Hero Section */}
            <ModernHero />

            {/* Early Bird Registration Promo Banner (Valid till 25 Dec 2026) */}
            <EarlyBirdPromoStrip />

            {/* Interactive Video Showcase */}
            <LandingVideoShowcase />

            {/* Detailed feature deep-dives */}
            <div aria-label="Detailed features">
              <DetailedFeaturesSection />
            </div>

            {/* Comparison Matrix */}
            <ComparisonSection />

            {/* Embedded Pricing Section */}
            <div id="pricing" className="w-full bg-[#FAF9F5] border-y border-[#E6E4DF]">
              <AuthPricingSection />
            </div>

            {/* Innovation Roadmap */}
            <RoadmapSection />

            {/* Interactive FAQ */}
            <FAQSection />

            <FinalCTASection />
            <FooterSection />
          </main>
        </div>
      </Suspense>
    </div>
  );
}

/** Early Bird promotional announcement bar right after hero */
const EarlyBirdPromoStrip = () => {
  return (
    <div className="relative w-full border-y border-amber-400/30 bg-gradient-to-r from-amber-500/15 via-[#FFFDF5] to-amber-500/15 backdrop-blur-md py-4 sm:py-4.5 px-6 lg:px-16 xl:px-24">
      <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
        <div className="flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-2xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center shrink-0 shadow-sm">
            <Gift className="w-5 h-5 text-amber-700" />
          </div>
          <div>
            <div className="flex items-center justify-center sm:justify-start gap-2 flex-wrap">
              <span className="text-[11px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-950 border border-amber-500/40">
                Early Bird Offer
              </span>
              <span className="text-xs font-bold text-emerald-800 flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5 text-emerald-700" />
                Valid till 25 Dec 2026 only
              </span>
            </div>
            <p className="text-sm sm:text-base font-bold text-[#191918] mt-0.5">
              Register yourself today &amp; get <span className="text-amber-800 font-extrabold underline decoration-amber-400 decoration-2 underline-offset-2">1 Year of Plus completely free</span>!
            </p>
          </div>
        </div>

        <Link
          to="/register"
          className="inline-flex items-center gap-2 bg-[#191918] hover:bg-neutral-800 text-white text-xs sm:text-sm font-bold px-5 py-2.5 rounded-xl shadow-md hover:shadow-lg transition-all duration-200 transform hover:-translate-y-0.5 shrink-0 cursor-pointer"
        >
          <Sparkles className="w-4 h-4 text-amber-400" />
          <span>Register &amp; Get Free Plus</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </div>
  );
};
