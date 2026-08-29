import React, { useEffect, useRef } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';

interface RoomPopoverProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  /** Which edge the popover hangs from, relative to its trigger. */
  align?: 'left' | 'right';
  width?: string;
}

/**
 * A compact popover for the room header and control bar (invite, settings, more).
 *
 * The spec is emphatic that these stay small — "Do not open a giant page" (§23) — and that
 * Escape closes them with focus returning to the trigger (§41). Focus is not stolen on
 * open, so keyboard users stay on the button they pressed.
 *
 * Must be rendered inside a `relative` wrapper alongside its trigger.
 */
export const RoomPopover: React.FC<RoomPopoverProps> = ({
  isOpen,
  onClose,
  title,
  children,
  align = 'right',
  width = 'w-64',
}) => {
  const panelRef = useRef<HTMLDivElement>(null);
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onClose();
      }
    };

    const handlePointerDown = (e: PointerEvent) => {
      const panel = panelRef.current;
      if (!panel) return;
      const target = e.target as Node;
      // The trigger lives in the same relative wrapper, so closing on its own click is
      // left to the trigger's onClick toggle rather than handled twice here.
      if (!panel.parentElement?.contains(target)) onClose();
    };

    document.addEventListener('keydown', handleKeyDown);
    document.addEventListener('pointerdown', handlePointerDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('pointerdown', handlePointerDown);
    };
  }, [isOpen, onClose]);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          ref={panelRef}
          role="dialog"
          aria-label={title}
          initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -6, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -6, scale: 0.98 }}
          transition={{ duration: 0.2, ease: 'easeOut' }}
          className={`focusroom-glass absolute top-[calc(100%+8px)] ${
            align === 'right' ? 'right-0' : 'left-0'
          } ${width} z-60 rounded-(--fr-radius-md) p-3 origin-top`}
        >
          <p className="text-[12px] font-semibold text-(--fr-text) mb-2.5">{title}</p>
          {children}
        </motion.div>
      )}
    </AnimatePresence>
  );
};
