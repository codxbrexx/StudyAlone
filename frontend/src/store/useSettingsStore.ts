import { create } from 'zustand';
import api from '../services/api';
import { toast } from 'sonner';

export interface PomodoroSettings {
  pomodoroDuration: number;
  shortBreakDuration: number;
  longBreakDuration: number;
  autoStartBreak: boolean;
  autoStartPomodoro: boolean;
  longBreakInterval: number;
  autoMiniTimer: boolean;
  use24HourClock: boolean;
  enablePrepareTime: boolean;
  tickingSound: boolean;
  tickingVolume: number;
  tickingSpeed: 'Slow' | 'Normal' | 'Fast';
  alarmEnabled: boolean;
  alarmSound: string;
  alarmVolume: number;
  alarmRepeat: number;
  font: string;
  deepFocusMode: boolean;
  deepFocusTab: 'allow' | 'block';
  allowedSites: string[];
  blockedSites: string[];
  showWidget: boolean;
  motivationQuotes: string[];
  soundEnabled: boolean;
  motivationalQuotes: boolean;
  strictMode: boolean;
  dailyGoal: number;
  theme: 'dark' | 'light' | 'gray' | 'blue' | 'green' | 'purple';
}

interface SettingsState {
  settings: PomodoroSettings;
  isLoading: boolean;
  seedSettings: (backendSettings: any) => void;
  fetchSettings: (options?: { force?: boolean }) => Promise<void>;
  updateSettings: (newSettings: Partial<PomodoroSettings>) => Promise<void>;
}

const defaultSettings: PomodoroSettings = {
  pomodoroDuration: 25,
  shortBreakDuration: 5,
  longBreakDuration: 15,
  autoStartBreak: false,
  autoStartPomodoro: false,
  longBreakInterval: 4,
  autoMiniTimer: true,
  use24HourClock: true,
  enablePrepareTime: false,
  tickingSound: false,
  tickingVolume: 50,
  tickingSpeed: 'Normal',
  alarmEnabled: true,
  alarmSound: 'Bell',
  alarmVolume: 70,
  alarmRepeat: 1,
  font: 'Open Sans',
  deepFocusMode: false,
  deepFocusTab: 'allow',
  allowedSites: [],
  blockedSites: [],
  showWidget: true,
  motivationQuotes: [],
  soundEnabled: true,
  motivationalQuotes: true,
  strictMode: false,
  dailyGoal: 8,
  theme: 'dark',
};

const loadGoogleFont = (fontName: string) => {
  if (!fontName || fontName === 'sans-serif' || fontName === 'system-ui') return;
  const id = `google-font-${fontName.replace(/\s+/g, '-').toLowerCase()}`;
  if (document.getElementById(id)) return;
  const link = document.createElement('link');
  link.id = id;
  link.rel = 'stylesheet';
  link.href = `https://fonts.googleapis.com/css2?family=${encodeURIComponent(fontName)}:wght@300;400;500;600;700;800&display=swap`;
  document.head.appendChild(link);
};

let syncDebounceTimer: ReturnType<typeof setTimeout> | null = null;
let settingsInFlight: Promise<void> | null = null;
let lastSettingsFetchedAt = 0;
const SETTINGS_COOLDOWN_MS = 15_000;

export const useSettingsStore = create<SettingsState>((set, get) => ({
  settings: defaultSettings,
  isLoading: false,

  seedSettings: (backendSettings: any) => {
    if (!backendSettings) return;
    const loadedSettings = {
      ...defaultSettings,
      ...backendSettings,
      pomodoroDuration: backendSettings.focusDuration ?? defaultSettings.pomodoroDuration,
      shortBreakDuration: backendSettings.shortBreakDuration ?? defaultSettings.shortBreakDuration,
      longBreakDuration: backendSettings.longBreakDuration ?? defaultSettings.longBreakDuration,
      autoStartBreak: backendSettings.autoStartBreak ?? defaultSettings.autoStartBreak,
      autoStartPomodoro: backendSettings.autoStartSession ?? defaultSettings.autoStartPomodoro,
    };
    set({ settings: loadedSettings });
    lastSettingsFetchedAt = Date.now();
    if (loadedSettings.font) {
      loadGoogleFont(loadedSettings.font);
      document.body.style.fontFamily = `"${loadedSettings.font}", sans-serif`;
    }
  },

  fetchSettings: async (options) => {
    const force = options?.force ?? false;
    if (!force && settingsInFlight) {
      return settingsInFlight;
    }
    if (!force && Date.now() - lastSettingsFetchedAt < SETTINGS_COOLDOWN_MS) {
      return;
    }

    set({ isLoading: true });
    const fetchPromise = (async () => {
      const start = performance.now();
      try {
        const isGuest = localStorage.getItem('isGuest') === 'true';
        let loadedSettings = { ...defaultSettings };
        if (isGuest) {
          const local = localStorage.getItem('guest-settings');
          if (local) {
            try {
              loadedSettings = { ...defaultSettings, ...JSON.parse(local) };
            } catch {}
          }
        } else {
          const { data } = await api.get('/auth/profile');
          const backendSettings = data.settings || {};
          loadedSettings = {
            ...defaultSettings,
            ...backendSettings,
            pomodoroDuration: backendSettings.focusDuration ?? defaultSettings.pomodoroDuration,
            shortBreakDuration: backendSettings.shortBreakDuration ?? defaultSettings.shortBreakDuration,
            longBreakDuration: backendSettings.longBreakDuration ?? defaultSettings.longBreakDuration,
            autoStartBreak: backendSettings.autoStartBreak ?? defaultSettings.autoStartBreak,
            autoStartPomodoro: backendSettings.autoStartSession ?? defaultSettings.autoStartPomodoro,
          };
        }

        set({ settings: loadedSettings });
        lastSettingsFetchedAt = Date.now();
        console.log(`[PERF:frontend] fetchSettings took ${(performance.now() - start).toFixed(1)}ms`);

        if (loadedSettings.font) {
          loadGoogleFont(loadedSettings.font);
          document.body.style.fontFamily = `"${loadedSettings.font}", sans-serif`;
        }
      } catch (error) {
        console.error('Failed to fetch settings', error);
      } finally {
        set({ isLoading: false });
        settingsInFlight = null;
      }
    })();

    settingsInFlight = fetchPromise;
    return fetchPromise;
  },

  updateSettings: async (newSettings) => {
    const previousSettings = get().settings;
    const updated = { ...previousSettings, ...newSettings };
    set({ settings: updated });

    // Apply font dynamically if changed
    if (newSettings.font) {
      loadGoogleFont(newSettings.font);
      document.body.style.fontFamily = `"${newSettings.font}", sans-serif`;
    }

    const isGuest = localStorage.getItem('isGuest') === 'true';
    if (isGuest) {
      localStorage.setItem('guest-settings', JSON.stringify(updated));
      toast.success('Settings saved');
      return;
    }

    // Debounce API calls to prevent flooding on slider drag
    if (syncDebounceTimer) {
      clearTimeout(syncDebounceTimer);
    }

    syncDebounceTimer = setTimeout(async () => {
      try {
        const backendPayload = {
          settings: {
            ...updated,
            focusDuration: updated.pomodoroDuration,
            shortBreakDuration: updated.shortBreakDuration,
            longBreakDuration: updated.longBreakDuration,
            autoStartBreak: updated.autoStartBreak,
            autoStartSession: updated.autoStartPomodoro,
          },
        };

        await api.put('/auth/profile', backendPayload);
        toast.success('Settings saved');
      } catch (error) {
        console.error('Failed to update settings', error);
        toast.error('Failed to save settings');
        set({ settings: previousSettings });
      }
    }, 400);
  },
}));
