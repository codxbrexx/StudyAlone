import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Sparkles } from 'lucide-react';

export const HeroOfferBanner: React.FC = () => {
  const navigate = useNavigate();

  return (
    <section className="w-full bg-[#F8FAFC] border-y border-[#E6E4DF] py-5 sm:py-6 px-4 sm:px-6 relative z-10">
      <div className="max-w-4xl mx-auto">
        <div
          onClick={() => navigate('/register')}
          className="w-full bg-white border border-indigo-100/90 rounded-2xl p-4 sm:p-5 sm:px-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-left shadow-lg cursor-pointer hover:border-indigo-200 transition-colors"
        >
          <div className="flex items-start sm:items-center gap-3.5 sm:gap-4 flex-1">
            <div className="w-16 h-16 sm:w-12 sm:h-12 border-l border-t border-indigo-700/80 rounded-2xl text-indigo-700 flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform">
              <Sparkles className="w-6 h-6 text-indigo-700 stroke-[1.75]" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap mb-1.5">
                <span className="text-indigo-700 border border-indigo-200/80 text-[10px] sm:text-xs font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full">
                  Early Bird Special
                </span>
                <span className="text-indigo-600 text-[10px] sm:text-xs font-bold px-2.5 py-0.5 rounded-full uppercase tracking-wide shadow-xs">
                  100% Free Plus for 1 Year
                </span>
                <span className="bg-slate-100 text-slate-700 border border-slate-200 text-[10px] sm:text-xs font-medium px-2 py-0.5 rounded-full">
                  Valid Till Dec 25, 2026 Only
                </span>
              </div>
              <p className="text-xs sm:text-[13px] text-slate-600 leading-relaxed">
                StudyAlone Plus is completely free for{' '}
                <strong className="text-slate-900 font-semibold">1 full year</strong>{' '}
                when you register! Offer is strictly valid for registrations on or before{' '}
                <strong className="text-slate-900 font-semibold">December 25, 2026</strong>.{' '}
                Zero credit card required!
              </p>
            </div>
          </div>

          <div className="w-full sm:w-auto flex justify-end shrink-0 pt-1 sm:pt-0">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                navigate('/register');
              }}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 text-xs font-semibold text-indigo-600 hover:text-white border border-indigo-600/20 bg-indigo-50 hover:bg-indigo-600 px-4 py-2.5 rounded-xl shadow-xs cursor-pointer active:bg-indigo-100"
            >
              <span>Claim 1 Year Free</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};
