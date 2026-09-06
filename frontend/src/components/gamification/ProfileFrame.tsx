import React from 'react';

interface ProfileFrameProps {
  frameId?: string;
  children: React.ReactNode;
  className?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
}

const FRAME_STYLES: Record<string, { border: string; glow: string; ringClass?: string }> = {
  default: {
    border: 'border-white/20',
    glow: '',
  },
  starter: {
    border: 'border-blue-400',
    glow: 'shadow-[0_0_12px_rgba(96,165,250,0.5)] ring-1 ring-blue-400/40',
  },
  focus_ring: {
    border: 'border-teal-400',
    glow: 'shadow-[0_0_14px_rgba(45,212,191,0.5)] ring-1 ring-teal-400/50',
  },
  streak_halo: {
    border: 'border-amber-400',
    glow: 'shadow-[0_0_16px_rgba(251,191,36,0.55)] ring-1 ring-amber-400/50',
  },
  room_builder: {
    border: 'border-purple-400',
    glow: 'shadow-[0_0_14px_rgba(192,132,252,0.5)] ring-1 ring-purple-400/50',
  },
  night_glow: {
    border: 'border-indigo-400',
    glow: 'shadow-[0_0_14px_rgba(129,140,248,0.55)] ring-1 ring-indigo-400/50',
  },
  marathon_flame: {
    border: 'border-rose-400',
    glow: 'shadow-[0_0_18px_rgba(251,113,133,0.6)] ring-1 ring-rose-400/50',
  },
  elite_aura: {
    border: 'border-orange-400',
    glow: 'shadow-[0_0_20px_rgba(251,146,60,0.65)] ring-2 ring-orange-400/50',
  },
  vanguard_crown: {
    border: 'border-pink-400',
    glow: 'shadow-[0_0_22px_rgba(244,114,182,0.7)] ring-2 ring-pink-400/60',
  },
  legendary_crest: {
    border: 'border-amber-300 animate-legendary-shimmer',
    glow: 'shadow-[0_0_24px_rgba(252,211,77,0.75)] ring-2 ring-amber-300/60',
  },
};

export const ProfileFrame: React.FC<ProfileFrameProps> = ({
  frameId = 'default',
  children,
  className = '',
}) => {
  const frameStyle = FRAME_STYLES[frameId] || FRAME_STYLES.default;

  return (
    <div
      className={`relative inline-flex items-center justify-center rounded-full p-[2px] border transition-all duration-300 ${frameStyle.border} ${frameStyle.glow} ${className}`}
      data-frame-id={frameId}
    >
      <div className="w-full h-full rounded-full overflow-hidden flex items-center justify-center">
        {children}
      </div>
    </div>
  );
};

