import { useState, useRef, useEffect } from 'react';
import {
  MessageSquare,
  Users,
  Send,
  Crown,
  Shield,
  Sparkles,
  Flame,
  Hash,
  BookOpen,
  Pin,
  Target,
  Coffee,
  Zap,
  Loader2,
} from 'lucide-react';
import { useRoomStore, type Participant, type RoomChannel } from '@/store/useRoomStore';
import { useAuth } from '@/context/AuthContext';

interface RoomChatProps {
  participants?: Participant[];
  hostId?: string;
}

const CHANNELS: { id: RoomChannel; label: string; icon: React.FC<{ className?: string }>; description: string }[] = [
  { id: 'general', label: 'general', icon: Hash, description: 'Open discussion & peer study chatter' },
  { id: 'resources', label: 'resources', icon: BookOpen, description: 'Curated links, notes & study sheets' },
  { id: 'pomodoro-logs', label: 'pomodoro-logs', icon: Flame, description: 'Automated timer milestones & XP events' },
];

const QUICK_ACTIONS = [
  { label: 'Focus Block', text: 'Focus block started! Dialing in.', icon: Target },
  { label: 'Short Break', text: 'Stepping away for a 5m breather.', icon: Coffee },
  { label: 'Synergy Boost', text: 'Locked into study sprint synergy!', icon: Zap },
  { label: 'Review Notes', text: 'Reviewing key concepts & formulas.', icon: BookOpen },
];

export function RoomChat({ participants = [], hostId }: RoomChatProps) {
  const messages = useRoomStore((s) => s.messages);
  const activeChannel = useRoomStore((s) => s.activeChannel);
  const channelLoading = useRoomStore((s) => s.channelLoading);
  const setActiveChannel = useRoomStore((s) => s.setActiveChannel);
  const sendChatMessage = useRoomStore((s) => s.sendChatMessage);
  const pinChatMessage = useRoomStore((s) => s.pinChatMessage);

  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<'chat' | 'coworkers'>('chat');
  const [text, setText] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Filter messages for current channel
  const channelMessages = messages.filter((m) => {
    const msgChan = m.channel || (m.kind === 'system' ? 'pomodoro-logs' : 'general');
    return msgChan === activeChannel;
  });

  const pinnedMessages = channelMessages.filter((m) => m.pinned);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    if (activeTab === 'chat') {
      scrollToBottom();
    }
  }, [channelMessages.length, activeTab]);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim()) return;
    sendChatMessage(text.trim(), activeChannel);
    setText('');
  };

  const handleQuickCheer = (cheerText: string) => {
    sendChatMessage(cheerText, activeChannel);
  };

  return (
    <div className="bg-white border border-slate-200/80 rounded-2xl shadow-2xs flex flex-col justify-between overflow-hidden h-full text-slate-900">
      {/* Header Tab Bar */}
      <div className="flex items-center justify-between px-4 py-2.5 border-b border-slate-100 bg-slate-50/50 shrink-0">
        <div className="flex items-center gap-1.5 p-1 bg-slate-200/60 rounded-xl">
          <button
            onClick={() => setActiveTab('chat')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'chat'
                ? 'bg-white text-slate-900 shadow-2xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <MessageSquare className="w-3.5 h-3.5 text-slate-700" />
            <span>Community Channels</span>
          </button>

          <button
            onClick={() => setActiveTab('coworkers')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'coworkers'
                ? 'bg-white text-slate-900 shadow-2xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Users className="w-3.5 h-3.5 text-slate-700" />
            <span>Co-Workers</span>
            <span className="bg-slate-200 text-slate-800 text-[10px] font-bold px-1.5 py-0.2 rounded-full ml-0.5">
              {participants.length}
            </span>
          </button>
        </div>

        <div className="flex items-center gap-1.5 text-[10px] font-semibold text-slate-500 uppercase tracking-wider">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          <span>REALTIME</span>
        </div>
      </div>

      {/* Main Content Area */}
      {activeTab === 'chat' ? (
        <div className="flex-1 flex flex-col justify-between min-h-0">
          {/* Discord Channel Switcher Bar */}
          <div className="px-4 py-2 border-b border-slate-100 bg-white shrink-0 space-y-1">
            <div className="flex items-center gap-1">
              {CHANNELS.map((ch) => {
                const Icon = ch.icon;
                const isActive = activeChannel === ch.id;
                return (
                  <button
                    key={ch.id}
                    type="button"
                    onClick={() => setActiveChannel(ch.id)}
                    className={`flex-1 flex items-center justify-center gap-1.5 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                      isActive
                        ? 'bg-slate-900 text-white shadow-2xs'
                        : 'bg-slate-100 text-slate-600 hover:text-slate-900 hover:bg-slate-200/70'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>#{ch.label}</span>
                  </button>
                );
              })}
            </div>

            <div className="flex items-center justify-between px-1 text-[11px] text-slate-500 pt-0.5">
              <span className="truncate">
                {CHANNELS.find((c) => c.id === activeChannel)?.description}
              </span>
              {channelLoading && <Loader2 className="w-3 h-3 animate-spin text-slate-400 shrink-0 ml-1" />}
            </div>
          </div>

          {/* Pinned Announcement Bar (if any) */}
          {pinnedMessages.length > 0 && (
            <div className="bg-amber-50/80 border-b border-amber-200/60 px-4 py-2 flex items-center gap-2 text-xs text-amber-900 shrink-0">
              <Pin className="w-3.5 h-3.5 text-amber-600 shrink-0" />
              <span className="font-bold text-amber-800 shrink-0">Pinned:</span>
              <p className="truncate text-slate-700 font-medium">
                {pinnedMessages[pinnedMessages.length - 1].text}
              </p>
            </div>
          )}

          {/* Live Chat Stream */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3">
            {channelMessages.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center space-y-2 py-12">
                <div className="w-10 h-10 rounded-2xl bg-slate-100 text-slate-600 flex items-center justify-center mx-auto">
                  <Hash className="w-5 h-5 text-slate-500" />
                </div>
                <p className="text-xs font-bold text-slate-800">
                  Welcome to #{activeChannel}!
                </p>
                <p className="text-[11px] text-slate-400 max-w-xs leading-relaxed font-medium">
                  {activeChannel === 'pomodoro-logs'
                    ? 'Automated timer completions and room goal progress will appear here.'
                    : activeChannel === 'resources'
                    ? 'Share reference notes, exam cheat sheets, and useful study links.'
                    : 'Send an encouragement message or use quick reaction buttons to study together!'}
                </p>
              </div>
            ) : (
              channelMessages.map((m, idx) => {
                if (m.kind === 'system' || m.role === 'system') {
                  return (
                    <div
                      key={m.id || idx}
                      className="flex items-center gap-2 py-1.5 px-3 rounded-xl bg-slate-50 border border-slate-200/60 text-xs text-slate-600 font-medium"
                    >
                      <Flame className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                      <span className="flex-1 truncate">{m.text}</span>
                      <span className="text-[10px] text-slate-400 shrink-0">{m.timestamp}</span>
                    </div>
                  );
                }

                const msgUser = m.user || (m as any).sender;
                const isMe = msgUser?._id === user?._id || msgUser?._id === 'me';
                const isMsgHost = msgUser?._id === hostId || (msgUser as any) === hostId || m.role === 'host';
                const isMod = m.role === 'moderator';
                const isScholar = m.role === 'scholar';

                return (
                  <div
                    key={m.id || (m as any)._id || idx}
                    className={`group relative flex items-start gap-2.5 p-2 rounded-xl transition-colors ${
                      m.pinned ? 'bg-amber-50/60 border border-amber-200/80' : 'hover:bg-slate-50/60'
                    }`}
                  >
                    <img
                      src={msgUser?.picture || 'https://github.com/shadcn.png'}
                      alt={msgUser?.name || 'User'}
                      className="w-7 h-7 rounded-full object-cover border border-slate-200 mt-0.5 shrink-0"
                    />

                    <div className="flex-1 min-w-0 space-y-0.5">
                      <div className="flex items-center justify-between gap-1.5">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="text-xs font-bold text-slate-900 truncate">
                            {msgUser?.name || 'Peer'}
                          </span>

                          {isMsgHost && (
                            <span className="bg-amber-50 text-amber-800 border border-amber-200 text-[10px] font-bold px-1.5 py-0.2 rounded-full inline-flex items-center gap-0.5">
                              <Crown className="w-2.5 h-2.5 text-amber-500 fill-amber-500" />
                              HOST
                            </span>
                          )}

                          {isMod && !isMsgHost && (
                            <span className="bg-indigo-50 text-indigo-700 border border-indigo-200 text-[10px] font-bold px-1.5 py-0.2 rounded-full inline-flex items-center gap-0.5">
                              <Shield className="w-2.5 h-2.5 text-indigo-500" />
                              MOD
                            </span>
                          )}

                          {isScholar && !isMsgHost && !isMod && (
                            <span className="bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-bold px-1.5 py-0.2 rounded-full inline-flex items-center gap-0.5">
                              <Sparkles className="w-2.5 h-2.5 text-emerald-500" />
                              SCHOLAR
                            </span>
                          )}

                          {isMe && (
                            <span className="bg-slate-200 text-slate-800 text-[10px] font-bold px-1.5 py-0.2 rounded-full">
                              YOU
                            </span>
                          )}
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0">
                          <span className="text-[10px] text-slate-400">{m.timestamp}</span>
                          <button
                            type="button"
                            onClick={() => pinChatMessage(m.id)}
                            title={m.pinned ? 'Unpin message' : 'Pin message'}
                            className={`opacity-0 group-hover:opacity-100 transition-opacity p-0.5 rounded hover:bg-slate-200/60 cursor-pointer ${
                              m.pinned ? 'opacity-100 text-amber-600' : 'text-slate-400'
                            }`}
                          >
                            <Pin className="w-3 h-3" />
                          </button>
                        </div>
                      </div>

                      <p className="text-xs text-slate-700 leading-relaxed font-medium bg-slate-50 p-2.5 rounded-xl border border-slate-100 break-words">
                        {m.text}
                      </p>
                    </div>
                  </div>
                );
              })
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Bottom Area: Quick Cheer Chips & Input Box */}
          <div className="p-3 border-t border-slate-100 bg-slate-50/50 space-y-2.5 shrink-0">
            {/* Quick Cheers Bar (Lucide vector buttons) */}
            {activeChannel !== 'pomodoro-logs' && (
              <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none pb-0.5">
                {QUICK_ACTIONS.map((action, idx) => {
                  const ActionIcon = action.icon;
                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => handleQuickCheer(action.text)}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 text-[11px] font-semibold transition-colors cursor-pointer shrink-0 shadow-2xs"
                    >
                      <ActionIcon className="w-3 h-3 text-slate-600" />
                      <span>{action.label}</span>
                    </button>
                  );
                })}
              </div>
            )}

            {/* Form Input */}
            {activeChannel === 'pomodoro-logs' ? (
              <div className="py-2 text-center text-xs text-slate-500 font-medium bg-slate-100/60 rounded-xl border border-slate-200/60">
                #pomodoro-logs is an automated read-only stream for room session milestones.
              </div>
            ) : (
              <form onSubmit={handleSend} className="flex items-center gap-2">
                <input
                  type="text"
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  placeholder={`Send a message to #${activeChannel}...`}
                  className="bg-white border border-slate-200 text-slate-800 placeholder:text-slate-400 rounded-xl px-3.5 py-2 text-xs w-full focus:outline-none focus:border-slate-700 font-medium shadow-2xs"
                />
                <button
                  type="submit"
                  disabled={!text.trim()}
                  className="bg-slate-900 hover:bg-slate-800 text-white p-2.5 rounded-xl transition-colors disabled:opacity-40 cursor-pointer shrink-0 shadow-2xs"
                >
                  <Send className="w-3.5 h-3.5" />
                </button>
              </form>
            )}
          </div>
        </div>
      ) : (
        /* Tab 2: Active Co-Workers List */
        <div className="flex-1 overflow-y-auto p-4 space-y-2.5">
          <div className="pb-2 border-b border-slate-100">
            <h3 className="text-xs font-bold text-slate-900">Studying Together Now</h3>
            <p className="text-[11px] text-slate-500 font-medium">
              {participants.length} peers currently in this Pomodoro session
            </p>
          </div>

          {participants.map((p, idx) => {
            const isRoomHost = (p.user as any)?._id === hostId || (p.user as any) === hostId;

            return (
              <div
                key={p.user?._id || idx}
                className={`p-3 rounded-xl border flex items-center justify-between transition-colors ${
                  isRoomHost
                    ? 'border-amber-300/80 bg-amber-50/40'
                    : 'border-slate-200 bg-white hover:bg-slate-50'
                }`}
              >
                <div className="flex items-center gap-3">
                  <img
                    src={p.user?.picture || 'https://github.com/shadcn.png'}
                    alt={p.user?.name || 'User'}
                    className="w-8 h-8 rounded-full object-cover border border-slate-200"
                  />

                  <div>
                    <div className="flex items-center gap-1.5">
                      <span className="font-bold text-slate-900 text-xs truncate max-w-[110px]">
                        {p.user?.name || 'Anonymous Student'}
                      </span>
                      {isRoomHost && (
                        <span className="text-[10px] font-bold text-amber-600 flex items-center gap-0.5">
                          <Crown className="w-3 h-3 fill-amber-500 text-amber-500" />
                          HOST
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-1 text-[10px] text-amber-600 font-semibold">
                      <Flame className="w-3 h-3 fill-amber-500 text-amber-500" />
                      <span>Active Streak</span>
                    </div>
                  </div>
                </div>

                <span className="border border-emerald-300 text-emerald-700 bg-emerald-50 text-[10px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wider">
                  IDLE
                </span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
