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
    plus: 'DeepStudy Plus',
    pro: 'DeepStudy Premium AI',
    lifetime: 'Founder Lifetime Pass',
  }[requiredPlan];

  return (
    <div
      className={`rounded-2xl bg-[#0c0e14]/50 border border-white/10 p-6 sm:p-8 backdrop-blur-2xl text-center text-white shadow-2xl flex flex-col items-center justify-center space-y-4 ${className}`}
    >
      <div className="w-12 h-12 rounded-2xl bg-amber-400/10 border border-amber-400/30 flex items-center justify-center text-amber-300">
        <Lock className="w-6 h-6" />
      </div>

      <div className="space-y-1.5 max-w-md">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/5 border border-white/10 text-[10px] font-bold uppercase tracking-wider text-white/70">
          <Sparkles className="w-3 h-3 text-amber-400 fill-amber-400" />
          <span>Available on {planLabel}</span>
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
        className="px-5 py-2.5 rounded-xl bg-white text-black font-bold text-xs hover:bg-white/90 transition-all flex items-center gap-2 shadow-lg"
      >
        <span>Upgrade to Unlock</span>
        <ArrowRight className="w-4 h-4" />
      </Link>
    </div>
  );
};

