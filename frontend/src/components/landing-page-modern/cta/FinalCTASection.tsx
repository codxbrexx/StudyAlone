import { useNavigate } from 'react-router-dom';
import { InteractiveHoverButton } from '@/components/ui/interactive-hover-button';

export const FinalCTASection = () => {
  const navigate = useNavigate();

  return (
    <section
      id="pricing"
      className="relative w-full overflow-hidden py-24 md:py-36 px-6 lg:px-16 xl:px-24"
    >
      {/* Premium gradient background */}
      <div
        className="absolute inset-0 -z-10"
        style={{
          background: 'linear-gradient(135deg, #eef2ff 0%, #f5f3ff 40%, #fdf4ff 70%, #fff7ed 100%)',
        }}
      />
      {/* Top border accent */}
      <div
        className="absolute top-0 left-0 right-0 h-px"
        style={{
          background: 'linear-gradient(90deg, transparent, rgba(109,94,249,0.4), transparent)',
        }}
      />
      {/* Decorative blobs */}
      <div
        className="absolute top-1/2 left-1/4 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] rounded-full pointer-events-none"
        style={{
          background: 'radial-gradient(circle, rgba(109,94,249,0.08) 0%, transparent 70%)',
          filter: 'blur(60px)',
        }}
      />
      <div
        className="absolute top-1/2 right-1/4 translate-x-1/2 -translate-y-1/2 w-[400px] h-[400px] rounded-full pointer-events-none"
        style={{
          background: 'radial-gradient(circle, rgba(245,158,11,0.07) 0%, transparent 70%)',
          filter: 'blur(60px)',
        }}
      />

      <div className="mx-auto max-w-4xl text-center relative">
        <div>
          <h2 className="text-4xl md:text-5xl lg:text-7xl font-black text-slate-900 mb-6 leading-[0.95] tracking-tight">
            Ready to do your<br />
            <span
              style={{
                background: 'linear-gradient(135deg, #6D5EF9 0%, #a78bfa 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
              }}
            >
              best work ever?
            </span>
          </h2>

          <p className="text-lg md:text-xl text-slate-500 mb-12 max-w-2xl mx-auto leading-relaxed">
            Join thousands of people who have reclaimed their focus and
            transformed how they work — completely free, no credit card required.
          </p>
        </div>

        {/* CTA Buttons */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
          <InteractiveHoverButton
            onClick={() => navigate('/register')}
            text="Get Started Free"
            className="bg-indigo-600 border-indigo-600 text-white font-bold text-sm py-4 px-8 shadow-xl shadow-indigo-600/25"
          />

          <button
            onClick={() => navigate('/login')}
            className="px-8 py-4 border border-slate-200 hover:border-indigo-300 text-slate-600 hover:text-indigo-700 font-semibold rounded-full transition-all hover:bg-indigo-50/60 bg-white/80 backdrop-blur-sm cursor-pointer"
          >
            Sign In
          </button>
        </div>

        {/* Trust micro-copy */}
        <div className="mt-10 flex flex-wrap items-center justify-center gap-6 text-sm text-slate-400">
          {['AI Study Digest', 'Pomodoro & Heatmap', 'Custom Study Streams'].map((item) => (
            <span key={item} className="flex items-center gap-1.5 font-medium text-slate-600">
              <svg className="w-4 h-4 text-emerald-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
              </svg>
              {item}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
};
