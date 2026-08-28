import React from 'react';

interface PrimaryButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  children: React.ReactNode;
  variant?: 'white' | 'dark' | 'outline';
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export const PrimaryButton: React.FC<PrimaryButtonProps> = ({
  children,
  variant = 'white',
  size = 'md',
  className = '',
  ...props
}) => {
  const sizeClasses = {
    sm: 'px-4 py-1.5 text-xs rounded-lg font-semibold',
    md: 'px-8 py-3 text-sm rounded-full font-bold',
    lg: 'px-12 py-4 text-base rounded-full font-bold',
  };

  const variantClasses = {
    white: 'bg-white text-black hover:bg-neutral-200 active:scale-[0.98]',
    dark: 'bg-white/10 text-white hover:bg-white/20 border border-white/10 active:scale-[0.98]',
    outline: 'bg-transparent text-white border border-white/20 hover:bg-white/10 active:scale-[0.98]',
  };

  return (
    <button
      className={`inline-flex items-center justify-center gap-2 tracking-wide transition-all shadow-sm disabled:opacity-50 disabled:pointer-events-none ${sizeClasses[size]} ${variantClasses[variant]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
};
