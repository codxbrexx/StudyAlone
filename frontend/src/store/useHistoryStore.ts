import { create } from 'zustand';
import api from '../services/api';
import { toast } from 'sonner';
import { useBadgeStore } from './useBadgeStore';
import offlineSyncService from '../services/mobile/offlineSyncService';
import haptics from '../services/mobile/hapticsService';

export interface PomodoroSession {
  id?: string;
  type: 'pomodoro' | 'short-break' | 'long-break';
  duration: number; // in minutes
  startTime: Date;
  endTime: Date;
  tag?: string;
  mood?: string;
  taskId?: string;
  note?: string;
}

export interface ClockEntry {
  id: string; // Backend _id
  clockIn: Date;
  clockOut?: Date;
  date: string;
  breakTime: number; // in seconds
}

// Several top bars and modals each call fetchHistory() on mount so history is
// ready regardless of which one renders first. Without a cooldown, switching
// between the focus canvas and a standard page (each with its own top bar)
// re-fetches the full session/clock history on every navigation.
const FETCH_COOLDOWN_MS = 15_000;

const typeMappingReverse: Record<string, PomodoroSession['type']> = {
  focus: 'pomodoro',
  shortBreak: 'short-break',
  longBreak: 'long-break',
};

interface HistoryState {
  sessions: PomodoroSession[];
  clockEntries: ClockEntry[];
  isLoading: boolean;
  lastFetchedAt: number | null;
  pendingDebriefSessionId: string | null;

  fetchHistory: (options?: { force?: boolean }) => Promise<void>;
  addSession: (session: PomodoroSession) => Promise<string | undefined>;
  updateSession: (id: string, updates: Partial<PomodoroSession>) => Promise<void>;
  deleteSession: (id: string) => Promise<void>;
  setPendingDebrief: (id: string | null) => void;
  clearPendingDebrief: () => void;
  submitJournalDebrief: (sessionId: string, fields: {
    reflection?: string;
    energyRating?: number;
    focusQuality?: number;
    linkedDocumentId?: string | null;
    milestone?: boolean;
    subject?: string;
    tags?: string[];
    keyInsights?: string;
  }) => Promise<void>;

  // Clock In/Out
  clockIn: () => Promise<void>;
  clockOut: (breakTime: number, notes?: string) => Promise<void>;

  addClockEntry: (entry: Omit<ClockEntry, 'id'>) => Promise<void>; // Used for Clock In
  updateClockEntry: (id: string, updates: Partial<ClockEntry>) => Promise<void>; // Used for Clock Out
}

export const useHistoryStore = create<HistoryState>((set, get) => ({
  sessions: [],
  clockEntries: [],
  isLoading: false,
  lastFetchedAt: null,
  pendingDebriefSessionId: null,

  setPendingDebrief: (id) => set({ pendingDebriefSessionId: id }),
  clearPendingDebrief: () => set({ pendingDebriefSessionId: null }),

  submitJournalDebrief: async (sessionId, fields) => {
    const isGuest = localStorage.getItem('isGuest') === 'true';
    if (isGuest) return;
    try {
      await api.patch(`/sessions/${sessionId}`, fields);
    } catch (error) {
      console.error('Failed to save journal debrief', error);
      throw error; // the caller reports it, and must not also claim success
    }
  },

  fetchHistory: async (options) => {
    const { isLoading, lastFetchedAt } = get();
    const force = options?.force ?? false;
    if (!force && (isLoading || (lastFetchedAt !== null && Date.now() - lastFetchedAt < FETCH_COOLDOWN_MS))) {
      return;
    }

    set({ isLoading: true });
    try {
      const isGuest = localStorage.getItem('isGuest') === 'true';

      if (isGuest) {
        const localSessions = JSON.parse(localStorage.getItem('guest-sessions') || '[]');
        const localEntries = JSON.parse(localStorage.getItem('guest-clock-entries') || '[]');

        set({
          sessions: localSessions.map((s: any) => ({
            ...s,
            startTime: new Date(s.startTime),
            endTime: new Date(s.endTime),
          })),
          clockEntries: localEntries.map((l: any) => ({
            ...l,
            clockIn: new Date(l.clockIn),
            clockOut: l.clockOut ? new Date(l.clockOut) : undefined,
          })),
          lastFetchedAt: Date.now(),
        });
        set({ isLoading: false });
        return;
      }

      const start = performance.now();
      const [sessionsRes, logsRes] = await Promise.all([
        api.get('/sessions'),
        api.get('/clock/logs'),
      ]);

      set({
        sessions: sessionsRes.data.map((s: any) => ({
          ...s,
          type: typeMappingReverse[s.type] || s.type,
          startTime: new Date(s.startTime),
          endTime: new Date(s.endTime),
        })),
        clockEntries: logsRes.data.map((l: any) => ({
          id: l._id,
          clockIn: new Date(l.startTime),
          clockOut: l.endTime ? new Date(l.endTime) : undefined,
          date: new Date(l.startTime).toLocaleDateString('en-CA'),
          breakTime: l.breakTime || 0,
        })),
        lastFetchedAt: Date.now(),
      });
      console.log(`[PERF:frontend] fetchHistory (/sessions + /clock/logs) took ${(performance.now() - start).toFixed(1)}ms`);
    } catch (error) {
      console.error('Failed to fetch history', error);
    } finally {
      set({ isLoading: false });
    }
  },

  addSession: async (session) => {
    const isGuest = localStorage.getItem('isGuest') === 'true';
    if (isGuest) {
      const newId = crypto.randomUUID();
      set((state) => {
        const newSession = {
          ...session,
          id: newId,
          duration: Math.round(session.duration * 60),
        };
        const updatedSessions = [newSession, ...state.sessions];
        localStorage.setItem('guest-sessions', JSON.stringify(updatedSessions));
        return { sessions: updatedSessions };
      });
      return newId;
    }

    const typeMapping: Record<string, string> = {
      pomodoro: 'focus',
      'short-break': 'shortBreak',
      'long-break': 'longBreak',
    };

    try {
      const backendSession = {
        type: typeMapping[session.type] || session.type,
        startTime: session.startTime,
        endTime: session.endTime,
        duration: Math.round(session.duration * 60),
        task: session.taskId,
        mood: session.mood,
        tag: session.tag,
      };

      const { data } = await api.post('/sessions', backendSession);
      const newSession = {
        ...data,
        type: typeMappingReverse[data.type] || data.type,
        startTime: new Date(data.startTime),
        endTime: new Date(data.endTime),
      };

      set((state) => ({
        sessions: [newSession, ...state.sessions],
      }));

      if (data?.newlyEarnedBadges && data.newlyEarnedBadges.length > 0) {
        useBadgeStore.getState().setRecentUnlockedBadge(data.newlyEarnedBadges[0]);
        useBadgeStore.getState().fetchBadges();
      }
      // Always refresh XP summary so streak, XP, and rank level immediately update
      useBadgeStore.getState().fetchXpSummary();

      const sessionId = newSession._id || newSession.id;
      // Trigger post-session retrospective debrief (focus sessions only)
      if (newSession.type === 'pomodoro' && sessionId) {
        set({ pendingDebriefSessionId: sessionId });
      }
      haptics.notificationSuccess();
      return sessionId;
    } catch (error) {
      console.error(error);
      if (typeof window !== 'undefined' && !window.navigator.onLine) {
        offlineSyncService.queueSession({
          task: session.taskId,
          type: (typeMapping[session.type] || session.type) as any,
          startTime: session.startTime.toISOString(),
          endTime: session.endTime.toISOString(),
          duration: Math.round(session.duration * 60),
          mood: session.mood,
          tag: session.tag,
        });
        toast.info('Offline: Focus session saved locally, will sync automatically');
      } else {
        toast.error('Failed to save session');
      }
    }
  },

  updateSession: async (id, updates) => {
    const isGuest = localStorage.getItem('isGuest') === 'true';
    if (isGuest) {
      set((state) => {
        const updated = state.sessions.map((s) => (s.id === id ? { ...s, ...updates } : s));
        localStorage.setItem('guest-sessions', JSON.stringify(updated));
        return { sessions: updated };
      });
      return;
    }

    try {
      await api.patch(`/sessions/${id}`, updates);
      set((state) => ({
        sessions: state.sessions.map((s) => (s.id === id ? { ...s, ...updates } : s)),
      }));
    } catch (error) {
      console.error('Failed to update session', error);
    }
  },

  deleteSession: async (id) => {
    const isGuest = localStorage.getItem('isGuest') === 'true';
    if (isGuest) {
      set((state) => {
        const updated = state.sessions.filter((s) => s.id !== id);
        localStorage.setItem('guest-sessions', JSON.stringify(updated));
        return { sessions: updated };
      });
      toast.success('Session deleted');
      return;
    }

    try {
      await api.delete(`/sessions/${id}`);
      set((state) => ({
        sessions: state.sessions.filter((s) => (s.id || (s as any)._id) !== id),
      }));
      toast.success('Session deleted');
    } catch (error) {
      console.error('Failed to delete session', error);
      toast.error('Failed to delete session');
    }
  },

  clockIn: async () => {
    // Direct action if needed
  },
  clockOut: async (_breakTime, _notes) => {
    // Direct action if needed
  },

  // Compatibility Implementations
  addClockEntry: async (entry) => {
    if (!entry.clockOut) {
      const isGuest = localStorage.getItem('isGuest') === 'true';

      if (isGuest) {
        const newEntry = {
          id: crypto.randomUUID(),
          clockIn: entry.clockIn,
          clockOut: undefined,
          date: entry.date,
          breakTime: 0,
        };
        set((state) => {
          const updated = [newEntry, ...state.clockEntries];
          localStorage.setItem('guest-clock-entries', JSON.stringify(updated));
          return { clockEntries: updated };
        });
        toast.success('Clocked in (Guest)');
        return;
      }

      // It's a Clock In
      try {
        const { data } = await api.post('/clock/start');
        const newEntry = {
          id: data._id,
          clockIn: new Date(data.startTime),
          clockOut: undefined,
          date: new Date(data.startTime).toLocaleDateString('en-CA'),
          breakTime: 0,
        };
        set((state) => ({ clockEntries: [newEntry, ...state.clockEntries] }));
        toast.success('Clocked in successfully');
      } catch (error: any) {
        toast.error(error.response?.data?.message || 'Failed to clock in');
        throw error;
      }
    }
  },

  updateClockEntry: async (id, updates) => {
    const isGuest = localStorage.getItem('isGuest') === 'true';

    if (isGuest) {
      set((state) => {
        const updatedEntries = state.clockEntries.map((e) =>
          e.id === id ? { ...e, ...updates } : e
        );
        localStorage.setItem('guest-clock-entries', JSON.stringify(updatedEntries));
        return { clockEntries: updatedEntries };
      });
      if (updates.clockOut) toast.success('Clocked out (Guest)');
      return;
    }

    // If updating clockOut, call /stop
    if (updates.clockOut) {
      try {
        const { data } = await api.post('/clock/stop', {
          breakTime: updates.breakTime,
          notes: '',
        });
        set((state) => ({
          clockEntries: state.clockEntries.map((e) =>
            e.id === id
              ? {
                  ...e,
                  clockOut: new Date(data.endTime),
                  breakTime: data.breakTime,
                }
              : e
          ),
        }));
        toast.success('Clocked out successfully');
      } catch (error: any) {
        toast.error(error.response?.data?.message || 'Failed to clock out');
        throw error;
      }
    }
  },
}));
