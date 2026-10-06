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
        className="w-full flex flex-col gap-1.5 overflow-y-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden pointer-events-auto max-h-full pb-2"
        style={{ WebkitMaskImage: 'linear-gradient(to bottom, transparent, black 20%, black 100%)' }}
      >
        <AnimatePresence initial={false}>
          {messages.map((msg) => {
            const isMe = msg.user._id === user?._id;
            const isSystem = msg.kind === 'system';

            return (
              <motion.div
                key={msg.id}
                initial={{ opacity: 0, y: 6, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, transition: { duration: 0.2 } }}
                transition={{ duration: 0.2 }}
                className={`flex flex-col ${ isSystem ? 'items-center' : isMe ? 'items-end' : 'items-start' }`}
              >
                {isSystem ? (
                  <span className="text-white/40 italic text-[11px] bg-black/20 px-2 py-0.5 rounded-full">
                    {msg.text}
                  </span>
                ) : (
                  <>
                    {!isMe && (
                      <span className="text-[10px] text-white/50 font-semibold ml-1 mb-0.5">
                        {msg.user.name}
                      </span>
                    )}
                    <div
                      className={`max-w-[80%] px-2.5 py-1.5 rounded-2xl break-words ${
                        isMe
                          ? 'bg-[#2563eb] text-white rounded-br-sm'
                          : 'bg-[#2a2a2b]/90 text-white/90 rounded-bl-sm border border-white/5'
                      }`}
                    >
                      <p className="text-[12px] leading-snug">{msg.text}</p>
                      <div className={`flex items-center gap-0.5 justify-end mt-0.5 ${ isMe ? 'text-blue-200/60' : 'text-white/30' }`}>
                        <span className="text-[9px]">{msg.timestamp}</span>
                        {isMe && (
                          <svg className="w-2.5 h-2.5" viewBox="0 0 16 11" fill="none">
                            <path d="M1 5.5L5 9.5L10 3" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/>
                            <path d="M6 5.5L10 9.5L15 3" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/>
                          </svg>
                        )}
                      </div>
                    </div>
                  </>
                )}
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </div>
  );
};
