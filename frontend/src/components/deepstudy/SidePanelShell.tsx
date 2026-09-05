import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface SidePanelShellProps {
  isOpen: boolean;
  onClose: () => void;
  title?: React.ReactNode;
  children: React.ReactNode;
  headerRight?: React.ReactNode;
  width?: string; // e.g. 'w-80', 'w-96', 'w-[400px]'
  className?: string;
}

export const SidePanelShell: React.FC<SidePanelShellProps> = ({
  isOpen,
  onClose,
  title,
  children,
  headerRight,
  width = 'w-96',
  className = '',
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
        <div className="fixed inset-0 z-50 overflow-hidden flex justify-end">
          {/* Backdrop */}
          {/* Backdrop (clean transparent, no dark shade or dimming) */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/65 backdrop-blur-md"
            className="fixed inset-0 bg-transparent"
          />

          {/* Drawer Panel */}
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 220 }}
            className={`relative h-full ${width} max-w-full bg-[#0c0e14]/90 backdrop-blur-2xl border-l border-white/10 shadow-2xl z-10 text-white font-sans flex flex-col ${className}`}
            className={`relative h-full ${width} max-w-full bg-[#0c0e14]/35 backdrop-blur-2xl border-l border-white/20 shadow-2xl z-10 text-white font-sans flex flex-col ${className}`}
          >
            {/* Header */}
            {title && (
              <div className="flex items-center justify-between px-6 py-5 border-b border-white/10">
                <div className="text-base font-bold tracking-tight text-white flex items-center gap-3">
                  {title}
                </div>
                {headerRight && <div className="flex items-center gap-2">{headerRight}</div>}
              </div>
            )}

            {/* Body */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6">{children}</div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
