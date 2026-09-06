import React from 'react';
import { Lock, Sparkles, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

interface LockedFeatureProps {
  featureName: string;
  description?: string;
  requiredPlan: 'plus' | 'pro' | 'lifetime';
  className?: string;
}

export const LockedFeature: React.FC<LockedFeatureProps> = ({
  featureName,
  description,
  requiredPlan,
  className = '',
}) => {
  const planLabel = {
    plus: 'StudyAlone Plus',
    pro: 'StudyAlone Pro AI',
    lifetime: 'Founder Lifetime Pass',
  }[requiredPlan];

  return (
    <div
      className={`rounded-2xl bg-[#0c0e14]/50 border border-white/10 p-6 sm:p-8 backdrop-blur-2xl text-center text-white shadow-2xl flex flex-col items-center justify-center space-y-4 ${className}`}
    >
      <div className="w-12 h-12 rounded-2xl bg-amber-400/10 border border-amber-400/30 flex items-center justify-center text-amber-300">
        <Lock className="w-6 h-6" />
      </div>

      <div className="space-y-2 max-w-md">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-500/40 text-[10px] font-bold uppercase tracking-wider text-emerald-300">
          <Sparkles className="w-3 h-3 text-emerald-400 fill-emerald-400" />
          <span>{planLabel} • Free for 1 Year (Early Bird Valid till Dec 25, 2026)</span>
        </div>

        <h3 className="text-lg font-bold text-white tracking-tight">
          {featureName}
        </h3>

        {description && (
          <p className="text-xs text-white/60 leading-relaxed">
            {description}
          </p>
        )}
      </div>

      <Link
        to="/plans"
        className="px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black font-bold text-xs transition-all flex items-center gap-2 shadow-lg cursor-pointer"
      >
        <span>Claim 1-Year Free Access</span>
        <ArrowRight className="w-4 h-4" />
      </Link>
    </div>
  );
};

