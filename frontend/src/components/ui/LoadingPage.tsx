import React from 'react';
import { CLOUDINARY_ASSETS } from '@/constants/cloudinaryAssets';

interface LoadingPageProps {
  customMessage?: string;
}

export const LoadingPage: React.FC<LoadingPageProps> = ({ customMessage }) => {
  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#FAF9F5] text-[#191918] transition-opacity duration-300 select-none">
      {/* Background Soft Glow */}
      <div className="absolute w-72 h-72 rounded-full bg-indigo-500/5 blur-3xl pointer-events-none" />

      {/* Main Content Box */}
      <div className="relative flex flex-col items-center max-w-sm w-full p-8 text-center z-10 animate-fade-in">
        {/* Brand Icon with Gentle Breathing Pulse */}
        <div className="relative mb-5 group">
          <div className="absolute -inset-2 rounded-2xl bg-indigo-500/10 blur-md animate-pulse" />
          <img
            src={CLOUDINARY_ASSETS.iconDark}
            alt="StudyAlone"
            className="relative h-12 w-12 object-contain drop-shadow-sm transition-transform duration-500"
          />
        </div>

        {/* Brand Name */}
        <h1 className="font-serif text-2xl font-bold tracking-tight text-[#191918] mb-1">
          StudyAlone
        </h1>

        {/* Optional Custom Message or Clean Status Indicator */}
        <p className="text-xs text-[#75736C] font-medium tracking-wide min-h-[20px] mb-6">
          {customMessage || 'Loading...'}
        </p>

        {/* Sleek Minimal Indeterminate Progress Bar */}
        <div className="w-36 h-1 bg-[#EFECE6] rounded-full overflow-hidden relative">
          <div className="absolute inset-y-0 bg-[#191918] rounded-full animate-indeterminate-loader" />
        </div>
      </div>

      {/* CSS Keyframes for Indeterminate Bar */}
      <style>{`
        @keyframes indeterminateLoader {
          0% {
            left: -40%;
            width: 40%;
          }
          50% {
            left: 20%;
            width: 60%;
          }
          100% {
            left: 100%;
            width: 40%;
          }
        }
        .animate-indeterminate-loader {
          animation: indeterminateLoader 1.4s cubic-bezier(0.4, 0, 0.6, 1) infinite;
        }
      `}</style>
    </div>
  );
};

