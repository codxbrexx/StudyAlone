
import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import {
  MessageSquare,
  ArrowDown,
  SendHorizonal,
  Hash,
  BookOpen,
  Flame,
  Crown,
  Shield,
  Sparkles,
  Pin,
  Target,
  Coffee,
  Zap,
  Loader2,
} from 'lucide-react';
import { GlassPanel } from './GlassPanel';
import { useRoomStore, type RoomChannel } from '@/store/useRoomStore';
import { useAuth } from '@/context/AuthContext';

/** How close to the bottom counts as "following the conversation", in pixels. */
const NEAR_BOTTOM_PX = 48;

const CHANNELS: { id: RoomChannel; label: string; icon: React.FC<{ className?: string }>; description: string }[] = [
  { id: 'general', label: 'general', icon: Hash, description: 'Peer discussion & study chatter' },
  { id: 'resources', label: 'resources', icon: BookOpen, description: 'Curated links, notes & study sheets' },
  { id: 'pomodoro-logs', label: 'pomodoro-logs', icon: Flame, description: 'Automated timer milestones & XP syncs' },
];

const QUICK_ACTIONS = [
  { label: 'Focusing', text: 'Focus block started. Dialing in!', icon: Target },
  { label: 'Break', text: 'Stepping away for a 5m breather.', icon: Coffee },
  { label: 'Synergy', text: 'Locked into study sprint synergy!', icon: Zap },
  { label: 'Notes', text: 'Reviewing key concepts & formulas.', icon: BookOpen },
];

/**
 * Discord-compatible Room Chat Panel.
 * Supports multi-channel routing (#general, #resources, #pomodoro-logs), role badges
 * (Host, Mod, Scholar), message pinning, and vector reaction chips.
 */
export const RoomChatPanel: React.FC = () => {
  const { user } = useAuth();
  const activeRoom = useRoomStore((s) => s.activeRoom);
  const messages = useRoomStore((s) => s.messages);
  const activeChannel = useRoomStore((s) => s.activeChannel);
  const channelLoading = useRoomStore((s) => s.channelLoading);
  const setActiveChannel = useRoomStore((s) => s.setActiveChannel);
  const sendChatMessage = useRoomStore((s) => s.sendChatMessage);
  const pinChatMessage = useRoomStore((s) => s.pinChatMessage);

  const scrollRef = useRef<HTMLDivElement>(null);
  const [draft, setDraft] = useState('');
  const [isPinned, setIsPinned] = useState(true);
  const [unread, setUnread] = useState(0);

  // Filter messages for current channel with fallback routing
  const channelMessages = messages.filter((m) => {
    const msgChan = m.channel || (m.kind === 'system' ? 'pomodoro-logs' : 'general');
    return msgChan === activeChannel;
  });

  const pinnedMessages = channelMessages.filter((m) => m.pinned);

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

  useLayoutEffect(() => {
    if (isPinned) {
      const el = scrollRef.current;
      if (el) el.scrollTop = el.scrollHeight;
    }
  }, [channelMessages.length]);

  useEffect(() => {
    if (!isPinned && channelMessages.length > 0) setUnread((n) => n + 1);
  }, [channelMessages.length]);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    const text = draft.trim();
    if (!text) return;
    sendChatMessage(text, activeChannel);
    setDraft('');
    scrollToBottom();
  };

  const handleQuickCheer = (cheerText: string) => {
    sendChatMessage(cheerText, activeChannel);
    scrollToBottom();
  };

  const isHost = (userId?: string) => {
    if (!userId || !activeRoom?.host) return false;
    const hostId = typeof activeRoom.host === 'object' ? activeRoom.host._id : activeRoom.host;
    return userId === hostId;
  };

  return (
    <GlassPanel
      title="Community Chat"
      icon={MessageSquare}
      className="flex-1 min-h-0"
      bodyClassName="overflow-hidden flex flex-col"
    >
      <div className="flex flex-col flex-1 min-h-0">
        {/* Discord Channel Switcher Bar */}
        <div className="px-2 pt-2 pb-1.5 border-b border-white/10 shrink-0 space-y-1.5">
          <div className="flex items-center gap-1 bg-black/40 p-1 rounded-lg border border-white/5">
            {CHANNELS.map((ch) => {
              const Icon = ch.icon;
              const isActive = activeChannel === ch.id;
              return (
                <button
                  key={ch.id}
                  type="button"
                  onClick={() => setActiveChannel(ch.id)}
                  className={`flex-1 flex items-center justify-center gap-1 py-1 rounded-md text-[11px] font-semibold transition-all cursor-pointer ${
                    isActive
                      ? 'bg-white/20 text-white shadow-xs'
                      : 'text-white/50 hover:text-white/80 hover:bg-white/5'
                  }`}
                >
                  <Icon className="w-3 h-3" />
                  <span>#{ch.label}</span>
                </button>
              );
            })}
          </div>

          <div className="flex items-center justify-between px-1 text-[10px] text-white/40">
            <span className="truncate">
              {CHANNELS.find((c) => c.id === activeChannel)?.description}
            </span>
            {channelLoading && <Loader2 className="w-3 h-3 animate-spin text-white/50 shrink-0 ml-1" />}
          </div>
        </div>

        {/* Pinned Announcement Strip (if any) */}
        {pinnedMessages.length > 0 && (
          <div className="bg-amber-500/10 border-b border-amber-500/20 px-3 py-1.5 flex items-center gap-2 text-[11px] text-amber-200 shrink-0">
            <Pin className="w-3 h-3 text-amber-400 shrink-0" />
            <span className="font-semibold text-amber-400 shrink-0">Pinned:</span>
            <p className="truncate text-white/80">{pinnedMessages[pinnedMessages.length - 1].text}</p>
          </div>
        )}

        {/* Channel Chat Messages Stream */}
        <div
          ref={scrollRef}
          onScroll={handleScroll}
          className="flex-1 min-h-0 overflow-y-auto custom-scrollbar px-3 py-2 space-y-2"
        >
          {channelMessages.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-8 px-3 space-y-1">
              <Hash className="w-6 h-6 text-white/20" />
              <p className="text-[12px] font-semibold text-white/60">
                Welcome to #{activeChannel}!
              </p>
              <p className="text-[11px] text-white/40 max-w-[220px]">
                {activeChannel === 'pomodoro-logs'
                  ? 'Automated study session and milestone events will show up here.'
                  : activeChannel === 'resources'
                  ? 'Share helpful study links, cheatsheets, and lecture resources.'
                  : 'Start the conversation or encourage your study peers below.'}
              </p>
            </div>
          ) : (
            channelMessages.map((msg) => {
              if (msg.kind === 'system' || msg.role === 'system') {
                return (
                  <div
                    key={msg.id}
                    className="flex items-center gap-2 py-1 px-2 rounded-md bg-white/5 border border-white/5 text-[11px] text-white/60"
                  >
                    <Flame className="w-3 h-3 text-amber-400 shrink-0" />
                    <span className="flex-1 truncate">{msg.text}</span>
                    <span className="text-[10px] text-white/30 shrink-0">{msg.timestamp}</span>
                  </div>
                );
              }

              const isMe = msg.user._id === user?._id || msg.user._id === 'me';
              const userIsHost = isHost(msg.user._id) || msg.role === 'host';
              const isMod = msg.role === 'moderator';
              const isScholar = msg.role === 'scholar';

              return (
                <div
                  key={msg.id}
                  className={`group relative p-2 rounded-lg transition-colors ${
                    msg.pinned ? 'bg-amber-500/5 border border-amber-500/20' : 'hover:bg-white/5'
                  }`}
                >
                  <div className="flex items-center justify-between gap-1.5">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span
                        className={`text-[12px] font-bold truncate max-w-[130px] ${
                          isMe ? 'text-white' : 'text-white/80'
                        }`}
                      >
                        {isMe ? 'You' : msg.user.name}
                      </span>

                      {/* Role Badges */}
                      {userIsHost && (
                        <span className="inline-flex items-center gap-0.5 px-1.5 py-0.2 rounded text-[9px] font-bold bg-amber-500/15 text-amber-400 border border-amber-500/30">
                          <Crown className="w-2.5 h-2.5 fill-amber-400" />
                          HOST
                        </span>
                      )}
                      {isMod && !userIsHost && (
                        <span className="inline-flex items-center gap-0.5 px-1.5 py-0.2 rounded text-[9px] font-bold bg-indigo-500/15 text-indigo-300 border border-indigo-500/30">
                          <Shield className="w-2.5 h-2.5" />
                          MOD
                        </span>
                      )}
                      {isScholar && !userIsHost && !isMod && (
                        <span className="inline-flex items-center gap-0.5 px-1.5 py-0.2 rounded text-[9px] font-bold bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                          <Sparkles className="w-2.5 h-2.5" />
                          SCHOLAR
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      <span className="text-[10px] text-white/30">{msg.timestamp}</span>
                      {/* Pin button */}
                      <button
                        type="button"
                        onClick={() => pinChatMessage(msg.id)}
                        title={msg.pinned ? 'Unpin message' : 'Pin message'}
                        className={`opacity-0 group-hover:opacity-100 transition-opacity p-0.5 rounded hover:bg-white/10 cursor-pointer ${
                          msg.pinned ? 'opacity-100 text-amber-400' : 'text-white/40'
                        }`}
                      >
                        <Pin className="w-2.5 h-2.5" />
                      </button>
                    </div>
                  </div>

                  <p className="text-[12px] text-white/85 leading-snug break-words mt-0.5">
                    {msg.text}
                  </p>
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

        {/* Vector Quick Cheer Buttons */}
        {activeChannel !== 'pomodoro-logs' && (
          <div className="px-3 pt-2 flex items-center gap-1.5 overflow-x-auto scrollbar-none border-t border-white/10 shrink-0 pb-1">
            {QUICK_ACTIONS.map((action, idx) => {
              const ActionIcon = action.icon;
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handleQuickCheer(action.text)}
                  className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-white/5 hover:bg-white/10 border border-white/10 text-[10px] font-medium text-white/70 hover:text-white transition-colors cursor-pointer shrink-0"
                >
                  <ActionIcon className="w-2.5 h-2.5" />
                  <span>{action.label}</span>
                </button>
              );
            })}
          </div>
        )}

        {/* Input Bar */}
        {activeChannel === 'pomodoro-logs' ? (
          <div className="p-3 pt-2 border-t border-white/10 text-center shrink-0">
            <p className="text-[11px] text-white/40">
              #pomodoro-logs is an automated read-only channel for session milestones.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSend} className="p-3 pt-1.5 shrink-0">
            <div className="flex items-center gap-2 pl-3 pr-1.5 py-1 rounded-full bg-white/5 border border-white/10 focus-within:border-white/25 transition-colors">
              <input
                type="text"
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                placeholder={`Message #${activeChannel}`}
                aria-label={`Message #${activeChannel}`}
                maxLength={300}
                className="flex-1 min-w-0 bg-transparent text-[12px] text-white placeholder:text-white/35 focus:outline-none py-1"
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
        )}
      </div>
    </GlassPanel>
  );
};
