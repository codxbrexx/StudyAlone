import { create } from 'zustand';
import { getSocket, connectSocket } from '@/services/socket';
import api from '@/services/api';
import { toast } from 'sonner';

export interface Participant {
  user: {
    _id: string;
    name: string;
    picture?: string;
  };
  status?: 'focusing' | 'break' | 'idle' | 'away' | 'reconnecting';
  isMuted?: boolean;
  isCameraOn?: boolean;
  isScreenSharing?: boolean;
  streak?: number;
  level?: number;
  xp?: number;
  /** Present only when the participant explicitly opted to share their current task. */
  sharedTask?: string | null;
  joinedAt?: string;
  focusMinutes?: number;
}

export interface FocusRoom {
  _id: string;
  name: string;
  slug: string;
  description?: string;
  host: {
    _id: string;
    name: string;
    picture?: string;
  };
  maxParticipants: number;
  visibility: 'public' | 'private' | 'stream';
  stream?: string | null;
  ambientPreset: 'none' | 'lofi' | 'rain' | 'binaural' | 'cafe' | 'fireplace' | 'forest';
  ambientPlaying?: boolean;
  focusGoal?: {
    targetMinutes: number;
    currentMinutes: number;
    title: string;
    achieved: boolean;
  };
  status: 'focusing' | 'break' | 'waiting' | 'closed';
  /** Timer durations in minutes, set at room creation. Absent on older rooms. */
  timerConfig?: {
    focusDuration?: number;
    shortBreakDuration?: number;
    longBreakDuration?: number;
    autoStart?: boolean;
  };
  /** Present on private rooms, for the people already allowed in. */
  inviteCode?: string;
  participants: Participant[];
  totalFocusMinutes: number;
  totalSessions: number;
}

export interface RoomLeaderboardEntry {
  rank: number;
  user: {
    _id: string;
    name: string;
    picture?: string;
    level?: number;
    streak?: number;
    badges?: any[];
    avatarFrame?: string;
  };
  status: 'focusing' | 'break' | 'idle' | 'away' | 'reconnecting';
  focusMinutes: number;
  xpEarned: number;
  joinedAt?: string;
}

export type RoomChannel = 'general' | 'resources' | 'pomodoro-logs';

export interface ChatMessage {
  id: string;
  user: {
    _id: string;
    name: string;
    picture?: string;
    level?: number;
    streak?: number;
    avatarFrame?: string;
  };
  text: string;
  timestamp: string;
  /** Discord-style community channel */
  channel?: RoomChannel;
  /** Role badge for this room */
  role?: 'host' | 'moderator' | 'scholar' | 'member' | 'system';
  pinned?: boolean;
  /** 'system' renders muted (joins, leaves, session events). Defaults to a normal message. */
  kind?: 'user' | 'system';
}

interface RoomState {
  rooms: FocusRoom[];
  activeRoom: FocusRoom | null;
  isLoading: boolean;
  error: string | null;
  /** Socket.IO connection state for the active room. 'unavailable' means realtime
   *  features (presence, chat, timer sync) are down — surfaced in the UI rather
   *  than failing silently. */
  realtimeStatus: 'idle' | 'connecting' | 'connected' | 'unavailable';
  isMuted: boolean;
  isCameraOn: boolean;
  isScreenSharing: boolean;
  timer: {
    timeLeft: number;
    totalDuration: number;
    mode: 'focus' | 'shortBreak' | 'longBreak';
    isActive: boolean;
  };
  messages: ChatMessage[];
  activeChannel: RoomChannel;
  channelLoading: boolean;
  roomLeaderboard: RoomLeaderboardEntry[];
  syncWithRoomAudio: boolean;
  synergy: {
    focusingCount: number;
    multiplier: number;
    label: string;
    xpAwarded?: number;
  } | null;
  goalCelebration: {
    title: string;
    bonusXP: number;
  } | null;

  // Actions
  fetchRooms: (stream?: string) => Promise<void>;
  createRoom: (roomData: Partial<FocusRoom>) => Promise<FocusRoom>;
  joinRoom: (roomId: string, inviteCode?: string) => Promise<void>;
  leaveRoom: () => void;
  startRoomTimer: (durationMinutes?: number, mode?: 'focus' | 'shortBreak' | 'longBreak') => void;
  pauseRoomTimer: () => void;
  resetRoomTimer: (durationMinutes?: number) => void;
  setParticipantStatus: (status: Participant['status'], isMuted?: boolean, isCameraOn?: boolean, isScreenSharing?: boolean) => void;
  toggleMic: () => void;
  toggleCamera: () => void;
  toggleScreenShare: () => void;
  /** Shares one task title with the room, or clears it with `null`. */
  shareCurrentTask: (title: string | null) => void;
  setActiveChannel: (channel: RoomChannel) => void;
  fetchChannelMessages: (roomId: string, channel: RoomChannel) => Promise<void>;
  sendChatMessage: (text: string, channel?: RoomChannel) => void;
  pinChatMessage: (messageId: string) => Promise<void>;
  updateRoomGoal: (targetMinutes: number, title?: string) => Promise<void>;
  setRoomAmbient: (preset: string, isPlaying?: boolean) => void;
  toggleSyncWithRoomAudio: () => void;
  fetchRoomLeaderboard: (roomId?: string) => Promise<void>;
  clearGoalCelebration: () => void;
}

/**
 * Room events (joins, leaves, session completion) surface as muted system lines in the
 * chat transcript rather than a modal or a banner, per the Focus Room UX docs.
 */
const buildSystemMessage = (text: string, channel: RoomChannel = 'pomodoro-logs'): ChatMessage => ({
  id: `sys-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
  user: { _id: 'system', name: 'Room' },
  text,
  timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
  kind: 'system',
  channel,
  role: 'system',
});

const formatTime = (value: string | Date) =>
  new Date(value).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

/** Stored messages come back as raw documents, not in the shape the socket broadcasts. */
const fromStoredMessage = (doc: any): ChatMessage => ({
  id: doc._id,
  user: {
    _id: doc.sender?._id || 'system',
    name: doc.sender?.name || doc.senderName || 'Anonymous',
    picture: doc.sender?.picture || doc.senderPicture,
    level: doc.sender?.xp?.level,
    streak: doc.sender?.currentStreak,
    avatarFrame: doc.sender?.equippedFrame,
  },
  text: doc.text,
  timestamp: formatTime(doc.createdAt),
  channel: doc.channel,
  role: doc.role,
  pinned: doc.pinned,
  kind: doc.role === 'system' ? 'system' : 'user',
});

const FALLBACK_ROOMS: FocusRoom[] = [
  {
    _id: 'general-1',
    name: 'General Study Lounge ☕',
    slug: 'general-study-lounge',
    description: 'Open co-working space for all students, deep work, and quiet reading.',
    host: { _id: 'sys-1', name: 'StudyAlone Bot', picture: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150' },
    maxParticipants: 50,
    visibility: 'public',
    stream: 'general',
    ambientPreset: 'lofi',
    status: 'focusing',
    participants: [
      { user: { _id: 'u101', name: 'Alex Rivera', picture: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150' }, status: 'focusing' },
      { user: { _id: 'u102', name: 'Sarah Chen', picture: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150' }, status: 'focusing' },
      { user: { _id: 'u103', name: 'Devon Lane', picture: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150' }, status: 'focusing' },
    ],
    totalFocusMinutes: 2840,
    totalSessions: 95,
  },
  {
    _id: 'general-2',
    name: 'Pomodoro Sprint Club ⏱️',
    slug: 'pomodoro-sprint-club',
    description: '25-minute study sprints with synchronized intervals for high efficiency.',
    host: { _id: 'sys-2', name: 'Sprint Master', picture: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150' },
    maxParticipants: 30,
    visibility: 'public',
    stream: 'general',
    ambientPreset: 'rain',
    status: 'focusing',
    participants: [
      { user: { _id: 'u104', name: 'Dr. Maya Patel', picture: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150' }, status: 'focusing' },
      { user: { _id: 'u105', name: 'Elena Rostova', picture: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150' }, status: 'focusing' },
    ],
    totalFocusMinutes: 1920,
    totalSessions: 64,
  },
  {
    _id: 'general-3',
    name: 'Silent Deep Focus Haven 🤫',
    slug: 'silent-deep-focus-haven',
    description: 'Strict zero-distraction focus room for maximum productivity.',
    host: { _id: 'sys-3', name: 'Focus Guild', picture: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150' },
    maxParticipants: 25,
    visibility: 'public',
    stream: 'general',
    ambientPreset: 'binaural',
    status: 'focusing',
    participants: [
      { user: { _id: 'u106', name: 'Marcus Vance', picture: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150' }, status: 'focusing' },
      { user: { _id: 'u107', name: 'Aisha Khan', picture: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150' }, status: 'focusing' },
    ],
    totalFocusMinutes: 3410,
    totalSessions: 112,
  },
  {
    _id: 'demo-1',
    name: 'Late Night Engineering Grind 💻',
    slug: 'engineering-grind',
    description: 'Silent study space for computer science and software engineering students.',
    host: { _id: 'h1', name: 'Alex Rivera', picture: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150' },
    maxParticipants: 10,
    visibility: 'public',
    stream: 'engineering',
    ambientPreset: 'lofi',
    status: 'focusing',
    participants: [
      { user: { _id: 'h1', name: 'Alex Rivera' }, status: 'focusing' },
      { user: { _id: 'u2', name: 'Devon Lane' }, status: 'focusing' },
    ],
    totalFocusMinutes: 1420,
    totalSessions: 48,
  },
  {
    _id: 'demo-2',
    name: 'Medical Anatomy & Active Recall 🩺',
    slug: 'med-prep',
    description: 'High-yield flashcards and active recall for medical & biology students.',
    host: { _id: 'h2', name: 'Dr. Maya Patel', picture: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150' },
    maxParticipants: 8,
    visibility: 'public',
    stream: 'medical',
    ambientPreset: 'rain',
    status: 'focusing',
    participants: [
      { user: { _id: 'h2', name: 'Dr. Maya Patel' }, status: 'focusing' },
    ],
    totalFocusMinutes: 980,
    totalSessions: 32,
  },
  {
    _id: 'demo-3',
    name: 'Commerce & Financial Modeling 📈',
    slug: 'finance-lounge',
    description: 'Case studies, financial analysis, and quiet study room.',
    host: { _id: 'h3', name: 'Sarah Chen', picture: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150' },
    maxParticipants: 12,
    visibility: 'public',
    stream: 'commerce',
    ambientPreset: 'cafe',
    status: 'focusing',
    participants: [
      { user: { _id: 'h3', name: 'Sarah Chen' }, status: 'focusing' },
    ],
    totalFocusMinutes: 650,
    totalSessions: 21,
  },
];

export const useRoomStore = create<RoomState>((set, get) => ({
  rooms: FALLBACK_ROOMS,
  activeRoom: null,
  isLoading: false,
  error: null,
  realtimeStatus: 'idle',
  isMuted: true,
  isCameraOn: false,
  isScreenSharing: false,
  timer: {
    timeLeft: 25 * 60,
    totalDuration: 25 * 60,
    mode: 'focus',
    isActive: false,
  },
  messages: [],
  activeChannel: 'general',
  channelLoading: false,
  roomLeaderboard: [],
  syncWithRoomAudio: true,
  synergy: null,
  goalCelebration: null,

  fetchRooms: async (stream) => {
    set({ isLoading: true, error: null });
    try {
      const query = stream && stream !== 'all' ? `?stream=${stream}` : '';
      const response = await api.get(`/rooms${query}`);
      const apiRooms = response.data;
      if (Array.isArray(apiRooms) && apiRooms.length > 0) {
        set((state) => {
          const localCustomRooms = state.rooms.filter((r) => r._id.startsWith('room-'));
          const merged = [...apiRooms];
          localCustomRooms.forEach((lr) => {
            if (!merged.some((r) => r._id === lr._id)) {
              merged.unshift(lr);
            }
          });
          return { rooms: merged, isLoading: false };
        });
      } else {
        set((state) => {
          const localCustomRooms = state.rooms.filter((r) => r._id.startsWith('room-'));
          const merged = [...localCustomRooms, ...FALLBACK_ROOMS];
          return { rooms: merged, isLoading: false };
        });
      }
    } catch (err: any) {
      console.warn('API fetch rooms failed, using default focus rooms fallback:', err.message);
      set((state) => {
        const currentRooms = state.rooms.length > 0 ? state.rooms : FALLBACK_ROOMS;
        return {
          rooms: currentRooms,
          isLoading: false,
          error: null,
        };
      });
    }
  },

  createRoom: async (roomData) => {
    set({ isLoading: true, error: null });

    const savedUser = (() => {
      try {
        const u = localStorage.getItem('local_user_data');
        return u ? JSON.parse(u) : null;
      } catch {
        return null;
      }
    })();

    const currentUser = {
      _id: savedUser?._id || 'me',
      name: savedUser?.name || 'You',
      picture: savedUser?.picture || 'https://github.com/shadcn.png',
    };

    try {
      const response = await api.post('/rooms', roomData);
      const newRoom = response.data;
      set((state) => ({
        rooms: [newRoom, ...state.rooms.filter((r) => r._id !== newRoom._id)],
        activeRoom: newRoom,
        isLoading: false,
      }));
      return newRoom;
    } catch (err: any) {
      // The server refused the room; a local stand-in would only look created.
      if (err.response) {
        set({ isLoading: false });
        throw new Error(err.response.data?.message || 'Failed to create focus room');
      }
      console.warn('Backend API create room failed, using local creation fallback');
      const newRoom: FocusRoom = {
        _id: `room-${Date.now()}`,
        name: roomData.name?.trim() || 'New Focus Room',
        slug: `room-${Date.now()}`,
        description: roomData.description?.trim() || 'Synchronized live co-working session',
        host: currentUser,
        maxParticipants: roomData.maxParticipants || 25,
        visibility: (roomData.visibility as any) || 'public',
        stream: roomData.stream || 'general',
        ambientPreset: roomData.ambientPreset || 'none',
        status: 'focusing',
        participants: [{ user: currentUser, status: 'focusing' }],
        totalFocusMinutes: 0,
        totalSessions: 1,
      };

      set((state) => ({
        rooms: [newRoom, ...state.rooms.filter((r) => r._id !== newRoom._id)],
        activeRoom: newRoom,
        isLoading: false,
        error: null,
      }));
      return newRoom;
    }
  },

  joinRoom: async (roomId, inviteCode) => {
    set({ isLoading: true, error: null, messages: [] });
    try {
      const response = await api.get(`/rooms/${roomId}`, { params: { code: inviteCode } });
      const room = response.data;

      try {
        set({ realtimeStatus: 'connecting' });
        const socket = connectSocket();
        const join = () => {
          set({ realtimeStatus: 'connected' });
          socket.emit('room:join', { roomId: room._id, code: room.inviteCode });
        };

        // Runs on every reconnect too: the server drops the membership with the socket.
        socket.off('connect');
        socket.on('connect', join);

        socket.off('error');
        socket.on('error', (data) => toast.error(data?.message || 'Room action failed'));

        socket.off('connect_error');
        socket.on('connect_error', () => set({ realtimeStatus: 'unavailable' }));

        socket.off('reconnect_failed');
        socket.on('reconnect_failed', () => set({ realtimeStatus: 'unavailable' }));

        if (socket.connected) join();

        socket.off('room:timer-sync');
        socket.on('room:timer-sync', (data) => {
          set((state) => ({
            timer: {
              ...state.timer,
              timeLeft: data.timeLeft,
              totalDuration: data.totalDuration,
              mode: data.mode,
              isActive: data.isActive,
            },
          }));
        });

        socket.off('room:user-joined');
        socket.on('room:user-joined', (data) => {
          set((state) => {
            if (!state.activeRoom) return state;
            const exists = state.activeRoom.participants.some(
              (p) => p.user._id === data.user._id
            );
            if (exists) return state;
            const updatedActive = {
              ...state.activeRoom,
              participants: [...state.activeRoom.participants, { user: data.user, status: 'idle' as const, joinedAt: new Date().toISOString() }],
            };
            return {
              activeRoom: updatedActive,
              rooms: state.rooms.map((r) => (r._id === updatedActive._id ? updatedActive : r)),
              messages: [...state.messages, buildSystemMessage(`${data.user.name} joined`)],
            };
          });
        });

        socket.off('room:user-left');
        socket.on('room:user-left', (data) => {
          set((state) => {
            if (!state.activeRoom) return state;
            const leaving = state.activeRoom.participants.find((p) => p.user._id === data.userId);
            const updatedActive = {
              ...state.activeRoom,
              participants: state.activeRoom.participants.filter(
                (p) => p.user._id !== data.userId
              ),
            };
            return {
              activeRoom: updatedActive,
              rooms: state.rooms.map((r) => (r._id === updatedActive._id ? updatedActive : r)),
              messages: leaving
                ? [...state.messages, buildSystemMessage(`${leaving.user.name} left`)]
                : state.messages,
            };
          });
        });

        // Presence: mic / focus-break changes are already broadcast by the server,
        // this keeps the participant rail's dots and mic icons live.
        socket.off('room:participant-status');
        socket.on('room:participant-status', (data) => {
          set((state) => {
            if (!state.activeRoom) return state;
            const updatedActive = {
              ...state.activeRoom,
              participants: state.activeRoom.participants.map((p) =>
                p.user._id === data.userId
                  ? {
                      ...p,
                      status: data.status ?? p.status,
                      isMuted: typeof data.isMuted === 'boolean' ? data.isMuted : p.isMuted,
                      isCameraOn: typeof data.isCameraOn === 'boolean' ? data.isCameraOn : p.isCameraOn,
                      isScreenSharing: typeof data.isScreenSharing === 'boolean' ? data.isScreenSharing : p.isScreenSharing,
                    }
                  : p
              ),
            };
            return {
              activeRoom: updatedActive,
              rooms: state.rooms.map((r) => (r._id === updatedActive._id ? updatedActive : r)),
            };
          });
        });

        // Opt-in shared task (spec §16). Only participants who explicitly shared a task
        // appear with one; clearing sends null.
        socket.off('room:participant-task');
        socket.on('room:participant-task', (data) => {
          set((state) => {
            if (!state.activeRoom) return state;
            const updatedActive = {
              ...state.activeRoom,
              participants: state.activeRoom.participants.map((p) =>
                p.user._id === data.userId ? { ...p, sharedTask: data.sharedTask ?? null } : p
              ),
            };
            return {
              activeRoom: updatedActive,
              rooms: state.rooms.map((r) => (r._id === updatedActive._id ? updatedActive : r)),
            };
          });
        });

        // Goal updates
        socket.off('room:goal-updated');
        socket.on('room:goal-updated', (data) => {
          set((state) => {
            if (!state.activeRoom) return state;
            const updatedActive = {
              ...state.activeRoom,
              focusGoal: data.goal,
            };
            return {
              activeRoom: updatedActive,
              rooms: state.rooms.map((r) => (r._id === updatedActive._id ? updatedActive : r)),
            };
          });
        });

        socket.off('room:goal-progress');
        socket.on('room:goal-progress', (data) => {
          set((state) => {
            if (!state.activeRoom) return state;
            const updatedActive = {
              ...state.activeRoom,
              focusGoal: data.goal,
            };
            return {
              activeRoom: updatedActive,
              rooms: state.rooms.map((r) => (r._id === updatedActive._id ? updatedActive : r)),
            };
          });
        });

        socket.off('room:goal-achieved');
        socket.on('room:goal-achieved', (data) => {
          set((state) => ({
            goalCelebration: {
              title: data.goal?.title || 'Shared Room Goal',
              bonusXP: data.bonusXP || 50,
            },
            messages: [
              ...state.messages,
              buildSystemMessage(data.message || 'Room goal achieved! +50 XP bonus!'),
            ],
          }));
        });

        // Ambient sound sync
        socket.off('room:ambient-sync');
        socket.on('room:ambient-sync', (data) => {
          set((state) => {
            if (!state.activeRoom) return state;
            const updatedActive = {
              ...state.activeRoom,
              ambientPreset: data.preset || state.activeRoom.ambientPreset,
              ambientPlaying: typeof data.isPlaying === 'boolean' ? data.isPlaying : state.activeRoom.ambientPlaying,
            };
            return {
              activeRoom: updatedActive,
              rooms: state.rooms.map((r) => (r._id === updatedActive._id ? updatedActive : r)),
              messages: data.updatedBy
                ? [...state.messages, buildSystemMessage(`🎵 Room ambience updated to ${data.preset} by ${data.updatedBy}`)]
                : state.messages,
            };
          });
        });

        // The server stops sending timer-sync once a session ends, so settle the
        // display here rather than leaving the last tick frozen on screen.
        socket.off('room:timer-complete');
        socket.on('room:timer-complete', (data) => {
          set((state) => ({
            timer: { ...state.timer, timeLeft: 25 * 60, totalDuration: 25 * 60, isActive: false, mode: 'focus' },
            synergy: data?.synergy || null,
            messages: [
              ...state.messages,
              buildSystemMessage(
                data?.synergy && data.synergy.multiplier > 1
                  ? `${data.message || 'Session complete'} · ⚡ ${data.synergy.multiplier}x Synergy (+${data.synergy.xpAwarded} XP)`
                  : data?.message || 'Session complete'
              ),
            ],
          }));
          get().fetchRoomLeaderboard();
        });

        socket.off('room:chat-message');
        socket.on('room:chat-message', (msg: ChatMessage) => {
          set((state) => {
            if (state.messages.some((m) => m.id === msg.id)) return state;
            return {
              messages: [...state.messages, { ...msg, timestamp: formatTime(msg.timestamp) }],
            };
          });
        });

        socket.off('room:message-pinned');
        socket.on('room:message-pinned', (data: { messageId: string; pinned: boolean }) => {
          set((state) => ({
            messages: state.messages.map((m) =>
              m.id === data.messageId ? { ...m, pinned: data.pinned } : m
            ),
          }));
        });
      } catch (sockErr) {
        console.warn('Socket connect failed, using offline room state');
      }

      set((state) => ({
        activeRoom: room,
        rooms: state.rooms.map((r) => (r._id === room._id ? room : r)),
        isLoading: false,
      }));

      get().fetchChannelMessages(room._id, 'general');
    } catch (err: any) {
      if (err.response?.status === 403) {
        const message = err.response.data?.message || 'You cannot join this room';
        set({ isLoading: false, error: message });
        throw new Error(message);
      }
      console.warn('Backend API get room failed, activating local room:', roomId);
      const currentRooms = get().rooms;
      const existingRoom = currentRooms.find((r) => r._id === roomId || r.slug === roomId);

      const savedUser = (() => {
        try {
          const u = localStorage.getItem('local_user_data');
          return u ? JSON.parse(u) : null;
        } catch {
          return null;
        }
      })();

      const currentUser = {
        _id: savedUser?._id || 'me',
        name: savedUser?.name || 'You',
        picture: savedUser?.picture || 'https://github.com/shadcn.png',
      };

      const localRoom: FocusRoom = existingRoom || {
        _id: roomId,
        name: 'General Study Lounge ☕',
        slug: roomId,
        description: 'Synchronized live study session',
        host: { _id: 'h1', name: 'Alex Rivera', picture: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150' },
        maxParticipants: 10,
        visibility: 'public' as const,
        ambientPreset: 'lofi' as const,
        status: 'focusing' as const,
        participants: [
          { user: { _id: 'h1', name: 'Alex Rivera' }, status: 'focusing' as const },
        ],
        totalFocusMinutes: 120,
        totalSessions: 5,
      };

      const exists = localRoom.participants.some((p) => p.user._id === currentUser._id);
      const updatedParticipants = exists
        ? localRoom.participants.map(p => p.joinedAt ? p : { ...p, joinedAt: new Date().toISOString() })
        : [
            ...localRoom.participants.map(p => p.joinedAt ? p : { ...p, joinedAt: new Date().toISOString() }), 
            { user: currentUser, status: 'focusing' as const, joinedAt: new Date().toISOString() }
          ];

      const updatedRoom: FocusRoom = { ...localRoom, participants: updatedParticipants };

      set((state) => ({
        activeRoom: updatedRoom,
        rooms: state.rooms.some((r) => r._id === roomId)
          ? state.rooms.map((r) => (r._id === roomId ? updatedRoom : r))
          : [updatedRoom, ...state.rooms],
        isLoading: false,
        error: null,
      }));
    }
  },

  leaveRoom: () => {
    const { activeRoom } = get();
    if (activeRoom) {
      try {
        const socket = getSocket();
        socket.emit('room:leave');
        socket.off('room:timer-sync');
        socket.off('room:user-joined');
        socket.off('room:user-left');
        socket.off('room:chat-message');
        socket.off('room:participant-status');
        socket.off('room:participant-task');
        socket.off('room:timer-complete');
        socket.off('room:goal-updated');
        socket.off('room:goal-progress');
        socket.off('room:goal-achieved');
        socket.off('room:ambient-sync');
        socket.off('room:message-pinned');
        socket.off('connect');
        socket.off('error');
        socket.off('connect_error');
        socket.off('reconnect_failed');
      } catch (e) {
        // Socket offline
      }
    }
    set({
      activeRoom: null,
      messages: [],
      activeChannel: 'general',
      channelLoading: false,
      roomLeaderboard: [],
      synergy: null,
      goalCelebration: null,
      realtimeStatus: 'idle',
    });
  },

  startRoomTimer: (durationMinutes = 25, mode = 'focus') => {
    const { activeRoom } = get();
    if (activeRoom) {
      try {
        const socket = getSocket();
        socket.emit('room:start-timer', { roomId: activeRoom._id, durationMinutes, mode });
      } catch (e) {}
    }
  },

  pauseRoomTimer: () => {
    const { activeRoom } = get();
    if (activeRoom) {
      try {
        const socket = getSocket();
        socket.emit('room:pause-timer', { roomId: activeRoom._id });
      } catch (e) {}
    }
  },

  resetRoomTimer: (durationMinutes = 25) => {
    const { activeRoom } = get();
    if (activeRoom) {
      try {
        const socket = getSocket();
        socket.emit('room:reset-timer', { roomId: activeRoom._id, durationMinutes });
      } catch {
        console.warn('Socket unavailable: reset timer not sent');
      }
    }
  },

  setParticipantStatus: (status, isMuted, isCameraOn, isScreenSharing) => {
    const { activeRoom } = get();
    if (!activeRoom) return;
    try {
      const socket = getSocket();
      socket.emit('room:status-update', { roomId: activeRoom._id, status, isMuted, isCameraOn, isScreenSharing });
    } catch {
      console.warn('Socket unavailable: presence update not sent');
    }
  },

  toggleMic: () => {
    const next = !get().isMuted;
    set({ isMuted: next });
    get().setParticipantStatus('focusing', next, get().isCameraOn, get().isScreenSharing);
  },

  toggleCamera: () => {
    const next = !get().isCameraOn;
    set({ isCameraOn: next });
    get().setParticipantStatus('focusing', get().isMuted, next, get().isScreenSharing);
  },

  toggleScreenShare: () => {
    const next = !get().isScreenSharing;
    set({ isScreenSharing: next });
    get().setParticipantStatus('focusing', get().isMuted, get().isCameraOn, next);
  },

  /**
   * Shares one task title with the room, or clears it with `null`. Tasks are private by
   * default (spec §15); this only ever sends the single title the user opted to share.
   */
  shareCurrentTask: (title) => {
    const { activeRoom } = get();
    if (!activeRoom) return;
    try {
      const socket = getSocket();
      socket.emit('room:share-task', { roomId: activeRoom._id, title });
    } catch {
      console.warn('Socket unavailable: shared task not sent');
    }
  },

  setActiveChannel: (channel: RoomChannel) => {
    set({ activeChannel: channel });
    const { activeRoom } = get();
    if (activeRoom) {
      get().fetchChannelMessages(activeRoom._id, channel);
    }
  },

  fetchChannelMessages: async (roomId: string, channel: RoomChannel) => {
    set({ channelLoading: true });
    try {
      const res = await api.get(`/rooms/${roomId}/messages`, {
        params: { channel, code: get().activeRoom?.inviteCode },
      });
      if (Array.isArray(res.data)) {
        set((state) => {
          const otherChannelMessages = state.messages.filter((m) => (m.channel || 'general') !== channel);
          return {
            messages: [...otherChannelMessages, ...res.data.map(fromStoredMessage)],
            channelLoading: false,
          };
        });
        return;
      }
    } catch (err) {
      console.warn('Failed to fetch channel messages, using cached state:', err);
    }
    set({ channelLoading: false });
  },

  sendChatMessage: (text: string, channel?: RoomChannel) => {
    const { activeRoom, activeChannel } = get();
    if (!activeRoom || !text.trim()) return;
    const targetChannel = channel || activeChannel || 'general';

    let socketEmitted = false;
    try {
      const socket = getSocket();
      if (socket && socket.connected) {
        socket.emit('room:chat-message', {
          roomId: activeRoom._id,
          text: text.trim(),
          channel: targetChannel,
        });
        socketEmitted = true;
      }
    } catch (e) {}

    // Only add local message if socket emit failed or offline
    if (!socketEmitted) {
      const savedUser = (() => {
        try {
          const u = localStorage.getItem('local_user_data');
          return u ? JSON.parse(u) : null;
        } catch {
          return null;
        }
      })();

      const newMsg: ChatMessage = {
        id: `msg-${Date.now()}`,
        user: {
          _id: savedUser?._id || 'me',
          name: savedUser?.name || 'You',
          picture: savedUser?.picture || 'https://github.com/shadcn.png',
        },
        text: text.trim(),
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        channel: targetChannel,
        role: 'member',
        pinned: false,
        kind: 'user',
      };
      set((state) => ({
        messages: [...state.messages, newMsg],
      }));
    }
  },

  pinChatMessage: async (messageId: string) => {
    const { activeRoom } = get();
    if (!activeRoom) return;

    try {
      const res = await api.patch(`/rooms/${activeRoom._id}/messages/${messageId}/pin`);
      if (res.data) {
        set((state) => ({
          messages: state.messages.map((m) =>
            m.id === messageId ? { ...m, pinned: res.data.pinned } : m
          ),
        }));
      }
    } catch (err) {
      console.warn('Failed to pin message via API, updating locally & socket');
      set((state) => ({
        messages: state.messages.map((m) =>
          m.id === messageId ? { ...m, pinned: !m.pinned } : m
        ),
      }));
      try {
        const socket = getSocket();
        const msg = get().messages.find((m) => m.id === messageId);
        socket.emit('room:pin-message', { roomId: activeRoom._id, messageId, pinned: !!msg?.pinned });
      } catch (e) {}
    }
  },

  updateRoomGoal: async (targetMinutes: number, title?: string) => {
    const { activeRoom } = get();
    if (!activeRoom) return;
    try {
      const res = await api.patch(`/rooms/${activeRoom._id}/goal`, { targetMinutes, title });
      const updatedGoal = res.data;
      set((state) => {
        if (!state.activeRoom) return state;
        const updated = { ...state.activeRoom, focusGoal: updatedGoal };
        return {
          activeRoom: updated,
          rooms: state.rooms.map((r) => (r._id === updated._id ? updated : r)),
        };
      });
      try {
        const socket = getSocket();
        socket.emit('room:update-goal', { roomId: activeRoom._id, targetMinutes, title });
      } catch (e) {}
    } catch (err: any) {
      console.warn('API update goal failed, updating locally');
      const updatedGoal = {
        targetMinutes,
        currentMinutes: activeRoom.focusGoal?.currentMinutes || 0,
        title: title || activeRoom.focusGoal?.title || 'Shared Room Target',
        achieved: false,
      };
      set((state) => {
        if (!state.activeRoom) return state;
        const updated = { ...state.activeRoom, focusGoal: updatedGoal };
        return {
          activeRoom: updated,
          rooms: state.rooms.map((r) => (r._id === updated._id ? updated : r)),
        };
      });
    }
  },

  setRoomAmbient: (preset: string, isPlaying = true) => {
    const { activeRoom } = get();
    if (!activeRoom) return;
    set((state) => {
      if (!state.activeRoom) return state;
      const updated = {
        ...state.activeRoom,
        ambientPreset: preset as any,
        ambientPlaying: isPlaying,
      };
      return {
        activeRoom: updated,
        rooms: state.rooms.map((r) => (r._id === updated._id ? updated : r)),
      };
    });
    try {
      const socket = getSocket();
      socket.emit('room:set-ambient', { roomId: activeRoom._id, preset, isPlaying });
    } catch (e) {}
  },

  toggleSyncWithRoomAudio: () => {
    set((state) => ({ syncWithRoomAudio: !state.syncWithRoomAudio }));
  },

  fetchRoomLeaderboard: async (targetRoomId?: string) => {
    const roomId = targetRoomId || get().activeRoom?._id;
    if (!roomId) return;
    try {
      const res = await api.get(`/rooms/${roomId}/leaderboard`);
      if (res.data?.leaderboard) {
        set({ roomLeaderboard: res.data.leaderboard });
        return;
      }
    } catch (e) {
      console.warn('API fetchRoomLeaderboard failed, computing from participants');
    }

    // Local fallback ranking
    const active = get().activeRoom;
    if (active && active.participants) {
      const ranked: RoomLeaderboardEntry[] = [...active.participants]
        .map((p, idx) => ({
          rank: idx + 1,
          user: {
            _id: p.user._id,
            name: p.user.name,
            picture: p.user.picture,
            level: p.level || 1,
            streak: p.streak || 1,
            badges: [],
          },
          status: p.status || 'idle',
          focusMinutes: p.focusMinutes || 0,
          xpEarned: p.xp || 0,
          joinedAt: p.joinedAt,
        }))
        .sort((a, b) => b.focusMinutes - a.focusMinutes || b.xpEarned - a.xpEarned)
        .map((item, idx) => ({ ...item, rank: idx + 1 }));

      set({ roomLeaderboard: ranked });
    }
  },

  clearGoalCelebration: () => {
    set({ goalCelebration: null });
  },
}));
