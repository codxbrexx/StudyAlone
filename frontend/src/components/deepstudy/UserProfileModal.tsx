import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  Gift,
  Plus,
  Check,
  Flame,
  Clock,
  CheckCircle2,
  Calendar,
  TrendingUp,
  Star,
  Loader2,
  Share2,
  Pencil,
} from 'lucide-react';
import { toast } from 'sonner';
import api from '@/services/api';
import { useAuth } from '@/context/AuthContext';
import { useBadgeStore } from '@/store/useBadgeStore';
import { useHistoryStore } from '@/store/useHistoryStore';
import type { LeaderboardUser } from '@/store/useLeaderboardStore';
import { FocusHeatmap } from '../FocusHeatmap';
import { LevelBadge } from '@/components/gamification/LevelBadge';
import { ProfileFrame } from '@/components/gamification/ProfileFrame';
import { getRankColor, calculateDynamicSaturation, getRankTier, getLevelInfo } from '@/utils/levelUtils';

interface GiftReceivedItem {
  giftId?: string;
  giftName?: string;
  emoji?: string;
  cost?: number;
  senderName?: string;
  bgColor?: string;
  createdAt?: string;
}

interface UserProfileData {
  userId: string;
  name: string;
  avatar: string;
  bio?: string;
  flag?: string;
  level: number;
  currentXp: number;
  totalXP?: number;
  xp?: { total: number; level: number };
  nextLevelXp: number;
  xpToNext: number;
  isFriend: boolean;
  stats: {
    currentStreak: number;
    bestStreak: number;
    totalHours: string;
    pomodorosCompleted: number;
    thisWeekPomodoros: number;
    dailyAverage: string;
  };
  giftsCount: number;
  receivedGifts: GiftReceivedItem[];
}

interface UserProfileModalProps {
  isOpen: boolean;
  user: (Partial<LeaderboardUser> & { userId: string; name: string; avatar?: string; picture?: string; points?: number; gifts?: number }) | null;
  onClose: () => void;
  onOpenSendGift?: (user: LeaderboardUser) => void;
  onOpenEditProfile?: () => void;
}

export const UserProfileModal: React.FC<UserProfileModalProps> = ({
  isOpen,
  user,
  onClose,
  onOpenSendGift,
  onOpenEditProfile,
}) => {
  const { user: currentUser } = useAuth();
  const { xpSummary } = useBadgeStore();
  const { sessions } = useHistoryStore();
  const [profileData, setProfileData] = useState<UserProfileData | null>(null);
  const [isFriend, setIsFriend] = useState(false);
  const [isFriendLoading, setIsFriendLoading] = useState(false);

  useEffect(() => {
    if (isOpen && user?.userId) {
      const isTargetSelf =
        user.userId === 'me' ||
        (!!currentUser && (user.userId === currentUser._id || user.userId === (currentUser as any).id));
      if (isTargetSelf) {
        useBadgeStore.getState().fetchXpSummary({ force: true });
      }
      fetchUserProfile(user.userId);
    }
  }, [isOpen, user?.userId, currentUser]);

  const fetchUserProfile = async (userId: string) => {
    const isTargetSelf =
      userId === 'me' ||
      (!!currentUser && (userId === currentUser._id || userId === (currentUser as any).id));
    const resolvedId = isTargetSelf ? (currentUser?._id || 'me') : userId;

    try {
      const res = await api.get(`/leaderboard/profile/${resolvedId}`);
      if (res.data?.success && res.data?.data) {
        setProfileData(res.data.data);
        setIsFriend(!!res.data.data.isFriend);
        return;
      }
    } catch (err) {
      console.warn('Failed to fetch user profile from API, falling back to local state:', err);
    }

    // Compute store-backed fallback stats
    const currentXpSummary = useBadgeStore.getState().xpSummary;
    const historySessions = useHistoryStore.getState().sessions;
    const pomodoroSessions = historySessions.filter(
      (s) => s.type === 'pomodoro' || (s as any).type === 'focus'
    );
    const totalMinutes = Math.floor(
      pomodoroSessions.reduce(
        (acc, s) => acc + (s.duration || 0) * ((s.duration || 0) < 1000 ? 60 : 1),
        0
      ) / 60
    );
    const formatHoursOrMinutes = (mins: number) => {
      if (mins < 60) return `${mins}m`;
      const h = Math.floor(mins / 60);
      const m = mins % 60;
      return m > 0 ? `${h}h ${m}m` : `${h}h`;
    };

    const oneWeekAgo = new Date();
    oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);
    const thisWeekPomodoros = pomodoroSessions.filter(
      (s) => s.startTime && new Date(s.startTime) >= oneWeekAgo
    ).length;

    const uniqueDays = new Set(
      pomodoroSessions.map((s) => new Date(s.startTime).toLocaleDateString('en-CA'))
    );
    const activeDaysCount = Math.max(1, uniqueDays.size);
    const dailyAverage = formatHoursOrMinutes(Math.round(totalMinutes / activeDaysCount));

    const currentStreak =
      currentXpSummary?.currentStreak ?? currentUser?.currentStreak ?? (currentUser as any)?.streak ?? 1;
    const longestStreak =
      currentXpSummary?.longestStreak ?? currentUser?.longestStreak ?? Math.max(1, currentStreak);

    setProfileData({
      userId: user?.userId || (currentUser?._id ?? 'me'),
      name: user?.name || currentUser?.name || 'Focus Learner',
      avatar: user?.avatar || user?.picture || currentUser?.picture || '',
      bio: user?.bio || currentUser?.bio || 'Focusing on deep work & growth',
      flag: user?.flag || (currentUser as any)?.countryFlag || '🇮🇳',
      level: currentXpSummary?.level || currentUser?.xp?.level || 1,
      currentXp: currentXpSummary?.totalXP || currentUser?.xp?.total || currentUser?.points || 10,
      nextLevelXp: currentXpSummary?.nextLevelXPThreshold || 100,
      xpToNext: Math.max(0, (currentXpSummary?.nextLevelXPThreshold || 100) - (currentXpSummary?.totalXP || 0)),
      isFriend: false,
      stats: {
        currentStreak: isTargetSelf ? currentStreak : ((user as any)?.rawMinutes ? Math.max(1, Math.floor((user as any).rawMinutes / 60)) : 1),
        bestStreak: isTargetSelf ? longestStreak : Math.max(1, currentStreak),
        totalHours: isTargetSelf ? (totalMinutes > 0 ? formatHoursOrMinutes(totalMinutes) : '0m') : (user?.focusedTime || '0m'),
        pomodorosCompleted: isTargetSelf ? pomodoroSessions.length : ((user as any)?.rawMinutes ? Math.max(1, Math.round((user as any).rawMinutes / 25)) : 0),
        thisWeekPomodoros: isTargetSelf ? thisWeekPomodoros : 0,
        dailyAverage: isTargetSelf ? dailyAverage : '0m',
      },
      giftsCount: user?.gifts || 0,
      receivedGifts: [],
    });
    setIsFriend(false);
  };

  const handleToggleFriend = async () => {
    if (!user) return;
    setIsFriendLoading(true);
    try {
      const res = await api.post(`/leaderboard/friend/${user.userId}`);
      if (res.data?.success) {
        const nextState = !!res.data.data?.isFriend;
        setIsFriend(nextState);
        toast.success(nextState ? `Added ${user.name} to friends!` : `Removed ${user.name} from friends`);
      }
    } catch (err) {
      // Toggle client-side for smooth UX
      setIsFriend((prev) => !prev);
      toast.success(!isFriend ? `Added ${user.name} to friends!` : `Removed ${user.name} from friends`);
    } finally {
      setIsFriendLoading(false);
    }
  };

  const handleCopyLink = () => {
    if (!user) return;
    const url = `${window.location.origin}/profile/${user.userId}`;
    navigator.clipboard.writeText(url);
    toast.success('Copied link to clipboard!');
  };

  if (!isOpen || !user) return null;

  const isSelf =
    user?.userId === 'me' ||
    (!!currentUser && (user?.userId === currentUser._id || user?.userId === (currentUser as any).id));

  const displayName = profileData?.name || user.name;
  const displayAvatar = profileData?.avatar || user.avatar || user.picture;
  const initials = displayName
    .split(' ')
    .map((n) => n[0])
    .join('')
    .substring(0, 2)
    .toUpperCase();

  const currentXp = profileData?.totalXP ?? profileData?.currentXp ?? (isSelf ? (xpSummary?.totalXP ?? currentUser?.xp?.total ?? 0) : 0);
  const calculatedLevel = getLevelInfo(currentXp).level;
  const level = profileData?.level ?? (isSelf ? (xpSummary?.level ?? currentUser?.xp?.level ?? calculatedLevel) : (calculatedLevel || 1));
  const nextLevelXp = profileData?.nextLevelXp ?? (isSelf ? (xpSummary?.nextLevelXPThreshold ?? (level * 100)) : (level * 100));
  const xpToNext = profileData?.xpToNext ?? Math.max(0, nextLevelXp - currentXp);
  const progressPercent = nextLevelXp > 0 ? Math.min(100, Math.max(0, (currentXp / nextLevelXp) * 100)) : 0;

  const userLevel = level > 0 ? level : 1;
  const userRankColor = getRankColor(userLevel, currentXp);
  const userSat = calculateDynamicSaturation(userLevel, currentXp);
  const userTier = getRankTier(userLevel);
  const frameId = (user as any)?.equippedFrame || (profileData as any)?.equippedFrame || (isSelf ? (xpSummary?.equippedFrame || currentUser?.equippedFrame || 'default') : 'default');

  // Resolve stats with store fallback for self profile
  const resolvedCurrentStreak = isSelf
    ? Math.max(1, profileData?.stats?.currentStreak || 0, xpSummary?.currentStreak ?? currentUser?.currentStreak ?? (currentUser as any)?.streak ?? 1)
    : (profileData?.stats?.currentStreak ?? 1);

  const resolvedBestStreak = isSelf
    ? Math.max(resolvedCurrentStreak, profileData?.stats?.bestStreak || 0, xpSummary?.longestStreak ?? currentUser?.longestStreak ?? 1)
    : Math.max(resolvedCurrentStreak, profileData?.stats?.bestStreak ?? resolvedCurrentStreak);

  const stats = {
    currentStreak: resolvedCurrentStreak,
    bestStreak: resolvedBestStreak,
    totalHours: profileData?.stats?.totalHours && profileData.stats.totalHours !== '—'
      ? profileData.stats.totalHours
      : (isSelf ? '0m' : (user?.focusedTime || '0m')),
    pomodorosCompleted: profileData?.stats?.pomodorosCompleted ?? (isSelf ? sessions.filter(s => s.type === 'pomodoro' || (s as any).type === 'focus').length : 0),
    thisWeekPomodoros: profileData?.stats?.thisWeekPomodoros ?? 0,
    dailyAverage: profileData?.stats?.dailyAverage && profileData.stats.dailyAverage !== '—'
      ? profileData.stats.dailyAverage
      : '0m',
  };

  const giftsList = profileData?.receivedGifts || [];

  return (
    <AnimatePresence>
      <div onClick={onClose} className="fixed inset-0 z-50 flex items-center justify-center p-4">
        {/* Backdrop (transparent, keeping dashboard background pristine) */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-transparent"
        />

        {/* Profile Card Container */}
        <motion.div
          onClick={(e) => e.stopPropagation()}
          initial={{ opacity: 0, scale: 0.93, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.93, y: 15 }}
          transition={{ duration: 0.2 }}
          className="relative w-full max-w-3xl bg-[#1e1e1f] border border-[#343435] rounded-3xl p-6 sm:p-7 shadow-2xl text-white font-sans select-none overflow-y-auto max-h-[90vh] space-y-6 scrollbar-none [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden z-10"
        >
          {/* Header Row */}
          <div className="flex items-center justify-between">
            <h2 className="text-base font-extrabold text-white tracking-wide">
              {displayName}'s profile
            </h2>

            <div className="flex items-center gap-2">
              {/* Send Gift Button - only for other users */}
              {!isSelf && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    if (onOpenSendGift) onOpenSendGift(user as LeaderboardUser);
                  }}
                  className="bg-white/10 hover:bg-white/20 text-white text-xs font-semibold px-3 py-1.5 rounded-full border border-white/15 flex items-center gap-1.5 cursor-pointer transition-all shadow-sm"
                >
                  <Gift className="w-3.5 h-3.5 text-amber-400" />
                  <span>Send Gift</span>
                </button>
              )}

              {/* Edit Button */}
              {isSelf && onOpenEditProfile && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenEditProfile();
                  }}
                  className="bg-white/10 hover:bg-white/20 text-white text-xs font-semibold px-3 py-1.5 rounded-full border border-white/15 flex items-center gap-1.5 cursor-pointer transition-all shadow-sm"
                >
                  <Pencil className="w-3.5 h-3.5 text-white/80" />
                  <span>Edit</span>
                </button>
              )}

              {/* Copy Link Button */}
              <button
                type="button"
                onClick={handleCopyLink}
                className="bg-white/10 hover:bg-white/20 text-white text-xs font-semibold px-3 py-1.5 rounded-full border border-white/15 flex items-center gap-1.5 cursor-pointer transition-all shadow-sm"
              >
                <Share2 className="w-3.5 h-3.5 text-white/70" />
                <span>Copy link</span>
              </button>

              {/* Close Button */}
              <button
                type="button"
                onClick={onClose}
                className="text-white/40 hover:text-white p-1 rounded-lg transition-colors cursor-pointer ml-1"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Profile Overview Card */}
          <div className="flex items-start gap-4 pt-1">
            {/* Circular Avatar wrapped in ProfileFrame */}
            <div className="relative shrink-0">
              <ProfileFrame frameId={frameId} className="w-20 h-20 shrink-0">
                {displayAvatar && !displayAvatar.includes('shadcn') ? (
                  <img
                    src={displayAvatar}
                    alt={displayName}
                    className="w-full h-full rounded-full object-cover bg-black shadow-lg"
                  />
                ) : (
                  <div className="w-full h-full rounded-full bg-[#282829] border border-[#343435] flex items-center justify-center text-white font-extrabold text-2xl tracking-wider shadow-lg">
                    {initials}
                  </div>
                )}
              </ProfileFrame>
            </div>

            {/* User Details & XP Bar */}
            <div className="flex-1 space-y-2">
              <div className="flex items-center justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <h3
                      className="text-xl font-black tracking-tight drop-shadow-sm transition-colors duration-300"
                      style={{ color: userRankColor }}
                    >
                      {displayName}
                    </h3>
                    <LevelBadge level={userLevel} size="sm" showTitle />
                  </div>
                  <div className="flex items-center flex-wrap gap-2 mt-1">
                    <span
                      className="text-[11px] font-bold px-2 py-0.5 rounded-full border"
                      style={{
                        backgroundColor: `${userRankColor}15`,
                        borderColor: `${userRankColor}40`,
                        color: userRankColor,
                      }}
                    >
                      {userTier.name.replace(/\s*Rank$/i, '')} Rank · {userSat}% Saturation
                    </span>
                  </div>
                </div>
                <span className="text-[11px] font-semibold text-white/50">
                  {xpToNext} XP to next
                </span>
              </div>

              {/* Green XP Progress Line */}
              <div className="space-y-1">
                <div className="w-full bg-white/10 h-2 rounded-full overflow-hidden">
                  <div
                    className="bg-emerald-400 h-full rounded-full transition-all duration-500 shadow-[0_0_10px_#10b981]"
                    style={{ width: `${progressPercent}%` }}
                  />
                </div>
                <div className="text-right text-[10px] font-bold text-white/40">
                  {currentXp} / {nextLevelXp} XP
                </div>
              </div>

              {/* Add Friend Button */}
              <div className="pt-1">
                <button
                  type="button"
                  onClick={handleToggleFriend}
                  disabled={isFriendLoading}
                  className={`text-xs font-extrabold px-3 py-1 rounded-full border transition-all cursor-pointer flex items-center gap-1.5 shadow-sm ${
                    isFriend
                      ? 'bg-emerald-950/80 text-emerald-300 border-emerald-500/40'
                      : 'bg-[#282829] hover:bg-[#343435] text-white border-[#343435]'
                  }`}
                >
                  {isFriendLoading ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : isFriend ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-400" />
                      <span>Friend</span>
                    </>
                  ) : (
                    <>
                      <Plus className="w-3.5 h-3.5" />
                      <span>Add friend</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>

          {/* Stats Grid Section */}
          <div className="space-y-3">
            <h4 className="text-sm font-extrabold text-white tracking-wide flex items-center gap-2">
              <span className="text-base">📊</span> Stats
            </h4>

            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3.5">
              {/* 1. Current Streak */}
              <div className="relative overflow-hidden bg-[#282829] border border-[#343435] hover:border-neutral-700 p-4 rounded-2xl text-white shadow-md flex flex-col justify-between h-32 transition-all">
                <div className="flex items-start justify-between">
                  <span className="text-xs font-bold tracking-wide text-neutral-300">Current Streak</span>
                  <Flame className="w-5 h-5 text-amber-400" />
                </div>
                <div>
                  <div className="text-3xl font-black text-white leading-none font-sans">{stats.currentStreak}</div>
                  <span className="text-[10px] font-extrabold text-neutral-400 uppercase tracking-wider block mt-1">DAYS</span>
                </div>
              </div>

              {/* 2. Best Streak */}
              <div className="relative overflow-hidden bg-[#282829] border border-[#343435] hover:border-neutral-700 p-4 rounded-2xl text-white shadow-md flex flex-col justify-between h-32 transition-all">
                <div className="flex items-start justify-between">
                  <span className="text-xs font-bold tracking-wide text-neutral-300">Best Streak</span>
                  <Flame className="w-5 h-5 text-orange-400" />
                </div>
                <div>
                  <div className="text-3xl font-black text-white leading-none font-sans">{stats.bestStreak}</div>
                  <span className="text-[10px] font-extrabold text-neutral-400 uppercase tracking-wider block mt-1">DAYS</span>
                </div>
              </div>

              {/* 3. Total Hours */}
              <div className="relative overflow-hidden bg-[#282829] border border-[#343435] hover:border-neutral-700 p-4 rounded-2xl text-white shadow-md flex flex-col justify-between h-32 transition-all">
                <div className="flex items-start justify-between">
                  <span className="text-xs font-bold tracking-wide text-neutral-300">Total hours</span>
                  <Clock className="w-5 h-5 text-emerald-400" />
                </div>
                <div>
                  <div className="flex items-center gap-1.5">
                    <div className="text-2xl font-black text-white leading-none font-sans">{stats.totalHours}</div>
                    <span className="px-2 py-0.5 rounded-full bg-amber-400/20 text-amber-300 border border-amber-400/40 text-[9px] font-extrabold shadow-sm">Plus</span>
                  </div>
                </div>
              </div>

              {/* 4. Pomodoros Completed */}
              <div className="relative overflow-hidden bg-[#282829] border border-[#343435] hover:border-neutral-700 p-4 rounded-2xl text-white shadow-md flex flex-col justify-between h-32 transition-all">
                <div className="flex items-start justify-between">
                  <span className="text-xs font-bold tracking-wide text-neutral-300">Pomodoros Completed</span>
                  <CheckCircle2 className="w-5 h-5 text-purple-400" />
                </div>
                <div>
                  <div className="text-3xl font-black text-white leading-none font-sans">{stats.pomodorosCompleted}</div>
                </div>
              </div>

              {/* 5. This Week */}
              <div className="relative overflow-hidden bg-[#282829] border border-[#343435] hover:border-neutral-700 p-4 rounded-2xl text-white shadow-md flex flex-col justify-between h-32 transition-all">
                <div className="flex items-start justify-between">
                  <span className="text-xs font-bold tracking-wide text-neutral-300">This Week</span>
                  <Calendar className="w-5 h-5 text-blue-400" />
                </div>
                <div>
                  <div className="text-3xl font-black text-white leading-none font-sans">{stats.thisWeekPomodoros}</div>
                  <span className="text-[10px] font-extrabold text-neutral-400 uppercase tracking-wider block mt-1">POMODOROS</span>
                </div>
              </div>

              {/* 6. Daily Average */}
              <div className="relative overflow-hidden bg-[#282829] border border-[#343435] hover:border-neutral-700 p-4 rounded-2xl text-white shadow-md flex flex-col justify-between h-32 transition-all">
                <div className="flex items-start justify-between">
                  <span className="text-xs font-bold tracking-wide text-neutral-300">Daily average</span>
                  <TrendingUp className="w-5 h-5 text-cyan-400" />
                </div>
                <div>
                  <div className="flex items-center gap-1.5">
                    <div className="text-2xl font-black text-white leading-none font-sans">{stats.dailyAverage}</div>
                    <span className="px-2 py-0.5 rounded-full bg-amber-400/20 text-amber-300 border border-amber-400/40 text-[9px] font-extrabold shadow-sm">Plus</span>
                  </div>
                  <span className="text-[10px] font-extrabold text-neutral-400 uppercase tracking-wider block mt-1">LAST 30 DAYS</span>
                </div>
              </div>
            </div>
          </div>

          {/* Heatmap Section */}
          <div className="space-y-3 pt-2">
            <h4 className="text-sm font-extrabold text-white tracking-wide flex items-center gap-2">
              <span className="text-base">🗺️</span> Heatmap
            </h4>

            <FocusHeatmap userId={profileData?.userId || user.userId} className="order-none" />
          </div>

          {/* Gifts Received Section (Matching Reference Image 2) */}
          <div className="space-y-3 pt-2">
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-bold text-white tracking-wide flex items-center gap-2">
                <span className="text-base">🎁</span> Gifts Received
              </h4>
              <span className="bg-white/10 border border-white/15 px-2.5 py-0.5 rounded-full text-[11px] font-extrabold text-white/80">
                Total: {profileData?.giftsCount || giftsList.length}
              </span>
            </div>

            {/* List of Received Gift Cards */}
            {giftsList.length > 0 ? (
              <div className="flex items-center gap-3 overflow-x-auto pb-2 scrollbar-none [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
                {giftsList.map((gift, idx) => (
                  <div
                    key={(gift as any)._id || `${gift.giftId || 'gift'}-${idx}`}
                    className="w-36 h-36 shrink-0 bg-[#ffd166] rounded-2xl p-3 flex flex-col items-center justify-between shadow-lg relative border border-black/10 text-black select-none"
                  >
                    {/* Star Badge */}
                    <div className="bg-black/20 backdrop-blur-sm border border-black/10 px-2 py-0.5 rounded-full flex items-center gap-1">
                      <span className="text-[10px] font-extrabold">{gift.cost || 1}</span>
                      <Star className="w-3 h-3 text-black fill-black" />
                    </div>

                    {/* Center Sticker Emoji */}
                    <div className="text-4xl filter drop-shadow-md">
                      {gift.emoji || '🍕'}
                    </div>

                    {/* Sender Name */}
                    <div className="text-[11px] font-semibold italic text-black/80">
                      from <span className="font-extrabold text-black">{gift.senderName || 'Peer'}</span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-4 rounded-2xl bg-white/5 border border-white/10 text-center text-xs text-white/50">
                No gifts received yet. Be the first to send a gift!
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
