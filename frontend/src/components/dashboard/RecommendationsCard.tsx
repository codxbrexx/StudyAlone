import { useEffect } from 'react';
import { motion, type Variants } from 'framer-motion';
import { useAiStore } from '@/store/useAiStore';
import {
  Zap,
  Flame,
  Clock,
  Target,
  TrendingUp,
  Heart,
  BarChart3,
  AlertCircle,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

const item: Variants = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0 },
};

const typeIcons: Record<string, LucideIcon> = {
  focus: Zap,
  streak: Flame,
  timing: Clock,
  tasks: Target,
  volume: BarChart3,
  wellness: Heart,
  onboarding: AlertCircle,
};

const priorityStyles: Record<string, string> = {
  high: 'bg-amber-500/15 border-amber-500/30 text-amber-200',
  medium: 'bg-blue-500/15 border-blue-500/30 text-blue-200',
  low: 'bg-emerald-500/15 border-emerald-500/30 text-emerald-200',
};

export function RecommendationsCard() {
  const recommendations = useAiStore((s) => s.recommendations);
  const recsLoading = useAiStore((s) => s.recsLoading);
  const fetchRecommendations = useAiStore((s) => s.fetchRecommendations);

  useEffect(() => {
    fetchRecommendations();
  }, [fetchRecommendations]);

  if (recsLoading && recommendations.length === 0) {
    return (
      <motion.div variants={item}>
        <div className="bg-[#1e1e1f] border border-[#343435] rounded-2xl p-6 shadow-2xl">
          <div className="space-y-3 animate-pulse">
            <div className="h-4 w-32 bg-[#282829] rounded" />
            <div className="h-12 bg-[#282829]/60 rounded-xl" />
          </div>
        </div>
      </motion.div>
    );
  }

  if (recommendations.length === 0) return null;

  return (
    <motion.div variants={item} className="font-sans text-white">
      <div className="bg-[#1e1e1f] border border-[#343435] rounded-2xl p-6 shadow-2xl space-y-4">
        <div className="flex items-center gap-2 border-b border-[#343435] pb-3">
          <TrendingUp className="h-4 w-4 text-purple-400" />
          <h3 className="text-base font-bold text-white">Smart AI Nudges</h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {recommendations.map((rec, i) => {
            const Icon = typeIcons[rec.type] || Zap;
            return (
              <div
                key={i}
                className={`flex items-start gap-3 p-3.5 rounded-xl border ${priorityStyles[rec.priority] || priorityStyles.medium}`}
              >
                <Icon className="h-4 w-4 mt-0.5 shrink-0 text-purple-300" />
                <p className="text-xs font-semibold leading-relaxed">{rec.message}</p>
              </div>
            );
          })}
        </div>
      </div>
    </motion.div>
  );
}
