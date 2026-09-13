import React from 'react';
import { Crown, Flame, Moon, Sparkles, Star, Zap } from 'lucide-react';

interface ProfileFrameProps {
  frameId?: string;
  children: React.ReactNode;
  className?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
}

interface FrameDefinition {
  border: string;
  glow: string;
  gradient: string;
  accentIcon?: React.ReactNode;
  accentPosition?: string;
  svgRing?: React.ReactNode;
}

const FRAME_DEFINITIONS: Record<string, FrameDefinition> = {
  default: {
    border: 'border-white/20',
    glow: '',
    gradient: 'from-neutral-700/40 to-neutral-800/40',
  },
  starter: {
    border: 'border-blue-400',
    glow: 'shadow-[0_0_12px_rgba(96,165,250,0.5)] ring-1 ring-blue-400/40',
    gradient: 'from-blue-500 to-cyan-400',
  },
  focus_ring: {
    border: 'border-teal-400',
    glow: 'shadow-[0_0_14px_rgba(45,212,191,0.5)] ring-1 ring-teal-400/50',
    gradient: 'from-teal-400 to-emerald-400',
    accentIcon: <Zap className="w-2.5 h-2.5 fill-teal-300 text-teal-300" />,
    accentPosition: '-top-1 -right-1 bg-teal-950 border-teal-400',
  },
  streak_halo: {
    border: 'border-amber-400',
    glow: 'shadow-[0_0_16px_rgba(251,191,36,0.6)] ring-1 ring-amber-400/50',
    gradient: 'from-amber-400 to-orange-400',
    accentIcon: <Flame className="w-2.5 h-2.5 fill-amber-400 text-amber-400" />,
    accentPosition: '-top-1 -right-1 bg-amber-950 border-amber-400',
  },
  room_builder: {
    border: 'border-purple-400',
    glow: 'shadow-[0_0_14px_rgba(192,132,252,0.5)] ring-1 ring-purple-400/50',
    gradient: 'from-purple-400 to-indigo-400',
    accentIcon: <Star className="w-2.5 h-2.5 fill-purple-400 text-purple-400" />,
    accentPosition: '-top-1 -right-1 bg-purple-950 border-purple-400',
  },
  night_glow: {
    border: 'border-indigo-400',
    glow: 'shadow-[0_0_14px_rgba(129,140,248,0.55)] ring-1 ring-indigo-400/50',
    gradient: 'from-indigo-400 to-blue-500',
    accentIcon: <Moon className="w-2.5 h-2.5 fill-indigo-300 text-indigo-300" />,
    accentPosition: '-top-1 -right-1 bg-indigo-950 border-indigo-400',
  },
  marathon_flame: {
    border: 'border-rose-400',
    glow: 'shadow-[0_0_18px_rgba(251,113,133,0.6)] ring-1 ring-rose-400/50',
    gradient: 'from-rose-400 to-pink-500',
    accentIcon: <Flame className="w-2.5 h-2.5 fill-rose-400 text-rose-400" />,
    accentPosition: '-top-1 -right-1 bg-rose-950 border-rose-400',
  },
  elite_aura: {
    border: 'border-orange-400',
    glow: 'shadow-[0_0_20px_rgba(251,146,60,0.65)] ring-2 ring-orange-400/50',
    gradient: 'from-orange-400 to-amber-500',
    accentIcon: <Sparkles className="w-2.5 h-2.5 fill-orange-300 text-orange-300" />,
    accentPosition: '-top-1.5 -right-1.5 bg-orange-950 border-orange-400',
  },
  vanguard_crown: {
    border: 'border-pink-400',
    glow: 'shadow-[0_0_22px_rgba(244,114,182,0.7)] ring-2 ring-pink-400/60',
    gradient: 'from-pink-400 via-purple-400 to-pink-500',
    accentIcon: <Crown className="w-3 h-3 fill-pink-300 text-pink-300" />,
    accentPosition: '-top-2 left-1/2 -translate-x-1/2 bg-pink-950 border-pink-400',
  },
  legendary_crest: {
    border: 'border-amber-300 animate-legendary-shimmer',
    glow: 'shadow-[0_0_24px_rgba(252,211,77,0.75)] ring-2 ring-amber-300/60',
    gradient: 'from-amber-300 via-yellow-400 to-amber-500',
    accentIcon: <Star className="w-3 h-3 fill-amber-300 text-amber-300" />,
    accentPosition: '-top-2 left-1/2 -translate-x-1/2 bg-amber-950 border-amber-300',
  },
};

export const ProfileFrame: React.FC<ProfileFrameProps> = ({
  frameId = 'default',
  children,
  className = '',
}) => {
  const frame = FRAME_DEFINITIONS[frameId] || FRAME_DEFINITIONS.default;

  return (
    <div
      className={`relative inline-flex items-center justify-center rounded-full p-[2.5px] border transition-all duration-300 ${frame.border} ${frame.glow} ${className}`}
      data-frame-id={frameId}
    >
      {/* Decorative SVG Ring Overlay */}
      {frameId !== 'default' && (
        <svg
          className="absolute inset-0 w-full h-full pointer-events-none rounded-full"
          viewBox="0 0 100 100"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <circle
            cx="50"
            cy="50"
            r="47"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeDasharray={frameId === 'focus_ring' ? '4 3' : undefined}
            className="opacity-40 text-current"
          />
        </svg>
      )}

      {/* Frame Accent Badge (Visible on larger containers) */}
      {frame.accentIcon && (
        <div
          className={`absolute z-10 rounded-full p-0.5 border shadow-md flex items-center justify-center pointer-events-none ${frame.accentPosition}`}
        >
          {frame.accentIcon}
        </div>
      )}

      {/* Inner Avatar Content */}
      <div className="w-full h-full rounded-full overflow-hidden flex items-center justify-center">
        {children}
      </div>
    </div>
  );
};
