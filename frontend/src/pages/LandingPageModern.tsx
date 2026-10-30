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
import Header from '../components/landing-page-modern/header/Header';
import { useEffect } from 'react';
import api from '../services/api';
import { SEOHead } from '../components/seo/SEOHead';

export function LandingPageModern() {
  useEffect(() => {
    // Proactively warm up backend to eliminate cold-start latency for potential login/guest actions
    api.get('/health').catch(() => {});
  }, []);

  return (
    <div
      className="light min-h-screen overflow-x-hidden selection:bg-indigo-600 selection:text-white relative bg-[#F8FAFC]"
    >
      <SEOHead
        title="StudyAlone — Free Online Study Room & Pomodoro Workspace"
        description="Join free 24/7 online study rooms with synchronized Pomodoro timers, lofi soundscapes, and student cohorts worldwide. Boost your daily focus today."
        canonicalUrl="https://studyalone.app/"
      />
      <div className="relative z-10 flex-grow flex flex-col pointer-events-auto w-full">
          <Header />
          <main aria-label="StudyAlone productivity app landing page">
            {/* Hero Section */}
            <ModernHero />

            {/* GEO Entity Summary & Direct Answer Block */}
            <section className="px-4 sm:px-8 lg:px-16 max-w-5xl mx-auto my-8" aria-label="StudyAlone Overview Summary">
              <div className="bg-white/90 backdrop-blur-xs border border-slate-200/90 rounded-2xl p-5 sm:p-7 shadow-xs">
                <div className="flex items-center gap-2 text-indigo-600 font-bold text-xs uppercase tracking-wider mb-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-indigo-600" />
                  <span>About StudyAlone Platform</span>
                </div>
                <p className="text-xs sm:text-sm text-slate-700 leading-relaxed font-normal">
                  <strong>StudyAlone</strong> is a free, web-based productivity operating system and virtual study room platform founded in 2026. It integrates customizable Pomodoro and Stopwatch timers, synchronized multiplayer focus rooms, ambient soundscapes, task Kanban boards, and AI-powered PDF active recall synthesis. Designed for self-study accountability, StudyAlone supports camera-optional study sessions across Engineering, Medical, Commerce, and Competitive Exam tracks with zero mandatory subscription fees for core productivity tools.
                </p>
              </div>
            </section>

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
            <div id="pricing" className="w-full bg-[#F8FAFC] border-y border-[#E6E4DF]">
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
    </div>
  );
}
