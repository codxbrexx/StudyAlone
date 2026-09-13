import React, { useState, useEffect } from 'react';
import { useBadgeStore } from '@/store/useBadgeStore';
import { useAuth } from '@/context/AuthContext';
import { ProfileFrame } from './ProfileFrame';
import { Sparkles, Check, Lock, ArrowRight, Clock, Eye, User } from 'lucide-react';
import { Link } from 'react-router-dom';

export const FrameOfTheDay: React.FC = () => {
  const { frameOfTheDay, equipFrame, equippedFrame } = useBadgeStore();
  const { user } = useAuth();
  const [tryOnAvatar, setTryOnAvatar] = useState(false);
  const [timeLeft, setTimeLeft] = useState({ hours: 0, minutes: 0, seconds: 0 });

  // Countdown to Midnight UTC
  useEffect(() => {
    const updateCountdown = () => {
      const now = new Date();
      const nextMidnightUTC = new Date(
        Date.UTC(
          now.getUTCFullYear(),
          now.getUTCMonth(),
          now.getUTCDate() + 1,
          0,
          0,
          0
        )
      );
      const diffMs = Math.max(0, nextMidnightUTC.getTime() - now.getTime());
      const totalSec = Math.floor(diffMs / 1000);

      const hours = Math.floor(totalSec / 3600);
      const minutes = Math.floor((totalSec % 3600) / 60);
      const seconds = totalSec % 60;

      setTimeLeft({ hours, minutes, seconds });
    };

    updateCountdown();
    const interval = setInterval(updateCountdown, 1000);
    return () => clearInterval(interval);
  }, []);

  if (!frameOfTheDay || !frameOfTheDay.frame) {
    return null;
  }

  const { frame, isUnlocked } = frameOfTheDay;
  const isCurrentlyEquipped = equippedFrame === frame.id;

  const handleEquip = async () => {
    if (!isUnlocked) return;
    await equipFrame(frame.id);
  };

  const userInitials = user?.name
    ? user.name
        .split(' ')
        .map((n) => n[0])
        .join('')
        .slice(0, 2)
        .toUpperCase()
    : 'YOU';

  // Requirement description
  const getRequirementText = () => {
    if (frame.requirementType === 'level') {
      return `Requires Level ${frame.requirementValue}`;
    }
    if (frame.requirementType === 'badge') {
      return `Requires '${frame.requirementValue}' Badge`;
    }
    return 'Default Unlocked Frame';
  };

  return (
    <div className="relative overflow-hidden rounded-3xl bg-[#0B0E14] border border-[#1E2430] p-5 sm:p-7 shadow-2xl space-y-4">
      {/* Top Banner: Tag & Countdown */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#1E2430] pb-3 text-xs">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#181126] text-purple-300 text-[11px] font-extrabold uppercase tracking-wider border border-purple-800/60">
          <Sparkles className="w-3.5 h-3.5 text-purple-400" />
          <span>Cosmetic Highlight · Frame of the Day</span>
        </div>

        {/* Midnight UTC Countdown */}
        <div className="flex items-center gap-2 text-neutral-400 font-mono text-xs bg-[#121620] px-3 py-1 rounded-xl border border-[#1E2430]">
          <Clock className="w-3.5 h-3.5 text-amber-400 animate-pulse" />
          <span>Next Rotation:</span>
          <span className="font-bold text-white">
            {String(timeLeft.hours).padStart(2, '0')}h {String(timeLeft.minutes).padStart(2, '0')}m {String(timeLeft.seconds).padStart(2, '0')}s
          </span>
        </div>
      </div>

      <div className="flex flex-col md:flex-row items-center justify-between gap-6">
        {/* Left: Frame Display & Metadata */}
        <div className="flex flex-col sm:flex-row items-center gap-5 text-center sm:text-left">
          {/* Frame Preview Ring */}
          <div className="relative group">
            <ProfileFrame frameId={frame.id} className="w-20 h-20 sm:w-24 sm:h-24 shrink-0 transition-transform duration-300 group-hover:scale-105">
              {tryOnAvatar ? (
                user?.picture ? (
                  <img
                    src={user.picture}
                    alt={user.name}
                    className="w-full h-full rounded-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full bg-[#1E2430] rounded-full flex items-center justify-center text-sm font-extrabold text-white">
                    {userInitials}
                  </div>
                )
              ) : (
                <div className="w-full h-full bg-[#161B26] rounded-full flex flex-col items-center justify-center text-[10px] font-bold text-neutral-400">
                  <User className="w-5 h-5 mb-0.5 text-neutral-500" />
                  <span>Preview</span>
                </div>
              )}
            </ProfileFrame>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-center sm:justify-start gap-2 flex-wrap">
              <h3 className="text-xl font-extrabold text-white tracking-tight">
                {frame.name}
              </h3>
              <span className="text-[10px] px-2.5 py-0.5 rounded-full bg-[#161B26] border border-[#1E2430] text-purple-300 font-extrabold uppercase tracking-wider font-mono">
                {frame.tier}
              </span>
            </div>

            <p className="text-xs text-neutral-400 max-w-md leading-relaxed">
              {frame.description}
            </p>

            <div className="flex items-center justify-center sm:justify-start gap-2 pt-1 text-[11px]">
              <span className="text-neutral-500 font-medium">Requirement:</span>
              <span className="text-neutral-300 font-semibold bg-[#121620] px-2 py-0.5 rounded-lg border border-[#1E2430]">
                {getRequirementText()}
              </span>
            </div>
          </div>
        </div>

        {/* Right: Actions */}
        <div className="flex flex-col sm:flex-row items-center gap-3 w-full md:w-auto">
          {/* Try On Button */}
          <button
            onClick={() => setTryOnAvatar(!tryOnAvatar)}
            className={`w-full sm:w-auto px-4 py-2.5 rounded-xl text-xs font-bold flex items-center justify-center gap-2 border transition-all cursor-pointer ${
              tryOnAvatar
                ? 'bg-[#1D1B26] text-purple-300 border-purple-500/60 shadow-inner'
                : 'bg-[#121620] text-neutral-300 border-[#1E2430] hover:text-white hover:border-neutral-600'
            }`}
          >
            <Eye className="w-4 h-4" />
            <span>{tryOnAvatar ? 'Reset View' : 'Try on Avatar'}</span>
          </button>

          {/* Equip / Locked Status */}
          {isUnlocked ? (
            <button
              onClick={handleEquip}
              disabled={isCurrentlyEquipped}
              className={`w-full sm:w-auto px-5 py-2.5 rounded-xl text-xs font-extrabold flex items-center justify-center gap-2 transition-all cursor-pointer shadow-lg ${
                isCurrentlyEquipped
                  ? 'bg-emerald-950/80 text-emerald-300 border border-emerald-500/40 cursor-default'
                  : 'bg-white text-black hover:bg-neutral-200 active:scale-95'
              }`}
            >
              {isCurrentlyEquipped ? (
                <>
                  <Check className="w-4 h-4 stroke-[3]" />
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
            <div className="flex items-center gap-2 w-full sm:w-auto justify-center">
              <div className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#121620] border border-[#1E2430] text-neutral-400 text-xs font-medium">
                <Lock className="w-3.5 h-3.5 text-neutral-500" />
                <span>Locked</span>
              </div>
              <Link
                to="/progression"
                className="text-xs font-bold text-purple-400 hover:text-purple-300 flex items-center gap-1 px-2 py-1"
              >
                <span>Roadmap</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
