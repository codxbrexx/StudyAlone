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
import { MotionConfig } from 'framer-motion';
import { Users, Sparkles, Headphones, GraduationCap } from 'lucide-react';
import { Band, BandHeading } from '../components/landing-page-modern/Band';
import { HowItWorksSection } from '../components/landing-page-modern/how-it-works/HowItWorksSection';

const capabilities = [
  {
    icon: Users,
    title: 'Synchronized Rooms',
    description:
      'Multiplayer Pomodoro timers with camera-optional live co-working and team synergy XP multipliers.',
  },
  {
    icon: Sparkles,
    title: 'Cognitive Study AI',
    description:
      'Upload lecture PDFs to auto-generate Feynman active recall flashcards, study sheets, and task blocks.',
  },
  {
    icon: Headphones,
    title: 'Spatial Audio Mixer',
    description:
      'Procedural ambient soundscapes (Rain, Cafe, Brown Noise) and seamless in-app Spotify controls.',
  },
  {
    icon: GraduationCap,
    title: 'Academic Cohorts',
    description:
      'Specialized accountability tracks for Engineering, Medical, CA, and Competitive Exams with leaderboards.',
  },
];

export function LandingPageModern() {
  useEffect(() => {
    // Proactively warm up backend to eliminate cold-start latency for potential login/guest actions
    api.get('/health').catch(() => {});
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <div className="light min-h-screen overflow-x-clip selection:bg-indigo-600 selection:text-white relative bg-[#F8FAFC]">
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
            <DetailedFeaturesSection />

            {/* Four steps from sign-up to review */}
            <HowItWorksSection />

            {/* Comparison Matrix */}
            <ComparisonSection />

            {/* Embedded Pricing Section */}
            <Band
              tone="paper"
              id="pricing"
              className="px-0 sm:px-0 lg:px-0 pt-8 pb-12 md:pt-10 md:pb-16"
            >
              <AuthPricingSection showPromotionalBanner={false} />
            </Band>

            {/* Innovation Roadmap */}
            <RoadmapSection />

            {/* Interactive FAQ */}
            <FAQSection />

            {/* Download — Extension & Mobile App */}
            <DownloadSection />
            {/* Plain summary of the product, also for search and answer engines */}
            <Band tone="white" label="About StudyAlone">
              <BandHeading
                stacked
                kicker="About"
                title="What is StudyAlone?"
                description="StudyAlone is a free, web-based productivity operating system and virtual study room platform founded in 2026. It integrates customizable Pomodoro and Stopwatch timers, synchronized multiplayer focus rooms, ambient soundscapes, task Kanban boards, and AI-powered PDF active recall synthesis. It supports camera-optional study sessions across Engineering, Medical, Commerce, and Competitive Exam tracks with zero mandatory subscription fees for core productivity tools."
              />
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {capabilities.map(({ icon: Icon, title, description }) => (
                  <div key={title} className="rounded-3xl bg-indigo-50 p-6">
                    <Icon
                      className="w-5 h-5 stroke-[1.75] text-indigo-600 mb-6"
                      aria-hidden="true"
                    />
                    <h3 className="font-bold text-base text-[#191918] mb-1.5">{title}</h3>
                    <p className="text-sm text-slate-600 leading-relaxed">{description}</p>
                  </div>
                ))}
              </div>
            </Band>

            <FinalCTASection />
            <div className="-mt-8 md:-mt-12">
              <FooterSection />
            </div>
          </main>
        </div>
      </div>
    </MotionConfig>
  );
}
