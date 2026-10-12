import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  Send,
  Users,
  X,
  Search,
  ArrowLeft,
  MessageSquare,
  Shield,
  Check,
  CheckCheck,
  Circle,
  Trophy,
} from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '@/context/AuthContext';
import { getSocket, connectSocket } from '@/services/socket';
import api from '@/services/api';

export interface FriendConversation {
  friendId: string;
  name: string;
  picture: string;
  bio?: string;
  countryFlag?: string;
  xp?: number;
  level?: number;
  isOnline: boolean;
  unreadCount: number;
  lastMessage?: {
    id: string;
    text: string;
    sender: string;
    createdAt: string;
    read: boolean;
  } | null;
}

export interface DirectMessage {
  id: string;
  _id?: string;
  sender: string;
  recipient: string;
  text: string;
  read: boolean;
  createdAt: string;
}

interface ChatPanelProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenLeaderboard?: () => void;
}

export const ChatPanel: React.FC<ChatPanelProps> = ({
  isOpen,
  onClose,
  onOpenLeaderboard,
}) => {
  const { user, isAuthenticated } = useAuth();

  const [friends, setFriends] = useState<FriendConversation[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFriend, setActiveFriend] = useState<FriendConversation | null>(null);
  const [messages, setMessages] = useState<DirectMessage[]>([]);
  const [inputText, setInputText] = useState('');
  const [isLoadingFriends, setIsLoadingFriends] = useState(false);
  const [isLoadingMessages, setIsLoadingMessages] = useState(false);
  const [isFriendTyping, setIsFriendTyping] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const typingTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const isGuest = !isAuthenticated || !!user?.isGuest;

  // Auto-scroll to bottom of chat
  const scrollToBottom = useCallback((behavior: ScrollBehavior = 'smooth') => {
    messagesEndRef.current?.scrollIntoView({ behavior });
  }, []);

  // Fetch Friends Roster
  const fetchFriends = useCallback(async () => {
    if (isGuest) return;
    setIsLoadingFriends(true);
    try {
      const res = await api.get('/chat/friends');
      if (res.data?.success) {
        setFriends(res.data.data || []);
      }
    } catch (err) {
      console.error('Failed to load friends conversations:', err);
    } finally {
      setIsLoadingFriends(false);
    }
  }, [isGuest]);

  // Fetch messages with active friend
  const fetchMessages = useCallback(async (friendId: string) => {
    setIsLoadingMessages(true);
    try {
      const res = await api.get(`/chat/messages/${friendId}?limit=50`);
      if (res.data?.success) {
        setMessages(res.data.data || []);
        // Mark as read in API
        api.post(`/chat/messages/${friendId}/read`).catch(() => {});
        // Notify socket
        const socket = getSocket();
        if (socket?.connected) {
          socket.emit('dm:read', { friendId });
        }
      }
    } catch (err) {
      console.error('Failed to load direct messages:', err);
      toast.error('Failed to load conversation');
    } finally {
      setIsLoadingMessages(false);
    }
  }, []);

  // Initial load when panel opens
  useEffect(() => {
    if (isOpen && !isGuest) {
      fetchFriends();
      connectSocket();
    }
  }, [isOpen, isGuest, fetchFriends]);

  // Setup Socket listeners for Real-Time DM
  useEffect(() => {
    if (!isOpen || isGuest) return;

    const socket = connectSocket();

    const handleIncomingMessage = (msg: DirectMessage) => {
      const currentUserId = user?._id?.toString();
      const senderId = msg.sender?.toString();
      const recipientId = msg.recipient?.toString();

      // If this message belongs to the active conversation
      if (
        activeFriend &&
        (senderId === activeFriend.friendId ||
          (senderId === currentUserId && recipientId === activeFriend.friendId))
      ) {
        setMessages((prev) => {
          // Avoid duplicates
          if (prev.some((m) => (m._id || m.id) === (msg._id || msg.id))) {
            return prev;
          }
          return [...prev, msg];
        });

        // Mark as read if from active friend
        if (senderId === activeFriend.friendId) {
          api.post(`/chat/messages/${activeFriend.friendId}/read`).catch(() => {});
          socket.emit('dm:read', { friendId: activeFriend.friendId });
        }
      }

      // Update the friend list snippet & unread count
      setFriends((prev) => {
        return prev.map((f) => {
          if (f.friendId === senderId || f.friendId === recipientId) {
            const isFromFriend = f.friendId === senderId;
            const isCurrentlyActive = activeFriend?.friendId === f.friendId;
            return {
              ...f,
              lastMessage: {
                id: msg.id || msg._id || Date.now().toString(),
                text: msg.text,
                sender: senderId,
                createdAt: msg.createdAt,
                read: isCurrentlyActive ? true : msg.read,
              },
              unreadCount:
                isFromFriend && !isCurrentlyActive
                  ? f.unreadCount + 1
                  : isCurrentlyActive
                  ? 0
                  : f.unreadCount,
            };
          }
          return f;
        });
      });
    };

    const handleTyping = ({
      senderId,
      isTyping,
    }: {
      senderId: string;
      isTyping: boolean;
    }) => {
      if (activeFriend && activeFriend.friendId === senderId) {
        setIsFriendTyping(isTyping);
      }
    };

    const handleReadAck = ({ readBy }: { readBy: string }) => {
      if (activeFriend && activeFriend.friendId === readBy) {
        setMessages((prev) =>
          prev.map((m) => (m.sender === user?._id?.toString() ? { ...m, read: true } : m))
        );
      }
    };

    const handlePresence = ({
      userId,
      isOnline,
    }: {
      userId: string;
      isOnline: boolean;
    }) => {
      setFriends((prev) =>
        prev.map((f) => (f.friendId === userId ? { ...f, isOnline } : f))
      );
      if (activeFriend && activeFriend.friendId === userId) {
        setActiveFriend((prev) => (prev ? { ...prev, isOnline } : null));
      }
    };

    socket.on('dm:message', handleIncomingMessage);
    socket.on('dm:typing', handleTyping);
    socket.on('dm:read_ack', handleReadAck);
    socket.on('presence:update', handlePresence);

    return () => {
      socket.off('dm:message', handleIncomingMessage);
      socket.off('dm:typing', handleTyping);
      socket.off('dm:read_ack', handleReadAck);
      socket.off('presence:update', handlePresence);
    };
  }, [isOpen, isGuest, user?._id, activeFriend]);

  // Auto-scroll when messages update
  useEffect(() => {
    scrollToBottom('smooth');
  }, [messages, isFriendTyping, scrollToBottom]);

  // Select a friend to chat with
  const handleSelectFriend = (friend: FriendConversation) => {
    setActiveFriend(friend);
    setMessages([]);
    setIsFriendTyping(false);
    fetchMessages(friend.friendId);

    // Reset local unread count
    setFriends((prev) =>
      prev.map((f) => (f.friendId === friend.friendId ? { ...f, unreadCount: 0 } : f))
    );
  };

  // Back to friends list
  const handleBackToFriends = () => {
    setActiveFriend(null);
    setMessages([]);
    setIsFriendTyping(false);
    fetchFriends();
  };

  // Handle typing debounce
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setInputText(val);

    if (!activeFriend) return;
    const socket = getSocket();
    if (!socket?.connected) return;

    socket.emit('dm:typing', {
      recipientId: activeFriend.friendId,
      isTyping: true,
    });

    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }

    typingTimeoutRef.current = setTimeout(() => {
      socket.emit('dm:typing', {
        recipientId: activeFriend.friendId,
        isTyping: false,
      });
    }, 1500);
  };

  // Send message
  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    const text = inputText.trim();
    if (!text || !activeFriend || !user?._id) return;

    setInputText('');

    const tempId = `temp-${Date.now()}`;
    const optimisticMessage: DirectMessage = {
      id: tempId,
      _id: tempId,
      sender: user._id.toString(),
      recipient: activeFriend.friendId,
      text,
      read: false,
      createdAt: new Date().toISOString(),
    };

    setMessages((prev) => [...prev, optimisticMessage]);

    // Update friend roster preview
    setFriends((prev) =>
      prev.map((f) =>
        f.friendId === activeFriend.friendId
          ? {
              ...f,
              lastMessage: {
                id: tempId,
                text,
                sender: user._id.toString(),
                createdAt: optimisticMessage.createdAt,
                read: false,
              },
            }
          : f
      )
    );

    // Try socket first, fallback to REST API
    const socket = getSocket();
    if (socket?.connected) {
      socket.emit(
        'dm:send',
        { recipientId: activeFriend.friendId, text },
        (response: { success: boolean; data?: DirectMessage; error?: string }) => {
          if (response?.success && response.data) {
            setMessages((prev) =>
              prev.map((m) => (m.id === tempId ? response.data! : m))
            );
          } else if (response?.error) {
            toast.error(response.error);
          }
        }
      );
    } else {
      try {
        const res = await api.post(`/chat/messages/${activeFriend.friendId}`, { text });
        if (res.data?.success && res.data.data) {
          setMessages((prev) =>
            prev.map((m) => (m.id === tempId ? res.data.data : m))
          );
        }
      } catch (err: any) {
        console.error('Failed to send message via REST:', err);
        toast.error(err.response?.data?.message || 'Failed to send message');
      }
    }
  };

  // Filter friends by search query
  const filteredFriends = friends.filter((f) =>
    f.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (!isOpen) return null;

  return (
    <>
      {/* Backdrop (clean transparent, keeping dashboard crisp) */}
      <div
        onClick={onClose}
        className="fixed inset-0 z-40 bg-transparent transition-opacity"
      />

      {/* Slide-over Drawer Panel */}
      <div className="fixed top-0 right-0 z-50 w-full sm:w-[420px] h-full bg-[#1e1e1f] border-l border-[#343435] text-white font-sans flex flex-col overflow-hidden shadow-2xl transition-all duration-300">
        {/* ================= GUEST STATE ================= */}
        {isGuest ? (
          <div className="h-full flex flex-col">
            <div className="flex items-center justify-between px-5 py-4 border-b border-[#343435] shrink-0">
              <div className="flex items-center gap-2.5">
                <MessageSquare className="w-5 h-5 text-white/80" />
                <h3 className="text-sm font-bold text-white tracking-wide">Friends Chat</h3>
              </div>
              <button
                onClick={onClose}
                className="text-white/50 hover:text-white p-1 rounded-md transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 flex flex-col items-center justify-center text-center px-6 space-y-4">
              <div className="w-14 h-14 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center text-white/70">
                <Shield className="w-7 h-7" />
              </div>
              <div className="space-y-1.5">
                <h4 className="text-base font-semibold text-white">Friends-Only Messaging</h4>
                <p className="text-xs text-white/50 max-w-xs leading-relaxed">
                  Direct messaging is private and restricted to verified study partners. Sign in or create an account to start chatting with friends.
                </p>
              </div>
              <div className="flex gap-3 pt-2">
                <button
                  onClick={() => {
                    window.location.href = '/login';
                  }}
                  className="px-4 py-2 bg-white text-black text-xs font-semibold rounded-xl hover:bg-white/90 transition-colors"
                >
                  Sign In
                </button>
                <button
                  onClick={() => {
                    window.location.href = '/register';
                  }}
                  className="px-4 py-2 bg-white/10 text-white border border-white/10 text-xs font-semibold rounded-xl hover:bg-white/20 transition-colors"
                >
                  Create Account
                </button>
              </div>
            </div>
          </div>
        ) : activeFriend ? (
          /* ================= CONVERSATION VIEW ================= */
          <div className="h-full flex flex-col">
            {/* Thread Header */}
            <div className="flex items-center justify-between px-4 py-3.5 border-b border-[#343435] shrink-0 bg-[#282829]">
              <div className="flex items-center gap-3">
                <button
                  onClick={handleBackToFriends}
                  className="text-white/60 hover:text-white p-1.5 rounded-lg hover:bg-white/5 transition-colors"
                  title="Back to friends"
                >
                  <ArrowLeft className="w-4 h-4" />
                </button>

                <div className="relative">
                  <img
                    src={activeFriend.picture || 'https://github.com/shadcn.png'}
                    alt={activeFriend.name}
                    className="w-8 h-8 rounded-full object-cover border border-white/10 bg-white/5"
                  />
                  <span
                    className={`absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full border-2 border-[#1e1e1f] ${
                      activeFriend.isOnline ? 'bg-emerald-400' : 'bg-white/30'
                    }`}
                  />
                </div>

                <div>
                  <div className="flex items-center gap-1.5">
                    <h4 className="text-xs font-bold text-white tracking-wide">
                      {activeFriend.name}
                    </h4>
                    {activeFriend.countryFlag && (
                      <span className="text-xs">{activeFriend.countryFlag}</span>
                    )}
                  </div>
                  <span className="text-[10px] text-white/40 block">
                    {activeFriend.isOnline ? 'Active now' : 'Offline'}
                  </span>
                </div>
              </div>

              <button
                onClick={onClose}
                className="text-white/50 hover:text-white p-1 rounded-md transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Message Stream */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              {isLoadingMessages ? (
                <div className="h-full flex items-center justify-center">
                  <div className="w-5 h-5 border-2 border-white/20 border-t-white rounded-full animate-spin" />
                </div>
              ) : messages.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center space-y-3 px-4">
                  <div className="w-12 h-12 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center text-white/40">
                    <MessageSquare className="w-5 h-5" />
                  </div>
                  <p className="text-xs text-white/50">
                    This is the start of your direct chat with <strong className="text-white/80">{activeFriend.name}</strong>.
                  </p>
                  <span className="text-[11px] text-white/30">
                    Say hello and share your focus goals!
                  </span>
                </div>
              ) : (
                messages.map((msg, index) => {
                  const isMe = msg.sender === user?._id?.toString();
                  const showTime =
                    index === 0 ||
                    Math.abs(
                      new Date(msg.createdAt).getTime() -
                        new Date(messages[index - 1].createdAt).getTime()
                    ) > 300000;

                  return (
                    <div key={`${msg.id || msg._id || 'msg'}-${index}`} className="space-y-1">
                      {showTime && (
                        <div className="flex justify-center my-2">
                          <span className="text-[10px] text-white/30 bg-white/5 px-2.5 py-0.5 rounded-full border border-white/5">
                            {new Date(msg.createdAt).toLocaleTimeString([], {
                              hour: '2-digit',
                              minute: '2-digit',
                            })}
                          </span>
                        </div>
                      )}

                      <div className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
                        <div
                          className={`max-w-[82%] rounded-2xl px-3.5 py-2 text-xs leading-relaxed shadow-sm ${
                            isMe
                              ? 'bg-white/15 text-white border border-white/10 rounded-tr-sm'
                              : 'bg-[#161B22] text-white/90 border border-white/10 rounded-tl-sm'
                          }`}
                        >
                          <p className="break-words whitespace-pre-wrap">{msg.text}</p>
                          <div
                            className={`flex items-center gap-1 justify-end mt-1 text-[9px] ${
                              isMe ? 'text-white/50' : 'text-white/40'
                            }`}
                          >
                            <span>
                              {new Date(msg.createdAt).toLocaleTimeString([], {
                                hour: '2-digit',
                                minute: '2-digit',
                              })}
                            </span>
                            {isMe && (
                              <span>
                                {msg.read ? (
                                  <CheckCheck className="w-3 h-3 text-emerald-400" />
                                ) : (
                                  <Check className="w-3 h-3" />
                                )}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}

              {/* Friend Typing Indicator */}
              {isFriendTyping && (
                <div className="flex items-center gap-2 text-[11px] text-white/40 pl-2">
                  <div className="flex gap-1 py-1 px-2.5 bg-white/5 rounded-full border border-white/5">
                    <span className="w-1.5 h-1.5 bg-white/50 rounded-full animate-bounce" />
                    <span className="w-1.5 h-1.5 bg-white/50 rounded-full animate-bounce [animation-delay:0.2s]" />
                    <span className="w-1.5 h-1.5 bg-white/50 rounded-full animate-bounce [animation-delay:0.4s]" />
                  </div>
                  <span>{activeFriend.name} is typing...</span>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>

            {/* Input Bar */}
            <form
              onSubmit={handleSendMessage}
              className="flex items-center gap-2 px-4 py-3 border-t border-[#343435] bg-[#1e1e1f] shrink-0"
            >
              <input
                type="text"
                placeholder={`Message ${activeFriend.name}...`}
                value={inputText}
                onChange={handleInputChange}
                className="flex-1 bg-white/5 border border-white/10 rounded-xl px-3.5 py-2 text-xs text-white placeholder-white/40 focus:outline-none focus:border-white/30 transition-colors"
                maxLength={2000}
              />
              <button
                type="submit"
                disabled={!inputText.trim()}
                className="p-2.5 bg-white/10 hover:bg-white/20 disabled:opacity-30 text-white rounded-xl transition-all"
                title="Send message"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>
        ) : (
          /* ================= FRIENDS ROSTER VIEW ================= */
          <div className="h-full flex flex-col">
            {/* Header */}
            <div className="flex items-center justify-between px-5 py-4 border-b border-[#343435] shrink-0">
              <div className="flex items-center gap-2.5">
                <Users className="w-4 h-4 text-white/70" />
                <h3 className="text-sm font-bold text-white tracking-wide">Friends Chat</h3>
                <span className="text-[11px] text-white/40 bg-white/5 px-2 py-0.5 rounded-full border border-white/5">
                  {friends.length} {friends.length === 1 ? 'friend' : 'friends'}
                </span>
              </div>
              <button
                onClick={onClose}
                className="text-white/50 hover:text-white p-1 rounded-md transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Search Filter */}
            {friends.length > 0 && (
              <div className="px-4 pt-3 pb-2 shrink-0">
                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-white/40 absolute left-3 top-2.5" />
                  <input
                    type="text"
                    placeholder="Search friends..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full bg-white/5 border border-white/10 rounded-xl pl-9 pr-3 py-1.5 text-xs text-white placeholder-white/40 focus:outline-none focus:border-white/25"
                  />
                  {searchQuery && (
                    <button
                      onClick={() => setSearchQuery('')}
                      className="absolute right-2.5 top-2 text-white/40 hover:text-white text-xs"
                    >
                      ×
                    </button>
                  )}
                </div>
              </div>
            )}

            {/* Friends Roster List */}
            <div className="flex-1 overflow-y-auto px-2 py-2 space-y-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              {isLoadingFriends ? (
                <div className="h-48 flex items-center justify-center">
                  <div className="w-5 h-5 border-2 border-white/20 border-t-white rounded-full animate-spin" />
                </div>
              ) : friends.length === 0 ? (
                /* ZERO FRIENDS EMPTY STATE */
                <div className="h-full flex flex-col items-center justify-center text-center px-6 py-10 space-y-4">
                  <div className="w-14 h-14 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center text-white/40">
                    <Users className="w-7 h-7" />
                  </div>
                  <div className="space-y-1">
                    <h4 className="text-sm font-semibold text-white">No Friends Added Yet</h4>
                    <p className="text-xs text-white/50 leading-relaxed max-w-xs">
                      Chat is exclusive to your accepted study friends. Find peers on the Leaderboard or Campus Hubs and add them as friends to start chatting!
                    </p>
                  </div>
                  <button
                    onClick={() => {
                      onClose();
                      if (onOpenLeaderboard) {
                        onOpenLeaderboard();
                      } else {
                        window.location.href = '/leaderboard';
                      }
                    }}
                    className="flex items-center gap-2 px-4 py-2 bg-white/10 hover:bg-white/20 border border-white/10 text-white text-xs font-semibold rounded-xl transition-all"
                  >
                    <Trophy className="w-3.5 h-3.5 text-amber-400" />
                    <span>Explore Leaderboard & Hubs</span>
                  </button>
                </div>
              ) : filteredFriends.length === 0 ? (
                <div className="py-12 text-center text-xs text-white/40">
                  No friends matching "{searchQuery}"
                </div>
              ) : (
                filteredFriends.map((friend, idx) => {
                  const hasUnread = friend.unreadCount > 0;
                  return (
                    <button
                      key={`${friend.friendId || 'friend'}-${idx}`}
                      onClick={() => handleSelectFriend(friend)}
                      className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-white/5 text-left transition-colors border border-transparent hover:border-white/5 group"
                    >
                      {/* Avatar with presence */}
                      <div className="relative shrink-0">
                        <img
                          src={friend.picture || 'https://github.com/shadcn.png'}
                          alt={friend.name}
                          className="w-10 h-10 rounded-full object-cover border border-white/10 bg-white/5"
                        />
                        <span
                          className={`absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full border-2 border-[#1e1e1f] ${
                            friend.isOnline ? 'bg-emerald-400' : 'bg-white/30'
                          }`}
                        />
                      </div>

                      {/* Info & Last message */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-1.5 min-w-0">
                            <span className="text-xs font-semibold text-white truncate">
                              {friend.name}
                            </span>
                            {friend.countryFlag && (
                              <span className="text-xs shrink-0">{friend.countryFlag}</span>
                            )}
                          </div>
                          {friend.lastMessage && (
                            <span className="text-[10px] text-white/35 shrink-0">
                              {new Date(friend.lastMessage.createdAt).toLocaleTimeString([], {
                                hour: '2-digit',
                                minute: '2-digit',
                              })}
                            </span>
                          )}
                        </div>

                        <div className="flex items-center justify-between mt-0.5">
                          <p
                            className={`text-[11px] truncate pr-2 ${
                              hasUnread
                                ? 'text-white font-medium'
                                : 'text-white/40 font-normal'
                            }`}
                          >
                            {friend.lastMessage
                              ? `${
                                  friend.lastMessage.sender === user?._id?.toString()
                                    ? 'You: '
                                    : ''
                                }${friend.lastMessage.text}`
                              : 'No messages yet'}
                          </p>
                          {hasUnread && (
                            <span className="bg-emerald-500 text-black text-[10px] font-bold px-1.5 py-0.5 rounded-full shrink-0">
                              {friend.unreadCount}
                            </span>
                          )}
                        </div>
                      </div>
                    </button>
                  );
                })
              )}
            </div>

            {/* Bottom info footer */}
            <div className="px-4 py-2.5 border-t border-[#343435] bg-[#282829]/40 flex items-center justify-between text-[11px] text-white/40 shrink-0">
              <span className="flex items-center gap-1.5">
                <Circle className="w-2 h-2 fill-emerald-400 text-emerald-400" />
                Friends Only
              </span>
              <span>Encrypted Direct Messaging</span>
            </div>
          </div>
        )}
      </div>
    </>
  );
};
