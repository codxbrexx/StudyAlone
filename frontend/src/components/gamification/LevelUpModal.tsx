import React from 'react';
import { getLevelDef } from '@/utils/levelUtils';
import { Sparkles, Trophy, ArrowRight, X } from 'lucide-react';
import { LevelBadge } from './LevelBadge';

interface LevelUpModalProps {
  isOpen: boolean;
  onClose: () => void;
  newLevel: number;
  unlockedFrames?: string[];
}

export const LevelUpModal: React.FC<LevelUpModalProps> = ({
  isOpen,
  onClose,
  newLevel,
  unlockedFrames = [],
}) => {
  if (!isOpen) return null;

  const def = getLevelDef(newLevel);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative w-full max-w-md rounded-3xl bg-[#0c0e14]/90 border border-white/20 p-6 sm:p-8 text-center text-white shadow-2xl space-y-6">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-full text-white/50 hover:text-white hover:bg-white/10 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Level Up Header Graphic */}
        <div className="mx-auto w-20 h-20 rounded-3xl bg-gradient-to-tr from-amber-400/20 via-pink-500/20 to-purple-600/20 border border-white/20 flex items-center justify-center shadow-xl">
          <Trophy className="w-10 h-10 text-amber-400" />
        </div>

        <div className="space-y-2">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-400/10 border border-amber-400/30 text-amber-300 text-xs font-bold uppercase tracking-wider">
            <Sparkles className="w-3.5 h-3.5 fill-current" />
            <span>Level Milestone Reached!</span>
          </div>

          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Ascended to Level {def.level}
          </h2>

          <div className="pt-2 flex justify-center">
            <LevelBadge level={def.level} size="lg" showTitle />
          </div>

          <p className="text-xs sm:text-sm text-white/60 pt-2 leading-relaxed">
            Your name is now highlighted with the{' '}
            <span className="font-bold" style={{ color: def.accentHex }}>
              {def.title}
            </span>{' '}
            identity color across the leaderboard and live study rooms.
          </p>
        </div>

        {unlockedFrames && unlockedFrames.length > 0 && (
          <div className="p-3.5 rounded-2xl bg-white/5 border border-white/10 text-xs text-white/80">
            <p className="font-semibold text-purple-300">
              🎁 New Profile Cosmetic Unlocked!
            </p>
            <p className="text-[11px] text-white/50 pt-0.5">
              Head to your progression page to equip your new frame ring.
            </p>
          </div>
        )}

        {/* Action Button */}
        <button
          onClick={onClose}
          className="w-full py-3.5 px-6 rounded-2xl bg-white text-black font-bold text-xs hover:bg-white/90 transition-all flex items-center justify-center gap-2 shadow-lg cursor-pointer"
        >
          <span>Continue Focusing</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};

