import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useBadgeStore, type Badge } from '@/store/useBadgeStore';
import { Sparkles, X, Check, Star } from 'lucide-react';

interface BadgeUnlockModalProps {
  badge?: Badge | null;
  onClose?: () => void;
}

const RARITY_THEMES = {
  common: {
    badge: 'bg-neutral-800 text-neutral-300 border-neutral-700',
    ring: 'border-neutral-500/40 bg-neutral-900',
    glow: 'shadow-[0_0_25px_rgba(163,163,163,0.2)]',
    label: 'Common Badge',
    accent: '#A3A3A3',
  },
  uncommon: {
    badge: 'bg-blue-950/80 text-blue-300 border-blue-500/40',
    ring: 'border-blue-500/50 bg-blue-950/40',
    glow: 'shadow-[0_0_30px_rgba(59,130,246,0.3)]',
    label: 'Uncommon Badge',
    accent: '#3B82F6',
  },
  rare: {
    badge: 'bg-purple-950/80 text-purple-300 border-purple-500/40',
    ring: 'border-purple-500/50 bg-purple-950/40',
    glow: 'shadow-[0_0_35px_rgba(168,85,247,0.35)]',
    label: 'Rare Badge',
    accent: '#A855F7',
  },
  epic: {
    badge: 'bg-amber-950/80 text-amber-300 border-amber-500/40',
    ring: 'border-amber-500/50 bg-amber-950/40',
    glow: 'shadow-[0_0_40px_rgba(245,158,11,0.4)]',
    label: 'Epic Badge',
    accent: '#F59E0B',
  },
  legendary: {
    badge: 'bg-gradient-to-r from-pink-950 via-purple-950 to-amber-950 text-pink-300 border-pink-500/50',
    ring: 'border-pink-500/60 bg-gradient-to-tr from-pink-950/60 via-purple-900/40 to-amber-950/60',
    glow: 'shadow-[0_0_50px_rgba(244,114,182,0.45)]',
    label: 'Legendary Badge',
    accent: '#F472B6',
  },
};

export const BadgeUnlockModal: React.FC<BadgeUnlockModalProps> = ({
  badge: propBadge,
  onClose: propOnClose,
}) => {
  const { recentUnlockedBadge, clearRecentBadge } = useBadgeStore();

  const activeBadge = propBadge !== undefined ? propBadge : recentUnlockedBadge;
  const handleClose = propOnClose || clearRecentBadge;

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        handleClose();
      }
    };
    if (activeBadge) {
      window.addEventListener('keydown', handleKeyDown);
    }
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeBadge, handleClose]);

  if (!activeBadge) return null;

  const rarity = activeBadge.rarity || 'common';
  const theme = RARITY_THEMES[rarity] || RARITY_THEMES.common;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[999] flex items-center justify-center p-4 bg-black/80 font-sans select-none animate-in fade-in duration-200">
        <motion.div
          initial={{ opacity: 0, scale: 0.9, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.9, y: 20 }}
          transition={{ type: 'spring', stiffness: 350, damping: 26 }}
          className="relative w-full max-w-md rounded-3xl bg-[#0B0E14] border border-[#1E2430] p-6 sm:p-8 text-center text-white shadow-2xl space-y-6 overflow-hidden"
        >
          {/* Top Decorative Sparkles */}
          <div className="absolute -top-12 left-1/2 -translate-x-1/2 w-48 h-24 bg-gradient-to-b from-white/10 to-transparent rounded-full blur-xl pointer-events-none" />

          {/* Close Button */}
          <button
            onClick={handleClose}
            className="absolute top-4 right-4 p-2 rounded-xl text-white/40 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
            aria-label="Close dialog"
          >
            <X className="w-5 h-5" />
          </button>

          {/* Badge Icon Pedestal */}
          <div className="relative mx-auto w-24 h-24 flex items-center justify-center">
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.1, type: 'spring', stiffness: 300, damping: 20 }}
              className={`w-24 h-24 rounded-3xl border-2 flex items-center justify-center text-5xl shadow-2xl ${theme.ring} ${theme.glow}`}
            >
              <span>{activeBadge.icon}</span>
            </motion.div>

            {/* Corner Star Accent */}
            <motion.div
              initial={{ rotate: -45, scale: 0 }}
              animate={{ rotate: 0, scale: 1 }}
              transition={{ delay: 0.25, type: 'spring' }}
              className="absolute -top-1.5 -right-1.5 w-7 h-7 rounded-full bg-amber-400 text-black flex items-center justify-center shadow-lg"
            >
              <Star className="w-4 h-4 fill-black" />
            </motion.div>
          </div>

          {/* Milestone Details */}
          <div className="space-y-2">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border text-[10px] font-extrabold uppercase tracking-widest shadow-sm">
              <span className={`px-2 py-0.5 rounded-full border ${theme.badge}`}>
                {theme.label}
              </span>
            </div>

            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
              {activeBadge.name}
            </h2>

            <p className="text-xs sm:text-sm text-neutral-300 font-medium max-w-xs mx-auto leading-relaxed">
              {activeBadge.description}
            </p>
          </div>

          {/* Reward Confirmation Banner */}
          <div className="bg-[#121620] border border-[#1E2430] rounded-2xl p-3.5 flex items-center justify-between text-xs text-neutral-300">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-amber-400" />
              <span className="font-semibold text-white">Achievement Unlocked</span>
            </div>
            <span className="font-mono text-emerald-400 font-bold uppercase tracking-wider text-[11px]">
              +50 XP Awarded
            </span>
          </div>

          {/* Claim Button */}
          <button
            onClick={handleClose}
            className="w-full py-3.5 px-6 rounded-2xl bg-white hover:bg-neutral-200 text-black font-extrabold text-sm shadow-xl transition-all cursor-pointer flex items-center justify-center gap-2"
          >
            <Check className="w-4 h-4 stroke-[3]" />
            <span>Awesome! Claim Badge</span>
          </button>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
