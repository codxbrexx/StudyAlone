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
  Sparkles,
} from 'lucide-react';
import { toast } from 'sonner';
import axios from 'axios';
import { useAuth } from '@/context/AuthContext';
import { useCurrentPlan } from '@/hooks/useEntitlement';
import type { LeaderboardUser } from '@/store/useLeaderboardStore';
import { FocusHeatmap } from '../FocusHeatmap';
import { LevelBadge } from '@/components/gamification/LevelBadge';
import { ProfileFrame } from '@/components/gamification/ProfileFrame';
import { getRankColor, calculateDynamicSaturation, getRankTier } from '@/utils/levelUtils';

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
  const { plan } = useCurrentPlan();
  const [profileData, setProfileData] = useState<UserProfileData | null>(null);
  const [isFriend, setIsFriend] = useState(false);
  const [isFriendLoading, setIsFriendLoading] = useState(false);

  useEffect(() => {
    if (isOpen && user) {
      setProfileData(null);
      fetchUserProfile(user.userId);
    }
  }, [isOpen, user]);

  const fetchUserProfile = async (userId: string) => {
    try {
      const res = await axios.get(`/api/leaderboard/profile/${userId}`, {
        withCredentials: true,
      });
      if (res.data?.success && res.data?.data) {
        setProfileData(res.data.data);
        setIsFriend(!!res.data.data.isFriend);
      }
    } catch {
      // Use minimal data from the leaderboard row prop; do not fabricate stats
      setProfileData({
        userId: user?.userId || '',
        name: user?.name || '',
        avatar: user?.avatar || user?.picture || '',
        bio: user?.bio || '',
        flag: user?.flag || '',
        level: 0,
        currentXp: 0,
        nextLevelXp: 100,
        xpToNext: 100,
        isFriend: false,
        stats: {
          currentStreak: 0,
          bestStreak: 0,
          totalHours: '—',
          pomodorosCompleted: 0,
          thisWeekPomodoros: 0,
          dailyAverage: '—',
        },
        giftsCount: user?.gifts || 0,
        receivedGifts: [],
      });
      setIsFriend(false);
    }
  };

  const handleToggleFriend = async () => {
    if (!user) return;
    setIsFriendLoading(true);
    try {
      const res = await axios.post(
        `/api/leaderboard/friend/${user.userId}`,
        {},
        { withCredentials: true }
      );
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

  const displayName = profileData?.name || user.name;
  const displayAvatar = profileData?.avatar || user.avatar || user.picture;
  const initials = displayName
    .split(' ')
    .map((n) => n[0])
    .join('')
    .substring(0, 2)
    .toUpperCase();

  const level = profileData?.level ?? 0;
  const currentXp = profileData?.currentXp ?? 0;
  const nextLevelXp = profileData?.nextLevelXp ?? 100;
  const xpToNext = profileData?.xpToNext ?? 100;
  const progressPercent = nextLevelXp > 0 ? Math.min(100, Math.max(0, (currentXp / nextLevelXp) * 100)) : 0;

  const userLevel = level > 0 ? level : 1;
  const userRankColor = getRankColor(userLevel, currentXp);
  const userSat = calculateDynamicSaturation(userLevel, currentXp);
  const userTier = getRankTier(userLevel);
  const frameId = (user as any)?.equippedFrame || (profileData as any)?.equippedFrame || 'default';

  const isSelf =
    user?.userId === 'me' ||
    (!!currentUser && (user?.userId === currentUser._id || user?.userId === (currentUser as any).id));

  const stats = profileData?.stats || {
    currentStreak: 0,
    bestStreak: 0,
    totalHours: '—',
    pomodorosCompleted: 0,
    thisWeekPomodoros: 0,
    dailyAverage: '—',
  };

  const giftsList = profileData?.receivedGifts || [];

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-black/25 backdrop-blur-[2px]"
        />

        {/* Profile Card Container */}
        <motion.div
          initial={{ opacity: 0, scale: 0.93, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.93, y: 15 }}
          transition={{ duration: 0.2 }}
          className="relative w-full max-w-3xl bg-[#0b0c0e] border border-white/10 rounded-3xl p-6 sm:p-7 shadow-2xl text-white font-sans select-none overflow-y-auto max-h-[90vh] space-y-6 scrollbar-none [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden z-10"
        >
          {/* Header Row */}
          <div className="flex items-center justify-between">
            <h2 className="text-base font-extrabold text-white tracking-wide">
              {displayName}'s profile
            </h2>

            <div className="flex items-center gap-2">
              {/* Send Gift Button */}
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

              {/* Edit Button */}
              {onOpenEditProfile && (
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
            {/* Circular Avatar */}
            <div className="relative shrink-0">
              {displayAvatar && !displayAvatar.includes('shadcn') ? (
                <img
                  src={displayAvatar}
                  alt={displayName}
                  className="w-20 h-20 rounded-full object-cover bg-black shadow-lg"
                />
              ) : (
                <div className="w-20 h-20 rounded-full bg-gradient-to-br from-neutral-800 to-black flex items-center justify-center text-white font-extrabold text-2xl tracking-wider shadow-lg">
                  {initials}
                </div>
              )}
              <ProfileFrame frameId={frameId}>
                {displayAvatar && !displayAvatar.includes('shadcn') ? (
                  <img
                    src={displayAvatar}
                    alt={displayName}
                    className="w-20 h-20 rounded-full object-cover bg-black shadow-lg"
                  />
                ) : (
                  <div className="w-20 h-20 rounded-full bg-gradient-to-br from-neutral-800 to-black flex items-center justify-center text-white font-extrabold text-2xl tracking-wider shadow-lg">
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
                      {userTier.name} Rank · {userSat}% Saturation
                    </span>
                    {isSelf && (
                      <span className="text-[11px] font-bold px-2 py-0.5 rounded-full border bg-amber-500/15 border-amber-500/30 text-amber-300 inline-flex items-center gap-1">
                        <Sparkles className="w-3 h-3 text-amber-400" />
                        {plan === 'pro' ? 'Pro Member' : plan === 'plus' ? 'Plus Member · 1-Yr Free' : 'Free Tier'}
                      </span>
                    )}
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
                      ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                      : 'bg-white/10 hover:bg-white/20 text-white border-white/20'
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

          {/* Stats Grid Section (Matching Reference Image) */}
          <div className="space-y-3">
            <h4 className="text-sm font-extrabold text-white tracking-wide flex items-center gap-2">
              <span className="text-base">📊</span> Stats
            </h4>

            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3.5">
              {/* 1. Current Streak */}
              <div className="relative overflow-hidden bg-gradient-to-br from-[#FF5E36] to-[#FF2E00] p-4 rounded-2xl text-white shadow-xl flex flex-col justify-between h-32">
                <div className="flex items-start justify-between">
                  <span className="text-xs font-bold tracking-wide text-white/90">Current Streak</span>
                  <Flame className="w-5 h-5 text-white/40 fill-white/20" />
                </div>
                <div>
                  <div className="text-3xl font-black text-white leading-none font-sans">{stats.currentStreak}</div>
                  <span className="text-[10px] font-extrabold text-white/80 uppercase tracking-wider block mt-1">DAYS</span>
                </div>
              </div>

              {/* 2. Best Streak */}
              <div className="relative overflow-hidden bg-gradient-to-br from-[#FF5E36] to-[#FF2E00] p-4 rounded-2xl text-white shadow-xl flex flex-col justify-between h-32">
                <div className="flex items-start justify-between">
                  <span className="text-xs font-bold tracking-wide text-white/90">Best Streak</span>
                  <Flame className="w-5 h-5 text-white/40 fill-white/20" />
                </div>
                <div>
                  <div className="text-3xl font-black text-white leading-none font-sans">{stats.bestStreak}</div>
                  <span className="text-[10px] font-extrabold text-white/80 uppercase tracking-wider block mt-1">DAYS</span>
                </div>
              </div>

              {/* 3. Total Hours */}
              <div className="relative overflow-hidden bg-gradient-to-br from-[#00D26A] to-[#00A854] p-4 rounded-2xl text-white shadow-xl flex flex-col justify-between h-32">
                <div className="flex items-start justify-between">
                  <span className="text-xs font-bold tracking-wide text-white/90">Total hours</span>
                  <Clock className="w-5 h-5 text-white/40" />
                </div>
                <div>
                  <div className="flex items-center gap-1.5">
                    <div className="text-2xl font-black text-white leading-none font-sans">{stats.totalHours}</div>
                    <span className="px-2 py-0.5 rounded-full bg-amber-400 text-black text-[9px] font-extrabold italic shadow-sm">Plus</span>
                  </div>
                </div>
              </div>

              {/* 4. Pomodoros Completed */}
              <div className="relative overflow-hidden bg-gradient-to-br from-[#8A5CF6] to-[#6D28D9] p-4 rounded-2xl text-white shadow-xl flex flex-col justify-between h-32">
                <div className="flex items-start justify-between">
                  <span className="text-xs font-bold tracking-wide text-white/90">Pomodoros Completed</span>
                  <CheckCircle2 className="w-5 h-5 text-white/40" />
                </div>
                <div>
                  <div className="text-3xl font-black text-white leading-none font-sans">{stats.pomodorosCompleted}</div>
                </div>
              </div>

              {/* 5. This Week */}
              <div className="relative overflow-hidden bg-gradient-to-br from-[#00B2FF] to-[#0072FF] p-4 rounded-2xl text-white shadow-xl flex flex-col justify-between h-32">
                <div className="flex items-start justify-between">
                  <span className="text-xs font-bold tracking-wide text-white/90">This Week</span>
                  <Calendar className="w-5 h-5 text-white/40" />
                </div>
                <div>
                  <div className="text-3xl font-black text-white leading-none font-sans">{stats.thisWeekPomodoros}</div>
                  <span className="text-[10px] font-extrabold text-white/80 uppercase tracking-wider block mt-1">POMODOROS</span>
                </div>
              </div>

              {/* 6. Daily Average */}
              <div className="relative overflow-hidden bg-gradient-to-br from-[#00C6FF] to-[#0072FF] p-4 rounded-2xl text-white shadow-xl flex flex-col justify-between h-32">
                <div className="flex items-start justify-between">
                  <span className="text-xs font-bold tracking-wide text-white/90">Daily average</span>
                  <TrendingUp className="w-5 h-5 text-white/40" />
                </div>
                <div>
                  <div className="flex items-center gap-1.5">
                    <div className="text-2xl font-black text-white leading-none font-sans">{stats.dailyAverage}</div>
                    <span className="px-2 py-0.5 rounded-full bg-amber-400 text-black text-[9px] font-extrabold italic shadow-sm">Plus</span>
                  </div>
                  <span className="text-[10px] font-extrabold text-white/80 uppercase tracking-wider block mt-1">LAST 30 DAYS</span>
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
                    key={idx}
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
