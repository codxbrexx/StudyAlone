import React from 'react';

interface LoadingPageProps {
  customMessage?: string;
}

/**
 * Full-screen loading state shown by AppRoutes' Suspense boundary, ProtectedRoute,
 * and the auth pages while a lazy chunk loads.
 *
 * Deliberately has zero network dependencies (no remote logo fetch) — this is the
 * most latency-sensitive screen in the app, so it must never itself wait on a request.
 * The mark is a plain inline SVG: a two-arc ring that counter-rotates, which reads as
 * "in progress" without borrowing a spinner shape from any specific design system.
 */
export const LoadingPage: React.FC<LoadingPageProps> = ({ customMessage }) => {
  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#FAF9F5] text-[#191918] select-none">
      <div className="flex flex-col items-center gap-5">
        <svg
          width="40"
          height="40"
          viewBox="0 0 40 40"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          <circle cx="20" cy="20" r="17" stroke="#E5E3DC" strokeWidth="2.5" />
          <path
            d="M20 3 A17 17 0 0 1 37 20"
            stroke="#191918"
            strokeWidth="2.5"
            strokeLinecap="round"
            className="origin-center animate-[loading-spin_0.9s_linear_infinite]"
          />
          <path
            d="M20 37 A17 17 0 0 1 3 20"
            stroke="#191918"
            strokeWidth="2.5"
            strokeLinecap="round"
            opacity="0.35"
            className="origin-center animate-[loading-spin-reverse_1.4s_linear_infinite]"
          />
        </svg>

        <p className="text-xs text-[#8C8B85] font-medium tracking-wide min-h-[16px]">
          {customMessage || 'Loading'}
        </p>
      </div>

      <style>{`
        @keyframes loading-spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        @keyframes loading-spin-reverse {
          from { transform: rotate(0deg); }
          to { transform: rotate(-360deg); }
        }
        @media (prefers-reduced-motion: reduce) {
          svg path { animation: none !important; }
        }
      `}</style>
    </div>
  );
};
