import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { MessageSquare, ArrowDown, SendHorizonal } from 'lucide-react';
import { GlassPanel } from './GlassPanel';
import { useRoomStore } from '@/store/useRoomStore';
import { useAuth } from '@/context/AuthContext';

/** How close to the bottom counts as "following the conversation", in pixels. */
const NEAR_BOTTOM_PX = 48;

/**
 * Room chat. Auto-scrolls only while the reader is already near the bottom; if they have
 * scrolled up to read back, new messages queue behind a "N new messages" pill instead of
 * yanking the viewport. System lines (joins, leaves, session events) render muted.
 */
export const RoomChatPanel: React.FC = () => {
  const { user } = useAuth();
  const messages = useRoomStore((s) => s.messages);
  const sendChatMessage = useRoomStore((s) => s.sendChatMessage);

  const scrollRef = useRef<HTMLDivElement>(null);
  const [draft, setDraft] = useState('');
  const [isPinned, setIsPinned] = useState(true);
  const [unread, setUnread] = useState(0);

  const scrollToBottom = useCallback((behavior: ScrollBehavior = 'smooth') => {
    const el = scrollRef.current;
    if (!el) return;
    el.scrollTo({ top: el.scrollHeight, behavior });
    setIsPinned(true);
    setUnread(0);
  }, []);

  const handleScroll = () => {
    const el = scrollRef.current;
    if (!el) return;
    const nearBottom = el.scrollHeight - el.scrollTop - el.clientHeight <= NEAR_BOTTOM_PX;
    setIsPinned(nearBottom);
    if (nearBottom) setUnread(0);
  };

  // Runs before paint so a followed conversation never visibly jumps.
  useLayoutEffect(() => {
    if (isPinned) {
      const el = scrollRef.current;
      if (el) el.scrollTop = el.scrollHeight;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [messages.length]);

  useEffect(() => {
    if (!isPinned && messages.length > 0) setUnread((n) => n + 1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [messages.length]);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    const text = draft.trim();
    if (!text) return;
    sendChatMessage(text);
    setDraft('');
    scrollToBottom();
  };

  return (
    <GlassPanel
      title="Chat"
      icon={MessageSquare}
      className="flex-1 min-h-0"
      // Chat owns its own scroll container so it can tell whether the reader is pinned
      // to the bottom; the panel's default scroller is turned off here.
      bodyClassName="overflow-hidden flex flex-col"
    >
      <div className="flex flex-col flex-1 min-h-0">
        <div
          ref={scrollRef}
          onScroll={handleScroll}
          className="flex-1 min-h-0 overflow-y-auto custom-scrollbar px-3 py-2 space-y-1.5"
        >
          {messages.length === 0 ? (
            <p className="text-[12px] text-white/40 text-center py-6 px-2">
              Say hello when you&apos;re ready.
            </p>
          ) : (
            messages.map((msg) => {
              if (msg.kind === 'system') {
                return (
                  <p key={msg.id} className="text-[11px] text-white/40 text-center py-1">
                    {msg.text}
                  </p>
                );
              }

              const isMe = msg.user._id === user?._id;
              return (
                <div key={msg.id} className="space-y-0.5">
                  <div className="flex items-baseline gap-1.5">
                    <span
                      className={`text-[11px] font-semibold truncate max-w-[140px] ${
                        isMe ? 'text-white' : 'text-white/70'
                      }`}
                    >
                      {isMe ? 'You' : msg.user.name}
                    </span>
                    <span className="text-[10px] text-white/30 shrink-0">{msg.timestamp}</span>
                  </div>
                  <p className="text-[13px] text-white/85 leading-snug break-words">{msg.text}</p>
                </div>
              );
            })
          )}
        </div>

        {unread > 0 && (
          <div className="relative">
            <button
              onClick={() => scrollToBottom()}
              className="absolute bottom-1 left-1/2 -translate-x-1/2 inline-flex items-center gap-1.5 bg-white text-black text-[11px] font-bold px-3 py-1 rounded-full shadow-md whitespace-nowrap cursor-pointer"
            >
              <ArrowDown className="w-3 h-3" aria-hidden="true" />
              <span>
                {unread} new {unread === 1 ? 'message' : 'messages'}
              </span>
            </button>
          </div>
        )}

        <form onSubmit={handleSend} className="p-3 pt-2 border-t border-white/10 shrink-0">
          <div className="flex items-center gap-2 pl-3 pr-1.5 py-1 rounded-full bg-white/5 border border-white/10 focus-within:border-white/25 transition-colors">
            <input
              type="text"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder="Message the room"
              aria-label="Message the room"
              maxLength={300}
              className="flex-1 min-w-0 bg-transparent text-[13px] text-white placeholder:text-white/35 focus:outline-none py-1"
            />
            <button
              type="submit"
              disabled={!draft.trim()}
              title="Send message"
              aria-label="Send message"
              className="w-7 h-7 shrink-0 inline-flex items-center justify-center rounded-full bg-white text-black disabled:opacity-30 disabled:cursor-not-allowed hover:bg-white/90 transition-colors cursor-pointer"
            >
              <SendHorizonal className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        </form>
      </div>
    </GlassPanel>
  );
};
