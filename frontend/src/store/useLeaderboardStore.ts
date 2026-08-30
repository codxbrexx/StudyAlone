import { create } from 'zustand';
import axios from 'axios';
import { toast } from 'sonner';

export type Trend = 'up' | 'down' | 'neutral';

export interface LeaderboardUser {
  rank: number;
  userId: string;
  name: string;
  avatar: string;
  picture?: string;
  flag?: string;
  bio?: string;
  focusedTime: string;
  xp?: number;
  gifts?: number;
  trend?: Trend;
  stream?: string;
}

export const DEFAULT_TEST_USERS: LeaderboardUser[] = [
  {
    rank: 1,
    userId: 'u_mailinh',
    name: 'Mai Linh',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=100&q=80',
    flag: '🇻🇳',
    bio: "Brighten someone's study day!",
    focusedTime: '8h 20m',
    gifts: 2,
    trend: 'up',
  },
  {
    rank: 2,
    userId: 'u_spoorthi',
    name: 'Spoorthi',
    avatar: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=100&q=80',
    flag: '🇮🇳',
    bio: '< Inspire > Focus Learner',
    focusedTime: '7h 10m',
    gifts: 5,
    trend: 'up',
  },
  {
    rank: 3,
    userId: 'u_sunshine',
    name: '✨Sunshine✨',
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=100&q=80',
    flag: '🇸🇬',
    bio: 'You either suffer the grind or suffer regret',
    focusedTime: '6h 06m',
    gifts: 8,
    trend: 'down',
  },
  {
    rank: 4,
    userId: 'u_tdk',
    name: 'TDK',
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=100&q=80',
    flag: '🇻🇳',
    bio: "Don't stop when you're tired. Stop when you're done. (David Goggins)",
    focusedTime: '5h 34m',
    gifts: 1,
    trend: 'up',
  },
  {
    rank: 5,
    userId: 'u_imuthu',
    name: 'Imuthu Iraj Wijamuni',
    avatar: 'https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?auto=format&fit=crop&w=100&q=80',
    flag: '🇱🇰',
    bio: "Goals : 9A's For O/L 2026 | Become an AI Engineer",
    focusedTime: '5h 0m',
    gifts: 3,
    trend: 'up',
  },
  {
    rank: 6,
    userId: 'u_quockhanh',
    name: 'Nguyễn Quốc Khánh',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=100&q=80',
    flag: '🇻🇳',
    bio: 'My bio: editbox.store',
    focusedTime: '4h 45m',
    gifts: 4,
    trend: 'down',
  },
  {
    rank: 7,
    userId: 'u_bloodygloves',
    name: 'BloodyGloves',
    avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=100&q=80',
    flag: '🇨🇴',
    bio: 'escape slavery',
    focusedTime: '4h 12m',
    gifts: 2,
    trend: 'neutral',
  },
];

interface LeaderboardState {
  scope: 'global' | 'friends';
  timeframe: 'daily' | 'weekly' | 'monthly';
  period: 'daily' | 'weekly' | 'monthly' | 'alltime';
  stream: string;
  totalParticipants: number;
  selectedDate: Date;
  isRulesModalOpen: boolean;
  rankings: LeaderboardUser[];
  userRank: LeaderboardUser | null;
  isLoading: boolean;
  error: string | null;

  setScope: (scope: 'global' | 'friends') => void;
  setTimeframe: (timeframe: 'daily' | 'weekly' | 'monthly') => void;
  setPeriod: (period: 'daily' | 'weekly' | 'monthly' | 'alltime') => void;
  setStream: (stream: string) => void;
  setSelectedDate: (date: Date) => void;
  navigateDate: (direction: 'prev' | 'next') => void;
  setIsRulesModalOpen: (isOpen: boolean) => void;
  fetchLeaderboard: () => Promise<void>;
  sendGift: (targetUserId: string, targetUserName: string, giftPayload?: { giftId: string; giftName: string; emoji: string; cost: number }) => Promise<void>;
}

export const useLeaderboardStore = create<LeaderboardState>((set, get) => ({
  scope: 'global',
  timeframe: 'daily',
  period: 'weekly',
  stream: 'global',
  totalParticipants: DEFAULT_TEST_USERS.length,
  selectedDate: new Date(),
  isRulesModalOpen: false,
  rankings: DEFAULT_TEST_USERS,
  userRank: {
    rank: 8,
    userId: 'current_user',
    name: 'Md Mozammil Ali',
    avatar: 'https://github.com/shadcn.png',
    focusedTime: '3h 15m',
    gifts: 0,
    trend: 'neutral',
  },
  isLoading: false,
  error: null,

  setScope: (scope) => {
    set({ scope });
    get().fetchLeaderboard();
  },

  setTimeframe: (timeframe) => {
    set({ timeframe, period: timeframe });
    get().fetchLeaderboard();
  },

  setPeriod: (period) => {
    const tf = period === 'alltime' ? 'monthly' : period;
    set({ period, timeframe: tf });
    get().fetchLeaderboard();
  },

  setStream: (stream) => {
    set({ stream });
    get().fetchLeaderboard();
  },

  setSelectedDate: (selectedDate) => {
    set({ selectedDate });
    get().fetchLeaderboard();
  },

  navigateDate: (direction) => {
    const { selectedDate, timeframe } = get();
    const newDate = new Date(selectedDate);

    if (timeframe === 'daily') {
      newDate.setDate(newDate.getDate() + (direction === 'next' ? 1 : -1));
    } else if (timeframe === 'weekly') {
      newDate.setDate(newDate.getDate() + (direction === 'next' ? 7 : -7));
    } else if (timeframe === 'monthly') {
      newDate.setMonth(newDate.getMonth() + (direction === 'next' ? 1 : -1));
    }

    set({ selectedDate: newDate });
    get().fetchLeaderboard();
  },

  setIsRulesModalOpen: (isRulesModalOpen) => set({ isRulesModalOpen }),

  fetchLeaderboard: async () => {
    set({ isLoading: true, error: null });
    try {
      const { scope, timeframe, stream, selectedDate } = get();
      const dateStr = selectedDate.toISOString().split('T')[0];

      const res = await axios.get('/api/leaderboard', {
        params: { scope, period: timeframe, stream, date: dateStr, limit: 50 },
        withCredentials: true,
      });

      if (res.data?.success && Array.isArray(res.data?.data?.rankings) && res.data.data.rankings.length > 0) {
        const rawRankings: LeaderboardUser[] = res.data.data.rankings.map((r: any) => ({
          ...r,
          picture: r.picture || r.avatar,
          xp: r.rawMinutes ? r.rawMinutes * 100 : r.xp || 1000,
        }));

        set({
          rankings: rawRankings,
          userRank: res.data.data.userRank || get().userRank,
          totalParticipants: res.data.data.totalParticipants || rawRankings.length,
          isLoading: false,
        });
      } else {
        set({ isLoading: false });
      }
    } catch (err: any) {
      set({
        isLoading: false,
      });
    }
  },

  sendGift: async (targetUserId, targetUserName, giftPayload) => {
    // Optimistic UI update
    set((state) => ({
      rankings: state.rankings.map((user) =>
        user.userId === targetUserId
          ? { ...user, gifts: (user.gifts || 0) + 1 }
          : user
      ),
      userRank:
        state.userRank?.userId === targetUserId
          ? { ...state.userRank, gifts: (state.userRank.gifts || 0) + 1 }
          : state.userRank,
    }));

    toast.success(`🎁 Sent ${giftPayload?.giftName || 'gift'} to ${targetUserName}!`);

    try {
      await axios.post(
        '/api/leaderboard/gift',
        {
          receiverId: targetUserId,
          giftId: giftPayload?.giftId,
          giftName: giftPayload?.giftName,
          emoji: giftPayload?.emoji,
          cost: giftPayload?.cost ?? 1,
        },
        { withCredentials: true }
      );
    } catch (err: any) {
      // Optimistic update already applied — silently handle failure
      console.error('Gift API error:', err?.response?.data?.message || err.message);
    }
  },
}));
