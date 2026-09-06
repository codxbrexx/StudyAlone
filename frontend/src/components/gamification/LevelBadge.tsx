import React from 'react';
import { getLevelDef } from '@/utils/levelUtils';

interface LevelBadgeProps {
  level: number;
  size?: 'xs' | 'sm' | 'md' | 'lg';
  showTitle?: boolean;
  className?: string;
}

export const LevelBadge: React.FC<LevelBadgeProps> = ({
  level,
  size = 'sm',
  showTitle = false,
  className = '',
}) => {
  const def = getLevelDef(level);

  const sizeClasses = {
    xs: 'text-[9px] px-1.5 py-0.2 gap-1 rounded-md',
    sm: 'text-[10px] px-2 py-0.5 gap-1.5 rounded-lg',
    md: 'text-xs px-2.5 py-1 gap-2 rounded-xl',
    lg: 'text-sm px-3.5 py-1.5 gap-2.5 rounded-2xl font-bold',
  }[size];

  return (
    <span
      className={`inline-flex items-center font-mono font-semibold backdrop-blur-md border ${def.borderClass} ${def.bgClass} ${sizeClasses} ${className}`}
      style={{ color: def.accentHex }}
      aria-label={`Level ${def.level} ${def.title}`}
      title={`Level ${def.level} — ${def.title} (Requires ${def.minXP.toLocaleString()} XP)`}
    >
      <span className="opacity-90 font-extrabold tracking-wider">
        L{def.level}
      </span>
      {showTitle && (
        <span className="font-sans font-medium opacity-90 truncate max-w-[120px] sm:max-w-none">
          {def.title}
        </span>
      )}
    </span>
  );
};

