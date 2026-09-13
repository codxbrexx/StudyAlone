import { create } from 'zustand';
import api from '@/services/api';
import { toast } from 'sonner';

export interface Badge {
  id: string;
  name: string;
  description: string;
  icon: string;
  tier: 'bronze' | 'silver' | 'gold' | 'platinum';
  rarity?: 'common' | 'uncommon' | 'rare' | 'epic' | 'legendary';
  category?: 'streaks' | 'sessions' | 'rooms' | 'xp' | 'milestones' | 'special';
  unlocked: boolean;
  earnedAt?: string | null;
  progress?: {
    current: number;
    target: number;
    percentage: number;
  };
}

export interface ProfileFrame {
  id: string;
  name: string;
  description: string;
  requirementType: 'default' | 'level' | 'badge';
  requirementValue: any;
  previewClass: string;
  tier: string;
  unlocked?: boolean;
  isEquipped?: boolean;
}

export interface XpSummary {
  totalXP: number;
  dailyXP?: number;
  dailyXPCap?: number;
  weeklyXP: number;
  monthlyXP: number;
  level: number;
  levelTitle?: string;
  colorToken?: string;
  accentHex?: string;
  rankTier?: string;
  currentLevelXPThreshold: number;
  nextLevelXPThreshold: number;
  progressPercent: number;
  currentStreak: number;
  longestStreak: number;
  streakShield: {
    active: boolean;
    expiresAt?: string | null;
  };
  equippedFrame?: string;
  unlockedFrames?: string[];
  earnedBadgesCount: number;
  totalBadgesCount: number;
}

interface BadgeState {
  xpSummary: XpSummary | null;
  badges: Badge[];
  frames: ProfileFrame[];
  frameOfTheDay: {
    frame: ProfileFrame;
    isUnlocked: boolean;
    isEquipped: boolean;
  } | null;
  equippedFrame: string;
  isLoading: boolean;
  error: string | null;
  recentUnlockedBadge: Badge | null;

  // Actions
  fetchXpSummary: () => Promise<void>;
  fetchBadges: () => Promise<void>;
  fetchFrames: () => Promise<void>;
  fetchFrameOfTheDay: () => Promise<void>;
  equipFrame: (frameId: string) => Promise<boolean>;
  activateShield: () => Promise<void>;
  clearRecentBadge: () => void;
  setRecentUnlockedBadge: (badge: Badge | null) => void;
}

export const useBadgeStore = create<BadgeState>((set) => ({
  xpSummary: null,
  badges: [],
  frames: [],
  frameOfTheDay: null,
  equippedFrame: 'default',
  isLoading: false,
  error: null,
  recentUnlockedBadge: null,

  fetchXpSummary: async () => {
    set({ isLoading: true, error: null });
    try {
      const response = await api.get('/xp/me');
      set({ xpSummary: response.data, isLoading: false });
      set({
        xpSummary: response.data,
        equippedFrame: response.data.equippedFrame || 'default',
        isLoading: false,
      });
    } catch (err: any) {
      set({
        error: err.response?.data?.message || 'Failed to fetch XP summary',
        isLoading: false,
      });
    }
  },

  fetchBadges: async () => {
    try {
      const response = await api.get('/xp/badges');
      set({ badges: response.data });
    } catch (err: any) {
      console.error('Failed to fetch badges', err);
    }
  },

  fetchFrames: async () => {
    try {
      const response = await api.get('/xp/frames');
      set({
        frames: response.data.frames,
        equippedFrame: response.data.equippedFrame || 'default',
      });
    } catch (err: any) {
      console.error('Failed to fetch frames', err);
    }
  },

  fetchFrameOfTheDay: async () => {
    try {
      const response = await api.get('/xp/frame-of-day');
      set({ frameOfTheDay: response.data });
    } catch (err: any) {
      console.error('Failed to fetch frame of the day', err);
    }
  },

  equipFrame: async (frameId: string) => {
    try {
      const response = await api.post('/xp/frame/equip', { frameId });
      const newEquipped = response.data.equippedFrame || frameId;
      set((state) => ({
        equippedFrame: newEquipped,
        xpSummary: state.xpSummary ? { ...state.xpSummary, equippedFrame: newEquipped } : null,
        frames: state.frames.map((f) => ({
          ...f,
          isEquipped: f.id === newEquipped,
        })),
      }));
      toast.success(response.data.message || 'Frame equipped!');
      return true;
    } catch (err: any) {
      const msg = err.response?.data?.message || 'Could not equip frame';
      toast.error(msg);
      return false;
    }
  },

  activateShield: async () => {
    try {
      const response = await api.post('/xp/streak-shield');
      set((state) => ({
        xpSummary: state.xpSummary
          ? { ...state.xpSummary, streakShield: response.data.streakShield }
          : null,
      }));
      toast.success('Streak shield activated for 7 days!');
    } catch (err: any) {
      set({ error: err.response?.data?.message || 'Failed to activate streak shield' });
      toast.error(err.response?.data?.message || 'Failed to activate streak shield');
    }
  },

  clearRecentBadge: () => set({ recentUnlockedBadge: null }),
  setRecentUnlockedBadge: (badge: Badge | null) => set({ recentUnlockedBadge: badge }),
}));
