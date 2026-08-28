import { create } from 'zustand';

export type TimerMode = 'pomodoro' | 'short-break' | 'long-break' | 'stopwatch';

export interface TimerState {
  mode: TimerMode;
  timeLeft: number;
  isActive: boolean;
  totalDuration: number;

  setMode: (mode: TimerMode) => void;
  setTimeLeft: (time: number) => void;
  setIsActive: (isActive: boolean) => void;
  toggleTimer: () => void;
  resetTimer: () => void;
  tick: () => void;
  setTotalDuration: (duration: number) => void;
  selectedTag: string;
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

const DEFAULT_DURATIONS = {
  pomodoro: 25 * 60,
  'short-break': 5 * 60,
  'long-break': 15 * 60,
  stopwatch: 0,
};

export const useTimerStore = create<TimerState>((set) => ({
  mode: 'pomodoro',
  timeLeft: DEFAULT_DURATIONS['pomodoro'],
  isActive: false,
  totalDuration: DEFAULT_DURATIONS['pomodoro'],
  selectedTag: 'Study',
  selectedTaskId: 'none',
  activeTaskTitle: 'bncvg',
  lastSessionId: undefined,

  setSelectedTag: (tag) => set({ selectedTag: tag }),
  setSelectedTaskId: (id) => set({ selectedTaskId: id }),
  setActiveTaskTitle: (title) => set({ activeTaskTitle: title }),
  setLastSessionId: (id) => set({ lastSessionId: id }),

  addTime: (seconds) =>
    set((state) => ({
      timeLeft: state.timeLeft + seconds,
      totalDuration: Math.max(state.totalDuration, state.timeLeft + seconds),
    })),

  subtractTime: (seconds) =>
    set((state) => ({
      timeLeft: Math.max(0, state.timeLeft - seconds),
    })),

  setMode: (mode) => {
    const duration = mode === 'stopwatch' ? 0 : (DEFAULT_DURATIONS[mode as keyof typeof DEFAULT_DURATIONS] || 25 * 60);
    set({ mode, isActive: false, totalDuration: duration, timeLeft: duration });
  },

  setTotalDuration: (duration) => set({ totalDuration: duration, timeLeft: duration }),

  setTimeLeft: (time) => set({ timeLeft: time }),

  setIsActive: (isActive) => set({ isActive }),

  toggleTimer: () => set((state) => ({ isActive: !state.isActive })),

  resetTimer: () =>
    set((state) => ({
      isActive: false,
      timeLeft: state.mode === 'stopwatch' ? 0 : state.totalDuration,
    })),

  tick: () =>
    set((state) => {
      if (state.mode === 'stopwatch') {
        return { timeLeft: state.timeLeft + 1 };
      }
      if (state.timeLeft <= 0) {
        return { isActive: false, timeLeft: 0 };
      }
      return { timeLeft: state.timeLeft - 1 };
    }),
}));
