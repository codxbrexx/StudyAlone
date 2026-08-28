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
    sm: 'w-8 h-8 p-1.5 rounded-lg text-xs',
    md: 'w-9 h-9 p-2 rounded-xl text-sm',
    lg: 'w-12 h-12 p-3 rounded-2xl text-base',
  };

  return (
    <button
      title={label}
      aria-label={label}
      className={`inline-flex items-center justify-center transition-all cursor-pointer ${sizeClasses[size]} ${
        isActive
          ? activeClassName
          : 'bg-black/40 hover:bg-black/60 text-white/80 hover:text-white border border-white/10 backdrop-blur-md'
      } ${className}`}
      {...props}
    >
      {icon}
    </button>
  );
};
