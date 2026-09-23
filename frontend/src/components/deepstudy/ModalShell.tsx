import React, { useEffect } from 'react';
import { X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface ModalShellProps {
  isOpen: boolean;
  onClose: () => void;
  title?: React.ReactNode;
  children: React.ReactNode;
  maxWidth?: string; // e.g. 'max-w-xl', 'max-w-2xl', 'max-w-4xl'
  className?: string;
  headerRight?: React.ReactNode;
}

export const ModalShell: React.FC<ModalShellProps> = ({
  isOpen,
  onClose,
  title,
  children,
  maxWidth = 'max-w-xl',
  className = '',
  headerRight,
}) => {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center p-2.5 sm:p-6 overflow-hidden"
        >
          {/* Backdrop (clean transparent, no dark shade or dimming) */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            className="fixed inset-0 bg-transparent"
          />

          {/* Modal Content - stopPropagation ensures clicking inside card does not close modal */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 10 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
            onClick={(e) => e.stopPropagation()}
            className={`relative w-full ${maxWidth} max-h-[calc(100dvh-1.5rem)] sm:max-h-[calc(100dvh-3rem)] flex flex-col bg-[#1e1e1f] border border-[#343435] rounded-2xl shadow-2xl z-10 text-white font-sans overflow-hidden ${className}`}
            style={{ maxWidth: maxWidth === 'max-w-3xl' ? '48rem' : undefined }}
          >
            {/* Header */}
            {(title || headerRight) && (
              <div className="flex items-center justify-between px-3.5 sm:px-6 py-3 sm:py-4 border-b border-[#343435] shrink-0">
                <div className="text-base sm:text-lg font-bold tracking-tight text-white flex items-center gap-2 sm:gap-3 truncate">
                  {title}
                </div>
                <div className="flex items-center gap-2 sm:gap-3 shrink-0">
                  {headerRight}
                  <button
                    onClick={onClose}
                    className="text-white/60 hover:text-white transition-colors p-1.5 rounded-lg hover:bg-white/10"
                    aria-label="Close modal"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
              </div>
            )}

            {/* If title is not supplied but close button is needed */}
            {!title && !headerRight && (
              <button
                onClick={onClose}
                className="absolute top-4 right-4 text-white/60 hover:text-white transition-colors p-1.5 rounded-lg hover:bg-white/10 z-20"
                aria-label="Close modal"
              >
                <X className="w-5 h-5" />
              </button>
            )}

            {/* Body */}
            <div className="p-3.5 sm:p-6 overflow-y-auto custom-scrollbar flex-1 min-h-0">{children}</div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
