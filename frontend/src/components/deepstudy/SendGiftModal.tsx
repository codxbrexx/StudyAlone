import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Star, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { useLeaderboardStore } from '@/store/useLeaderboardStore';
import type { LeaderboardUser } from '@/store/useLeaderboardStore';
import { useAuth } from '@/context/AuthContext';

interface GiftItem {
  id: string;
  name: string;
  emoji?: string;
  stickerText?: string;
  cost: number;
  bgColor: string;
  textColor?: string;
}

const GIFTS_CATALOG: GiftItem[] = [
  { id: 'apple', name: 'Apple', emoji: '🍎', cost: 1, bgColor: 'bg-[#ff7b7b]' },
  { id: 'bicycle', name: 'Bicycle', emoji: '🚲', cost: 1, bgColor: 'bg-[#64dfdf]' },
  { id: 'book', name: 'Book', emoji: '📖', cost: 1, bgColor: 'bg-[#ffd166]' },
  { id: 'camera', name: 'Camera', emoji: '📷', cost: 1, bgColor: 'bg-[#ff99c8]' },
  { id: 'coffee', name: 'Coffee Cup', emoji: '☕️', cost: 1, bgColor: 'bg-[#ffb703]' },
  { id: 'pizza', name: 'Pizza', emoji: '🍕', cost: 1, bgColor: 'bg-[#ffe49e]' },
  { id: 'bulb', name: 'Light Bulb', emoji: '💡', cost: 1, bgColor: 'bg-[#e2f17d]' },
  { id: 'headphones', name: 'Headphones', emoji: '🎧', cost: 1, bgColor: 'bg-[#d8bbff]' },
  {
    id: 'keep_going',
    name: 'Keep Going',
    stickerText: 'KEEP GOING',
    emoji: '🔄',
    cost: 2,
    bgColor: 'bg-[#fb7185]',
    textColor: 'text-white',
  },
  {
    id: 'goal_set',
    name: 'Goal Set',
    stickerText: 'GOAL SET',
    emoji: '🎯',
    cost: 3,
    bgColor: 'bg-[#ffb703]',
    textColor: 'text-black',
  },
  {
    id: 'good_job',
    name: 'Good Job',
    stickerText: 'GOOD JOB',
    emoji: '👍',
    cost: 3,
    bgColor: 'bg-[#4ea8de]',
    textColor: 'text-white',
  },
  {
    id: 'success',
    name: 'Success!',
    stickerText: 'SUCCESS!',
    emoji: '⭐️',
    cost: 3,
    bgColor: 'bg-[#52b788]',
    textColor: 'text-white',
  },
  {
    id: 'study_time',
    name: 'Study Time',
    stickerText: 'STUDY TIME',
    emoji: '📚',
    cost: 3,
    bgColor: 'bg-[#b5179e]',
    textColor: 'text-white',
  },
  {
    id: 'take_break',
    name: 'Take A Break',
    stickerText: 'TAKE A BREAK',
    emoji: '☕️',
    cost: 3,
    bgColor: 'bg-[#f77f00]',
    textColor: 'text-white',
  },
  {
    id: 'almost_there',
    name: 'Almost There',
    stickerText: 'ALMOST THERE',
    emoji: '🔥',
    cost: 3,
    bgColor: 'bg-[#7209b7]',
    textColor: 'text-white',
  },
];

interface SendGiftModalProps {
  isOpen: boolean;
  targetUser: LeaderboardUser | null;
  onClose: () => void;
}

export const SendGiftModal: React.FC<SendGiftModalProps> = ({
  isOpen,
  targetUser,
  onClose,
}) => {
  const { sendGift } = useLeaderboardStore();
  const { user, updateUser } = useAuth();
  const userCoins = user?.points ?? 0;
  const [sendingGiftId, setSendingGiftId] = useState<string | null>(null);

  if (!isOpen || !targetUser) return null;

  const handleSelectGift = async (gift: GiftItem) => {
    if (userCoins < gift.cost) {
      toast.error("You don't have enough coins to send this gift!");
      return;
    }

    setSendingGiftId(gift.id);
    try {
      await sendGift(targetUser.userId, targetUser.name, {
        giftId: gift.id,
        giftName: gift.name,
        emoji: gift.emoji || '',
        cost: gift.cost,
      });
      // Optimistically deduct coins from local user state
      updateUser({ points: Math.max(0, userCoins - gift.cost) });
      setTimeout(() => {
        setSendingGiftId(null);
        onClose();
      }, 300);
    } catch {
      // The store already showed why it failed.
      setSendingGiftId(null);
    }
  };

  return (
    <AnimatePresence>
      <div onClick={onClose} className="fixed inset-0 z-50 flex items-center justify-center p-4">
        {/* Transparent Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-transparent"
        />

        {/* Modal Window Card */}
        <motion.div
          onClick={(e) => e.stopPropagation()}
          initial={{ opacity: 0, scale: 0.9, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.9, y: 15 }}
          transition={{ duration: 0.2 }}
          className="relative w-full max-w-lg bg-[#1e1e1f] border border-[#343435] rounded-3xl p-6 shadow-2xl text-white font-sans select-none overflow-hidden space-y-4 z-10"
        >
          {/* Header */}
          <div className="text-center relative">
            <button
              type="button"
              onClick={onClose}
              className="absolute top-0 right-0 text-white/40 hover:text-white transition-colors p-1.5 rounded-lg cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
            <h2 className="text-lg font-bold text-white">
              Send Gift to <span className="text-emerald-400 font-extrabold">{targetUser.name}</span>
            </h2>
            <p className="text-xs text-white/50 font-normal mt-0.5">
              Brighten someone's study day!
            </p>
          </div>

          {/* Grid of Gift Cards */}
          <div className="grid grid-cols-4 gap-3 max-h-[380px] overflow-y-auto p-1 scrollbar-none [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
            {GIFTS_CATALOG.map((gift) => {
              const isSending = sendingGiftId === gift.id;
              return (
                <motion.button
                  key={gift.id}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  type="button"
                  onClick={() => handleSelectGift(gift)}
                  disabled={isSending}
                  className={`relative flex flex-col items-center justify-between p-3 rounded-2xl ${gift.bgColor} shadow-md hover:shadow-xl transition-all cursor-pointer aspect-square border border-black/10`}
                >
                  {/* Gift Icon or Graphic Badge */}
                  <div className="flex-1 flex flex-col items-center justify-center text-center">
                    {gift.emoji && (
                      <span className="text-3xl filter drop-shadow-md select-none">
                        {gift.emoji}
                      </span>
                    )}
                    {gift.stickerText && (
                      <span
                        className={`text-[9px] font-black uppercase tracking-tighter mt-1 leading-tight px-1 rounded ${
                          gift.textColor || 'text-black'
                        }`}
                      >
                        {gift.stickerText}
                      </span>
                    )}
                  </div>

                  {/* Star Cost Badge */}
                  <div className="bg-black/20 backdrop-blur-sm border border-black/10 px-2 py-0.5 rounded-full flex items-center gap-1 shadow-sm mt-1">
                    <span className="text-[11px] font-extrabold text-black">{gift.cost}</span>
                    <Star className="w-3 h-3 text-amber-400 fill-amber-400" />
                  </div>

                  {isSending && (
                    <div className="absolute inset-0 bg-black/40 rounded-2xl flex items-center justify-center">
                      <Loader2 className="w-5 h-5 text-white animate-spin" />
                    </div>
                  )}
                </motion.button>
              );
            })}
          </div>

          {/* Footer balance indicator */}
          <div className="pt-2 text-center border-t border-white/5">
            <span className="text-xs font-semibold text-white/50">
              You have <strong className="text-white font-extrabold">{userCoins} coins</strong>
            </span>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
