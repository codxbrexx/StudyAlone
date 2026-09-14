import { Suspense } from 'react';
import { ModernHero } from '../components/landing-page-modern/hero/ModernHero';
import { HeroOfferBanner } from '../components/landing-page-modern/hero/HeroOfferBanner';
import { DetailedFeaturesSection } from '../components/landing-page-modern/detailed-features/DetailedFeaturesSection';
import { LandingVideoShowcase } from '../components/landing-page-modern/LandingVideoShowcase';
import { ComparisonSection } from '../components/landing-page-modern/ComparisonSection';
import { RoadmapSection } from '../components/landing-page-modern/RoadmapSection';
import { FAQSection } from '../components/landing-page-modern/FAQSection';
import { AuthPricingSection } from '../components/auth/AuthPricingSection';
import { FinalCTASection } from '../components/landing-page-modern/cta/FinalCTASection';
import { DownloadSection } from '../components/landing-page-modern/DownloadSection';
import { FooterSection } from '../components/landing-page-modern/footer/FooterSection';
import { Loader } from '../components/ui/Loader';
import Header from '../components/landing-page-modern/header/Header';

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

            {/* Early Bird Offer Banner Section Line */}
            <HeroOfferBanner />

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
              <AuthPricingSection showPromotionalBanner={false} />
            </div>

            {/* Innovation Roadmap */}
            <RoadmapSection />

            {/* Interactive FAQ */}
            <FAQSection />

            {/* Download — Extension & Mobile App */}
            <DownloadSection />

            <FinalCTASection />
            <FooterSection />
          </main>
        </div>
      </Suspense>
    </div>
  );
}
