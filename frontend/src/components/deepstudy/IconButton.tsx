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
    md: 'w-10 h-10 p-2 rounded-xl text-sm',
    lg: 'w-10 h-10 p-3 rounded-2xl text-base',
  };

  return (
    <button
      title={label}
      aria-label={label}
      className={`inline-flex items-center justify-center transition-all cursor-pointer shadow-sm ${sizeClasses[size]} ${
        isActive
          ? activeClassName
          : 'bg-black/15 hover:bg-black/35 text-white border border-white/5 backdrop-blur-md'
      } ${className}`}
      {...props}
    >
      {icon}
    </button>
  );
};
