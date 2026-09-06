import React from 'react';
import { useBadgeStore } from '@/store/useBadgeStore';
import { ProfileFrame } from './ProfileFrame';
import { Sparkles, Check, Lock, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

export const FrameOfTheDay: React.FC = () => {
  const { frameOfTheDay, equipFrame, equippedFrame } = useBadgeStore();

  if (!frameOfTheDay || !frameOfTheDay.frame) {
    return null;
  }

  const { frame, isUnlocked } = frameOfTheDay;
  const isCurrentlyEquipped = equippedFrame === frame.id;

  const handleEquip = async () => {
    if (!isUnlocked) return;
    await equipFrame(frame.id);
  };

  return (
    <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-purple-950/40 via-[#0c0e14]/60 to-indigo-950/40 border border-purple-500/30 p-5 sm:p-6 backdrop-blur-2xl shadow-2xl">
      <div className="flex flex-col sm:flex-row items-center justify-between gap-6 relative z-10">
        {/* Left Info */}
        <div className="flex items-center gap-4 sm:gap-5 text-center sm:text-left">
          {/* Frame Preview Ring */}
          <ProfileFrame frameId={frame.id} className="w-16 h-16 sm:w-20 sm:h-20 shrink-0">
            <div className="w-full h-full bg-white/10 flex items-center justify-center text-xs font-bold text-white">
              Preview
            </div>
          </ProfileFrame>

          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-purple-500/20 text-purple-300 text-[10px] font-bold uppercase tracking-wider border border-purple-500/30">
              <Sparkles className="w-3 h-3 fill-current" />
              <span>Cosmetic Highlight · Frame of the Day</span>
            </div>

            <h3 className="text-lg sm:text-xl font-bold text-white flex items-center justify-center sm:justify-start gap-2">
              <span>{frame.name}</span>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-white/10 text-white/70 uppercase tracking-wider font-mono">
                {frame.tier}
              </span>
            </h3>

            <p className="text-xs text-white/70 max-w-md">
              {frame.description}
            </p>
          </div>
        </div>

        {/* Right Action */}
        <div className="flex items-center gap-3 shrink-0">
          {isUnlocked ? (
            <button
              onClick={handleEquip}
              disabled={isCurrentlyEquipped}
              className={`px-5 py-2.5 rounded-xl text-xs font-bold flex items-center gap-2 transition-all shadow-lg ${
                isCurrentlyEquipped
                  ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 cursor-default'
                  : 'bg-white text-black hover:bg-white/90 cursor-pointer hover:scale-105 active:scale-95'
              }`}
            >
              {isCurrentlyEquipped ? (
                <>
                  <Check className="w-4 h-4 stroke-[2.5]" />
                  <span>Equipped</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  <span>Equip Frame</span>
                </>
              )}
            </button>
          ) : (
            <div className="flex flex-col sm:flex-row items-center gap-2">
              <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/5 border border-white/10 text-white/60 text-xs font-medium">
                <Lock className="w-3.5 h-3.5 text-white/40" />
                <span>Locked Milestone</span>
              </div>
              <Link
                to="/progression"
                className="text-xs font-semibold text-purple-300 hover:text-purple-200 underline flex items-center gap-1"
              >
                <span>View roadmap</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

