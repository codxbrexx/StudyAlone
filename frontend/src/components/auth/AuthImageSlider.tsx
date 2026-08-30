import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Check, Sparkles, Video, ShieldCheck, ChevronLeft, ChevronRight } from 'lucide-react';

const CLOUDINARY_VIDEO_URL = 'https://res.cloudinary.com/deeqntusc/video/upload/v1788096465/login_video.mp4';

const PLANS = [
  {
    id: 'plus',
    name: 'DeepStudy Plus',
    badge: 'Most Popular',
    badgeColor: 'bg-amber-100 text-amber-800 border-amber-200',
    price: '$1.99',
    period: '/month',
    subtext: 'Billed annually ($9.99/yr) • Save 35%',
    features: [
      'Unlimited Tasks & Tags',
      'Unlimited AI Notes Workspace',
      'All Ambient Soundscapes',
      'Personalized Study Scenes',
      'Plus Profile Badge & No Ads',
    ],
    highlight: true,
  },
  {
    id: 'premium',
    name: 'DeepStudy Premium',
    badge: 'AI Master',
    badgeColor: 'bg-indigo-100 text-indigo-800 border-indigo-200',
    price: '$3.99',
    period: '/month',
    subtext: 'Billed annually ($19.99/yr)',
    features: [
      'Everything in Plus',
      'Advanced AI Study Analytics',
      'AI Schedule Optimization',
      'AI Task Breakdown & Insights',
      '24/7 Priority Support',
    ],
    highlight: false,
  },
  {
    id: 'free',
    name: 'Free Starter',
    badge: 'Basic',
    badgeColor: 'bg-neutral-100 text-neutral-700 border-neutral-200',
    price: '$0',
    period: '/forever',
    subtext: 'Free access for students',
    features: [
      'Pomodoro & Stopwatch Timers',
      'Basic Task & Tag Limits',
      'Standard Ambient Sounds',
      'Community Focus Rooms Access',
    ],
    highlight: false,
  },
];

interface AuthImageSliderProps {
  cloudinaryUrl?: string;
}

export function AuthImageSlider({ cloudinaryUrl }: AuthImageSliderProps) {
  const [activeTab, setActiveTab] = useState<'video' | 'plans'>('video');
  const [planIndex, setPlanIndex] = useState(0);
  const videoRef = useRef<HTMLVideoElement>(null);
  const activeVideoUrl = cloudinaryUrl || CLOUDINARY_VIDEO_URL;

  useEffect(() => {
    if (activeTab === 'video' && videoRef.current) {
      videoRef.current.muted = true;
      videoRef.current.play().catch(() => {
        // Fallback for browser autoplay policies
      });
    }
  }, [activeTab, activeVideoUrl]);

  const currentPlan = PLANS[planIndex];

  const handleNextPlan = () => {
    setPlanIndex((prev) => (prev + 1) % PLANS.length);
  };

  const handlePrevPlan = () => {
    setPlanIndex((prev) => (prev - 1 + PLANS.length) % PLANS.length);
  };

  return (
    <div className="relative w-full max-w-[440px] aspect-[3/4] rounded-[28px] overflow-hidden border border-[#E6E4DF] shadow-[0_20px_50px_rgba(0,0,0,0.08)] bg-[#FAF9F5] group select-none flex flex-col justify-between p-5">
      
      {/* Top Segmented Navigation Pill */}
      <div className="relative z-30 flex items-center justify-between w-full p-1 rounded-full bg-white/80 backdrop-blur-md border border-[#E6E4DF] shadow-sm">
        <button
          type="button"
          onClick={() => setActiveTab('video')}
          className={`flex-1 py-1.5 px-3 rounded-full text-xs font-semibold transition-all flex items-center justify-center gap-1.5 ${
            activeTab === 'video'
              ? 'bg-[#191918] text-white shadow-sm'
              : 'text-[#666560] hover:text-[#191918]'
          }`}
        >
          <Video className="w-3.5 h-3.5" />
          <span>Live Preview</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('plans')}
          className={`flex-1 py-1.5 px-3 rounded-full text-xs font-semibold transition-all flex items-center justify-center gap-1.5 ${
            activeTab === 'plans'
              ? 'bg-[#191918] text-white shadow-sm'
              : 'text-[#666560] hover:text-[#191918]'
          }`}
        >
          <Sparkles className="w-3.5 h-3.5 text-amber-400" />
          <span>Plans & Pricing</span>
        </button>
      </div>

      {/* Tab Content Display */}
      <div className="relative flex-1 w-full my-3 overflow-hidden rounded-[20px]">
        <AnimatePresence mode="wait">
          {activeTab === 'video' ? (
            <motion.div
              key="video-tab"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.98 }}
              transition={{ duration: 0.3 }}
              className="absolute inset-0 w-full h-full rounded-[20px] overflow-hidden bg-black"
            >
              <video
                ref={videoRef}
                autoPlay
                loop
                muted
                playsInline
                preload="auto"
                className="w-full h-full object-cover object-center"
              >
                {activeVideoUrl && <source src={activeVideoUrl} type="video/mp4" />}
                Your browser does not support video playback.
              </video>
            </motion.div>
          ) : (
            <motion.div
              key="plans-tab"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.3 }}
              className="absolute inset-0 w-full h-full bg-white rounded-[20px] border border-[#E6E4DF] p-5 flex flex-col justify-between shadow-sm"
            >
              {/* Header Plan Info */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className={`text-[10px] uppercase font-bold tracking-wider px-2.5 py-0.5 rounded-full border ${currentPlan.badgeColor}`}>
                    {currentPlan.badge}
                  </span>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={handlePrevPlan}
                      className="p-1 rounded-full hover:bg-[#F4F4F0] text-[#75736C] hover:text-[#191918] transition-colors"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={handleNextPlan}
                      className="p-1 rounded-full hover:bg-[#F4F4F0] text-[#75736C] hover:text-[#191918] transition-colors"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <h3 className="font-serif text-xl font-bold text-[#191918]">
                  {currentPlan.name}
                </h3>
                <div className="flex items-baseline gap-1 mt-1">
                  <span className="text-3xl font-bold tracking-tight text-[#191918]">
                    {currentPlan.price}
                  </span>
                  <span className="text-xs font-medium text-[#75736C]">
                    {currentPlan.period}
                  </span>
                </div>
                <p className="text-[11px] text-[#8C8A82] mt-0.5">
                  {currentPlan.subtext}
                </p>

                {/* Features List */}
                <ul className="mt-4 space-y-2">
                  {currentPlan.features.map((feature, idx) => (
                    <li key={idx} className="flex items-center gap-2 text-xs text-[#33322E] font-medium">
                      <div className="p-0.5 rounded-full bg-emerald-100 text-emerald-700 shrink-0">
                        <Check className="w-3 h-3" />
                      </div>
                      <span className="truncate">{feature}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Action Button & Security Note */}
              <div className="mt-3">
                <button
                  type="button"
                  className="w-full py-2.5 px-4 rounded-xl bg-[#191918] hover:bg-[#333330] text-white text-xs font-medium transition-colors shadow-sm flex items-center justify-center gap-1.5"
                >
                  <span>Select {currentPlan.name}</span>
                </button>
                <div className="flex items-center justify-center gap-1 mt-2 text-[10px] text-[#9C9A92]">
                  <ShieldCheck className="w-3 h-3 text-emerald-600" />
                  <span>14-day money-back guarantee</span>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Bottom Indicator Dots (when in Plans tab) */}
      {activeTab === 'plans' && (
        <div className="flex items-center justify-center gap-1.5 z-30">
          {PLANS.map((_, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => setPlanIndex(idx)}
              className={`h-1.5 rounded-full transition-all duration-300 ${
                idx === planIndex ? 'w-5 bg-[#191918]' : 'w-1.5 bg-[#D4D2CB]'
              }`}
            />
          ))}
        </div>
      )}
    </div>
  );
}
