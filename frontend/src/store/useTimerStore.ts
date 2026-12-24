import { create } from 'zustand';
import { tagService, type TagItem } from '@/services/tagService';

export type TimerMode = 'pomodoro' | 'short-break' | 'long-break' | 'stopwatch';

export interface ExtensionTimerState {
  running: boolean;
  remaining: number;
  totalSeconds: number;
  mode: string;
  tag?: string;
}

export interface TimerState {
  mode: TimerMode;
  timeLeft: number;
  isActive: boolean;
  totalDuration: number;
  countdownDeadline: number | null;

  setMode: (mode: TimerMode) => void;
  setTimeLeft: (time: number) => void;
  setIsActive: (isActive: boolean) => void;
  toggleTimer: () => void;
  resetTimer: () => void;
  tick: () => void;
  setTotalDuration: (duration: number) => void;
  setCountdownDeadline: (deadline: number | null) => void;

  syncFromExtension: (extState: ExtensionTimerState) => void;
  subscribeToExtension: () => () => void;

  // Custom User Tags State
  selectedTag: string;
  userTags: TagItem[];
  fetchUserTags: () => Promise<void>;
  addUserTag: (name: string) => Promise<TagItem | null>;
  removeUserTag: (id: string) => Promise<void>;

  selectedTaskId: string;
  activeTaskTitle: string;
  lastSessionId?: string;
  addTime: (seconds: number) => void;
  subtractTime: (seconds: number) => void;
  setSelectedTag: (tag: string) => void;
  setSelectedTaskId: (id: string) => void;
  setActiveTaskTitle: (title: string) => void;
  setLastSessionId: (id: string | undefined) => void;
}

export const EXT_MODE_TO_STORE: Record<string, TimerMode> = {
  focus: 'pomodoro',
  short: 'short-break',
  long: 'long-break',
  pomodoro: 'pomodoro',
  'short-break': 'short-break',
  'long-break': 'long-break',
  stopwatch: 'stopwatch',
};

export const STORE_MODE_TO_EXT: Record<TimerMode, string> = {
  pomodoro: 'focus',
  'short-break': 'short',
  'long-break': 'long',
  stopwatch: 'focus',
};

const DEFAULT_DURATIONS = {
  pomodoro: 25 * 60,
  'short-break': 5 * 60,
  'long-break': 15 * 60,
  stopwatch: 0,
};

const DEFAULT_TAGS: TagItem[] = [
  { _id: 'default-1', name: 'Study', color: '#6E36E4' },
  { _id: 'default-2', name: 'Coding', color: '#3B82F6' },
  { _id: 'default-3', name: 'Reading', color: '#10B981' },
  { _id: 'default-4', name: 'Design', color: '#F59E0B' },
  { _id: 'default-5', name: 'Writing', color: '#EC4899' },
  { _id: 'default-6', name: 'Deep Work', color: '#8B5CF6' },
];

const loadLocalTags = (): TagItem[] => {
  try {
    const raw = localStorage.getItem('custom-user-tags');
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch (e) {
    // Ignore parse error
  }
  return DEFAULT_TAGS;
};

const saveLocalTags = (tags: TagItem[]) => {
  try {
    localStorage.setItem('custom-user-tags', JSON.stringify(tags));
  } catch (e) {
    // Ignore storage error
  }
};

const initialTags = loadLocalTags();

export const useTimerStore = create<TimerState>((set, get) => ({
  mode: 'pomodoro',
  timeLeft: DEFAULT_DURATIONS['pomodoro'],
  isActive: false,
  totalDuration: DEFAULT_DURATIONS['pomodoro'],
  countdownDeadline: null,

  selectedTag: initialTags[0]?.name || 'Study',
  userTags: initialTags,

  fetchUserTags: async () => {
    try {
      const serverTags = await tagService.getTags();
      if (Array.isArray(serverTags) && serverTags.length > 0) {
        const existingNames = new Set(serverTags.map((t) => t.name.toLowerCase()));
        const merged = [...serverTags, ...DEFAULT_TAGS.filter((d) => !existingNames.has(d.name.toLowerCase()))];
        set({ userTags: merged });
        saveLocalTags(merged);
        if (!get().selectedTag) {
          set({ selectedTag: merged[0].name });
        }
        return;
      }
    } catch (error) {
      console.warn('Backend tags fetch failed, using local tags:', error);
    }

    const localTags = loadLocalTags();
    set({ userTags: localTags });
    if (!get().selectedTag && localTags.length > 0) {
      set({ selectedTag: localTags[0].name });
    }
  },

  addUserTag: async (name: string) => {
    const trimmed = name.trim();
    if (!trimmed) return null;

    let newTag: TagItem | null = null;
    try {
      newTag = await tagService.createTag(trimmed);
    } catch (error) {
      console.warn('Backend tag creation failed, creating local tag fallback:', error);
    }

    if (!newTag) {
      newTag = {
        _id: 'tag-' + Date.now(),
        name: trimmed,
        color: '#6E36E4',
      };
    }

    const current = get().userTags;
    const exists = current.find((t) => t.name.toLowerCase() === trimmed.toLowerCase());
    const updated = exists ? current : [...current, newTag];

    set({ userTags: updated, selectedTag: newTag.name });
    saveLocalTags(updated);
    return newTag;
  },

  removeUserTag: async (id: string) => {
    try {
      await tagService.deleteTag(id);
    } catch (error) {
      console.warn('Backend tag delete failed, removing locally:', error);
    }

    const updated = get().userTags.filter((t) => t._id !== id);
    const currentSelected = get().selectedTag;
    const deletedTag = get().userTags.find((t) => t._id === id);

    set({
      userTags: updated,
      selectedTag: currentSelected === deletedTag?.name ? (updated[0]?.name || 'Study') : currentSelected,
    });
    saveLocalTags(updated);
  },

  selectedTaskId: 'none',
  activeTaskTitle: '',
  lastSessionId: undefined,

  setSelectedTag: (tag) => set({ selectedTag: tag }),
  setSelectedTaskId: (id) => set({ selectedTaskId: id }),
  setActiveTaskTitle: (title) => set({ activeTaskTitle: title }),
  setLastSessionId: (id) => set({ lastSessionId: id }),

  addTime: (seconds) =>
    set((state) => ({
      timeLeft: state.timeLeft + seconds,
      totalDuration: Math.max(state.totalDuration, state.timeLeft + seconds),
      countdownDeadline:
        state.isActive && state.mode !== 'stopwatch' && state.countdownDeadline !== null
          ? state.countdownDeadline + seconds * 1000
          : state.countdownDeadline,
    })),

  subtractTime: (seconds) =>
    set((state) => {
      const adjustment = Math.min(seconds, state.timeLeft);
      return {
        timeLeft: state.timeLeft - adjustment,
        countdownDeadline:
          state.isActive && state.mode !== 'stopwatch' && state.countdownDeadline !== null
            ? state.countdownDeadline - adjustment * 1000
            : state.countdownDeadline,
      };
    }),

  setMode: (mode) => {
    const duration = mode === 'stopwatch' ? 0 : (DEFAULT_DURATIONS[mode as keyof typeof DEFAULT_DURATIONS] || 25 * 60);
    set({ mode, isActive: false, totalDuration: duration, timeLeft: duration, countdownDeadline: null });
  },

  setTotalDuration: (duration) => set({ totalDuration: duration, timeLeft: duration, countdownDeadline: null }),

  setCountdownDeadline: (deadline) => set({ countdownDeadline: deadline }),

  setTimeLeft: (time) => set({ timeLeft: time }),

  setIsActive: (isActive) =>
    set((state) => {
      if (isActive && state.mode !== 'stopwatch' && state.timeLeft <= 0) {
        const resetDuration = state.totalDuration > 0 ? state.totalDuration : 25 * 60;
        return {
          isActive: true,
          timeLeft: resetDuration,
          totalDuration: resetDuration,
          countdownDeadline: Date.now() + resetDuration * 1000,
        };
      }
      return { isActive, ...(isActive ? {} : { countdownDeadline: null }) };
    }),

  toggleTimer: () =>
    set((state) => {
      const nextActive = !state.isActive;
      if (nextActive && state.mode !== 'stopwatch' && state.timeLeft <= 0) {
        const resetDuration = state.totalDuration > 0 ? state.totalDuration : 25 * 60;
        return {
          isActive: true,
          timeLeft: resetDuration,
          totalDuration: resetDuration,
          countdownDeadline: Date.now() + resetDuration * 1000,
        };
      }
      return {
        isActive: nextActive,
        ...(nextActive
          ? { countdownDeadline: Date.now() + state.timeLeft * 1000 }
          : { countdownDeadline: null }),
      };
    }),

  resetTimer: () =>
    set((state) => {
      const defaultDuration = state.totalDuration > 0 ? state.totalDuration : 25 * 60;
      return {
        isActive: false,
        countdownDeadline: null,
        totalDuration: defaultDuration,
        timeLeft: state.mode === 'stopwatch' ? 0 : defaultDuration,
      };
    }),

  tick: () =>
    set((state) => {
      if (state.mode === 'stopwatch') {
        return { timeLeft: state.timeLeft + 1 };
      }
      if (state.timeLeft <= 0) {
        const resetDuration = state.totalDuration > 0 ? state.totalDuration : 25 * 60;
        return { isActive: false, timeLeft: resetDuration, totalDuration: resetDuration, countdownDeadline: null };
      }
      return { timeLeft: state.timeLeft - 1 };
    }),

  syncFromExtension: (extState) => {
    const current = get();
    const incomingDeadline = extState.running ? Date.now() + extState.remaining * 1000 : null;

    // Anti-loop guard: ignore if web-app is already active with an earlier deadline
    if (
      current.isActive &&
      current.countdownDeadline !== null &&
      extState.running &&
      incomingDeadline !== null &&
      current.countdownDeadline <= incomingDeadline
    ) {
      return;
    }

    // Finished in both places: let GlobalTimer complete it here, so the session is saved.
    if (current.isActive && !extState.running && extState.remaining <= 0) {
      if (current.mode !== 'stopwatch') set({ timeLeft: 0 });
      return;
    }

    const mappedMode: TimerMode =
      EXT_MODE_TO_STORE[extState.mode] || (extState.mode as TimerMode) || 'pomodoro';

    set({
      isActive: extState.running,
      timeLeft: Math.max(0, extState.remaining),
      totalDuration: extState.totalSeconds || extState.remaining || current.totalDuration,
      mode: mappedMode,
      selectedTag: extState.tag || current.selectedTag,
      countdownDeadline: incomingDeadline,
    });
  },

  subscribeToExtension: () => subscribeToExtension(),
}));

export const subscribeToExtension = () => {
  if (typeof window === 'undefined') return () => {};

  let debounceTimer: ReturnType<typeof setTimeout> | null = null;

  const unsubscribe = useTimerStore.subscribe((state, prevState) => {
    // The extension only knows countdowns: a 0-second one would "finish" at once
    // and stop the stopwatch here.
    if (state.mode === 'stopwatch') return;

    const activeChanged = state.isActive !== prevState.isActive;
    const modeChanged = state.mode !== prevState.mode;
    const durationChanged = state.totalDuration !== prevState.totalDuration;
    const tagChanged = state.selectedTag !== prevState.selectedTag;

    if (!activeChanged && !modeChanged && !durationChanged && !tagChanged) {
      return;
    }

    if (debounceTimer) {
      clearTimeout(debounceTimer);
    }

    debounceTimer = setTimeout(() => {
      const extMode = STORE_MODE_TO_EXT[state.mode] || 'focus';

      if (state.isActive) {
        window.postMessage(
          {
            source: 'ds-webapp',
            type: 'TIMER_START',
            totalSeconds: state.totalDuration,
            mode: extMode,
            tag: state.selectedTag,
          },
          '*'
        );
      } else if (!state.isActive && prevState.isActive) {
        if (state.timeLeft <= 0) {
          window.postMessage(
            {
              source: 'ds-webapp',
              type: 'TIMER_RESET',
              totalSeconds: state.totalDuration,
              mode: extMode,
              tag: state.selectedTag,
            },
            '*'
          );
        } else {
          window.postMessage(
            {
              source: 'ds-webapp',
              type: 'TIMER_PAUSE',
            },
            '*'
          );
        }
      } else if (modeChanged || durationChanged) {
        window.postMessage(
          {
            source: 'ds-webapp',
            type: 'TIMER_RESET',
            totalSeconds: state.totalDuration,
            mode: extMode,
            tag: state.selectedTag,
          },
          '*'
        );
      }
    }, 500);
  });

  return () => {
    if (debounceTimer) clearTimeout(debounceTimer);
    unsubscribe();
  };
};
