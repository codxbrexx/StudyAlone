import React, { useRef, useState, useLayoutEffect } from 'react';
import { useRoomStore } from '@/store/useRoomStore';
import { useAuth } from '@/context/AuthContext';
import { motion, AnimatePresence } from 'framer-motion';

export const RoomChat: React.FC = () => {
  const { user } = useAuth();
  const messages = useRoomStore((s) => s.messages);
  const scrollRef = useRef<HTMLDivElement>(null);
  const [isPinned, setIsPinned] = useState(true);

  const handleScroll = () => {
    const el = scrollRef.current;
    if (!el) return;
    const nearBottom = el.scrollHeight - el.scrollTop - el.clientHeight <= 30;
    setIsPinned(nearBottom);
  };

  useLayoutEffect(() => {
    if (isPinned) {
      const el = scrollRef.current;
      if (el) el.scrollTop = el.scrollHeight;
    }
  }, [messages.length, isPinned]);

  return (
    <div className="fixed bottom-32 right-6 z-40 w-80 h-96 flex flex-col justify-end pointer-events-none select-none overflow-hidden">
      <div 
        ref={scrollRef}
        onScroll={handleScroll}
        className="w-full flex flex-col gap-2 overflow-y-auto [scrollbar-width:none] pointer-events-auto max-h-full pb-2"
        style={{ WebkitMaskImage: 'linear-gradient(to bottom, transparent, black 20%, black 100%)' }}
      >
        <AnimatePresence initial={false}>
          {messages.map((msg) => {
            const isMe = msg.user._id === user?._id;
            const isSystem = msg.kind === 'system';

            return (
              <motion.div
                key={msg.id}
                initial={{ opacity: 0, x: -10, scale: 0.95 }}
                animate={{ opacity: 1, x: 0, scale: 1 }}
                exit={{ opacity: 0, transition: { duration: 0.2 } }}
                transition={{ duration: 0.2 }}
                className={`text-[13px] leading-snug break-words px-2 py-1 rounded-lg ${
                  isSystem
                    ? 'text-white/50 italic text-center text-[11px]'
                    : 'text-white/90 drop-shadow-md'
                }`}
              >
                {!isSystem && (
                  <span className={`font-bold mr-2 ${isMe ? 'text-[#408fff]' : 'text-emerald-400'}`}>
                    {msg.user.name}:
                  </span>
                )}
                <span className={isSystem ? 'bg-black/20 px-2 py-0.5 rounded-full' : ''}>
                  {msg.text}
                </span>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </div>
  );
};
