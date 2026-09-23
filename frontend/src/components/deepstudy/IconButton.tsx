import React from 'react';

interface IconButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  icon: React.ReactNode;
  isActive?: boolean;
  size?: 'sm' | 'md' | 'lg';
  label?: string;
  className?: string;
  activeClassName?: string;
}

export const IconButton: React.FC<IconButtonProps> = ({
  icon,
  isActive = false,
  size = 'md',
  label,
  className = '',
  activeClassName = 'bg-white text-black font-bold shadow-md',
  ...props
}) => {
  const sizeClasses = {
    sm: 'w-9 h-9 p-2 rounded-xl text-xs',
    md: 'w-11 h-11 p-2.5 rounded-xl text-sm',
    lg: 'w-12 h-12 p-3 rounded-2xl text-base',
  };

  return (
    <div className="relative group/btn flex items-center justify-center shrink-0">
      <button
        title={label}
        aria-label={label}
        className={`inline-flex items-center justify-center transition-all duration-200 cursor-pointer shadow-sm ${sizeClasses[size]} ${
          isActive
            ? activeClassName
            : 'bg-black/25 hover:bg-black/40 text-white hover:text-white border border-white/10 hover:border-white/20 backdrop-blur-md hover:scale-105 active:scale-95'
        } ${className}`}
        {...props}
      >
        {icon}
      </button>

      {/* Floating Hover & Focus Tooltip: Displays icon text on hover and keyboard focus */}
      {label && (
        <div
          role="tooltip"
          className="pointer-events-none absolute -top-10 left-1/2 -translate-x-1/2 opacity-0 group-hover/btn:opacity-100 group-hover/btn:-translate-y-1 group-focus-within/btn:opacity-100 group-focus-within/btn:-translate-y-1 transition-all duration-200 z-50 whitespace-nowrap px-2.5 py-1 rounded-lg bg-[#1e1e1f]/95 text-white text-[11px] font-semibold tracking-tight border border-[#343435] shadow-[0_4px_20px_rgba(0,0,0,0.7)] backdrop-blur-md"
        >
          {label}
          <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-2 h-2 bg-[#1e1e1f] border-r border-b border-[#343435] rotate-45" />
        </div>
      )}
    </div>
  );
};
