import { create } from 'zustand';
import api from '@/services/api';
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
  rawMinutes?: number;
  xp?: number;
  gifts?: number;
  sessions?: number;
  trend?: Trend;
  stream?: string;
  isHost?: boolean;
}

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
  totalParticipants: 0,
  selectedDate: new Date(),
  isRulesModalOpen: false,
  rankings: [],
  userRank: null,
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

      const res = await api.get('/leaderboard', {
        params: { scope, period: timeframe, stream, date: dateStr, limit: 50 },
      });

      if (res.data?.success && Array.isArray(res.data?.data?.rankings)) {
        const rawRankings: LeaderboardUser[] = res.data.data.rankings.map((r: any) => ({
          rank: r.rank,
          userId: r.userId || r._id,
          name: r.name || 'Anonymous Learner',
          avatar: r.picture || r.avatar || 'https://github.com/shadcn.png',
          picture: r.picture || r.avatar || 'https://github.com/shadcn.png',
          flag: r.flag || '🇮🇳',
          bio: r.bio || '',
          focusedTime: r.focusedTime || '0m',
          rawMinutes: r.rawMinutes ?? 0,
          xp: r.xp ?? 0,
          gifts: r.gifts ?? 0,
          sessions: r.sessions ?? 0,
          stream: r.stream || 'Engineering',
          isHost: Boolean(r.isHost),
          trend: r.trend || 'neutral',
        }));

        set({
          rankings: rawRankings,
          userRank: res.data.data.userRank
            ? {
                ...res.data.data.userRank,
                picture: res.data.data.userRank.picture || res.data.data.userRank.avatar || 'https://github.com/shadcn.png',
                avatar: res.data.data.userRank.picture || res.data.data.userRank.avatar || 'https://github.com/shadcn.png',
                rawMinutes: res.data.data.userRank.rawMinutes ?? 0,
                xp: res.data.data.userRank.xp ?? 0,
                sessions: res.data.data.userRank.sessions ?? 0,
                stream: res.data.data.userRank.stream || 'Engineering',
                isHost: Boolean(res.data.data.userRank.isHost),
              }
            : null,
          totalParticipants: res.data.data.totalParticipants ?? rawRankings.length,
          isLoading: false,
        });
      } else {
        set({
          rankings: [],
          userRank: null,
          totalParticipants: 0,
          isLoading: false,
        });
      }
    } catch (err: any) {
      set({
        isLoading: false,
        error: err?.response?.data?.message || err.message || 'Failed to fetch leaderboard',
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
      await api.post('/leaderboard/gift', {
        receiverId: targetUserId,
        giftId: giftPayload?.giftId,
        giftName: giftPayload?.giftName,
        emoji: giftPayload?.emoji,
        cost: giftPayload?.cost ?? 1,
      });
    } catch (err: any) {
      // Optimistic update already applied — silently handle failure
      console.error('Gift API error:', err?.response?.data?.message || err.message);
    }
  },
}));
