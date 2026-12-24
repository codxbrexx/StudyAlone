import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Sparkles } from 'lucide-react';

export const HeroOfferBanner: React.FC = () => {
  const navigate = useNavigate();

  return (
    <section className="w-full bg-[#F8FAFC] border-y border-slate-200/80 py-4 px-4 sm:px-6 relative z-10">
      <div className="max-w-5xl mx-auto">
        <div
          onClick={() => navigate('/register')}
          className="w-full bg-white border border-slate-200 rounded-sm p-4 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-left shadow-xs hover:border-slate-300 transition-colors cursor-pointer group"
        >
          <div className="flex items-start sm:items-center gap-3.5 sm:gap-4 flex-1">
            <div className="w-9 h-9 rounded-sm bg-slate-100 border border-slate-200 text-slate-800 flex items-center justify-center shrink-0">
              <Sparkles className="w-4 h-4 text-slate-700 stroke-[1.75]" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap mb-1">
                <span className="bg-slate-100 text-slate-700 border border-slate-200 text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-sm">
                  Early Bird Special
                </span>
                <span className="bg-slate-100 text-slate-900 border border-slate-200 text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-sm">
                  100% Free Plus for 1 Year
                </span>
                <span className="bg-slate-50 text-slate-500 border border-slate-200/80 text-[10px] font-medium px-2 py-0.5 rounded-sm">
                  Valid Till Dec 25, 2026 Only
                </span>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed font-normal">
                StudyAlone Plus is completely free for{' '}
                <strong className="text-slate-900 font-semibold">1 full year</strong>{' '}
                when you register! Offer is strictly valid for registrations on or before{' '}
                <strong className="text-slate-900 font-semibold">December 25, 2026</strong>.{' '}
                Zero credit card required.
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
              className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 text-xs font-semibold text-white bg-slate-900 hover:bg-black px-4 py-2 rounded-sm shadow-xs cursor-pointer transition-colors"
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
