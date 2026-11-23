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
import { Users, Sparkles, Headphones, GraduationCap, Layers } from 'lucide-react';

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
                        {/* Platform Architecture & Core Capabilities Overview (GEO Entity Summary) */}
            <section className="px-4 sm:px-8 lg:px-16 max-w-5xl mx-auto my-8" aria-label="StudyAlone Platform Architecture and Overview">
              <div className="bg-white border border-slate-200 rounded-sm p-5 sm:p-7 shadow-xs">
                {/* Header bar */}
                <div className="flex flex-wrap items-center justify-between gap-3 pb-4 mb-4 border-b border-slate-100">
                  <div className="flex items-center gap-2.5">
                    <div className="w-7 h-7 rounded-sm bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-700">
                      <Layers className="w-3.5 h-3.5 stroke-[1.75]" />
                    </div>
                    <div>
                      <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-500 block">
                        Platform Architecture
                      </span>
                      <h2 className="text-xs sm:text-sm font-semibold text-slate-900 tracking-tight">
                        Next-Gen Productivity Operating System
                      </h2>
                    </div>
                  </div>
                  <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-sm bg-slate-100 border border-slate-200 text-[10px] font-medium text-slate-600">
                    <span className="w-1.5 h-1.5 rounded-full bg-slate-500" />
                    <span>Free Core Tier • Zero Ads</span>
                  </div>
                </div>

                {/* Direct Answer & GEO Entity Summary */}
                <p className="text-xs sm:text-[13px] text-slate-600 leading-relaxed font-normal mb-5">
                  <strong>StudyAlone</strong> is a free, web-based productivity operating system and virtual study room platform founded in 2026. It integrates customizable Pomodoro and Stopwatch timers, synchronized multiplayer focus rooms, ambient soundscapes, task Kanban boards, and AI-powered PDF active recall synthesis. Designed for self-study accountability, StudyAlone supports camera-optional study sessions across Engineering, Medical, Commerce, and Competitive Exam tracks with zero mandatory subscription fees for core productivity tools.
                </p>

                {/* Capability Matrix - Clean, monochrome, professional, rounded-sm */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  <div className="p-3.5 rounded-sm bg-slate-50/60 border border-slate-200 hover:bg-slate-50 transition-colors">
                    <div className="flex items-center gap-2 text-slate-900 font-semibold text-xs mb-1">
                      <Users className="w-3.5 h-3.5 stroke-[1.75] text-slate-700" />
                      <span>Synchronized Rooms</span>
                    </div>
                    <p className="text-[11px] text-slate-500 leading-normal">
                      Multiplayer Pomodoro timers with camera-optional live co-working and team synergy XP multipliers.
                    </p>
                  </div>

                  <div className="p-3.5 rounded-sm bg-slate-50/60 border border-slate-200 hover:bg-slate-50 transition-colors">
                    <div className="flex items-center gap-2 text-slate-900 font-semibold text-xs mb-1">
                      <Sparkles className="w-3.5 h-3.5 stroke-[1.75] text-slate-700" />
                      <span>Cognitive Study AI</span>
                    </div>
                    <p className="text-[11px] text-slate-500 leading-normal">
                      Upload lecture PDFs to auto-generate Feynman active recall flashcards, study sheets, and task blocks.
                    </p>
                  </div>

                  <div className="p-3.5 rounded-sm bg-slate-50/60 border border-slate-200 hover:bg-slate-50 transition-colors">
                    <div className="flex items-center gap-2 text-slate-900 font-semibold text-xs mb-1">
                      <Headphones className="w-3.5 h-3.5 stroke-[1.75] text-slate-700" />
                      <span>Spatial Audio Mixer</span>
                    </div>
                    <p className="text-[11px] text-slate-500 leading-normal">
                      Procedural ambient soundscapes (Rain, Cafe, Brown Noise) and seamless in-app Spotify controls.
                    </p>
                  </div>

                  <div className="p-3.5 rounded-sm bg-slate-50/60 border border-slate-200 hover:bg-slate-50 transition-colors">
                    <div className="flex items-center gap-2 text-slate-900 font-semibold text-xs mb-1">
                      <GraduationCap className="w-3.5 h-3.5 stroke-[1.75] text-slate-700" />
                      <span>Academic Cohorts</span>
                    </div>
                    <p className="text-[11px] text-slate-500 leading-normal">
                      Specialized accountability tracks for Engineering, Medical, CA, and Competitive Exams with leaderboards.
                    </p>
                  </div>
                </div>
              </div>
            </section>

            <FinalCTASection />
            <FooterSection />
          </main>
        </div>
    </div>
  );
}
