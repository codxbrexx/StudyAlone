import React from 'react';
import { X, Flame, Shield, Award, UserPlus, Copy, Check, CheckSquare } from 'lucide-react';
import type { Participant } from '@/store/useRoomStore';
import { useHistoryStore } from '@/store/useHistoryStore';
import { useBadgeStore } from '@/store/useBadgeStore';
import { computeStreak } from '@/utils/streakUtils';
import { LevelBadge } from '@/components/gamification/LevelBadge';
import { ProfileFrame } from '@/components/gamification/ProfileFrame';
import { getLevelDef, getRankColor, calculateDynamicSaturation, getRankTier } from '@/utils/levelUtils';
import { toast } from 'sonner';

interface ParticipantProfileModalProps {
  participant: Participant | null;
  isOpen: boolean;
  onClose: () => void;
  isMe: boolean;
}

export const ParticipantProfileModal: React.FC<ParticipantProfileModalProps> = ({
  participant,
  isOpen,
  onClose,
  isMe,
}) => {
  const [copied, setCopied] = React.useState(false);
  const { sessions } = useHistoryStore();
  const { xpSummary } = useBadgeStore();

  const myStreak = computeStreak(
    sessions,
    xpSummary?.currentStreak || 0,
    xpSummary?.longestStreak || 0
  ).current;

  if (!isOpen || !participant) return null;

  const user = participant.user;
  const name = user?.name || 'Scholar';
  const status = participant.status || 'focusing';
  const displayStreak = isMe ? myStreak : (participant.streak ?? 1);

  const pLevel = isMe ? (xpSummary?.level || 1) : ((user as any)?.xp?.level || participant.level || 1);
  const pXP = isMe ? (xpSummary?.totalXP || 0) : ((user as any)?.xp?.total || participant.xp || 0);
  const levelDef = getLevelDef(pLevel);
  const rankColor = getRankColor(pLevel, pXP);
  const saturation = calculateDynamicSaturation(pLevel, pXP);
  const tierInfo = getRankTier(pLevel);
  const frameId = isMe ? (xpSummary?.equippedFrame || 'default') : ((user as any)?.equippedFrame || 'default');

  const handleCopyLink = () => {
    navigator.clipboard.writeText(window.location.origin + `/profile/${user._id}`);
    setCopied(true);
    toast.success('Profile link copied!');
    setTimeout(() => setCopied(false), 2000);
  };

  const handleAddFriend = () => {
    toast.success(`Friend request sent to ${name}!`);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-transparent animate-fade-in">
      <div className="w-full max-w-sm rounded-2xl overflow-hidden shadow-2xl border border-white/20 bg-[#0c0e14]/35 backdrop-blur-2xl text-white p-5 space-y-4 relative">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 rounded-full bg-white/5 hover:bg-white/15 text-white/70 hover:text-white transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Profile Header */}
        <div className="flex flex-col items-center text-center pt-2 space-y-2">
          <div className="relative">
            <img
              src={user?.picture || 'https://github.com/shadcn.png'}
              alt={name}
              className="w-20 h-20 rounded-full object-cover border-2 border-white/20 shadow-lg"
            />
            <ProfileFrame frameId={frameId} className="w-20 h-20 shrink-0">
              <img
                src={user?.picture || 'https://github.com/shadcn.png'}
                alt={name}
                className="w-full h-full rounded-full object-cover"
              />
            </ProfileFrame>
            <span
              className={`absolute bottom-0 right-0 w-4 h-4 rounded-full ring-2 ring-[#07090c] ${
                status === 'focusing'
                  ? 'bg-emerald-500'
                  : status === 'break'
                  ? 'bg-amber-400'
                  : 'bg-white/40'
              }`}
            />
          </div>

          <div>
            <h3 className="text-base font-bold tracking-tight text-white">{name}</h3>
            <p className="text-xs text-white/60 capitalize font-medium">
              ● {status === 'focusing' ? 'Focusing now' : status}
            </p>
            <div className="flex items-center justify-center gap-1.5 flex-wrap">
              <h3 className="text-base font-bold tracking-tight" style={{ color: rankColor }}>
                {name}
              </h3>
              <LevelBadge level={pLevel} size="xs" />
            </div>
            <div className="flex items-center justify-center gap-2 mt-1">
              <span
                className="text-[10px] font-semibold px-2 py-0.5 rounded-full border"
                style={{
                  backgroundColor: `${tierInfo.color}15`,
                  borderColor: `${tierInfo.color}35`,
                  color: tierInfo.color,
                }}
              >
                {tierInfo.name} · {saturation}% Sat
              </span>
              <p className="text-xs text-white/60 capitalize font-medium">
                ● {status === 'focusing' ? 'Focusing now' : status}
              </p>
            </div>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-3 gap-2 py-2">
          <div className="bg-white/5 p-2.5 rounded-xl text-center border border-white/5">
            <div className="flex items-center justify-center gap-1 text-amber-400 text-xs font-bold">
              <Flame className="w-3.5 h-3.5 fill-amber-400" />
              <span>{displayStreak}</span>
            </div>
            <span className="text-[10px] text-white/50 block mt-0.5">Day Streak</span>
          </div>

          <div className="bg-white/5 p-2.5 rounded-xl text-center border border-white/5">
            <div className="flex items-center justify-center gap-1 text-emerald-400 text-xs font-bold">
              <Shield className="w-3.5 h-3.5" />
              <span>Lvl {participant.level || 12}</span>
              <span>Lvl {pLevel}</span>
            </div>
            <span className="text-[10px] text-white/50 block mt-0.5">Focus Level</span>
            <span className="text-[10px] text-white/50 block mt-0.5">{levelDef.title}</span>
          </div>

          <div className="bg-white/5 p-2.5 rounded-xl text-center border border-white/5">
            <div className="flex items-center justify-center gap-1 text-blue-400 text-xs font-bold">
              <Award className="w-3.5 h-3.5" />
              <span>{participant.xp || 1450}</span>
              <span>{pXP.toLocaleString()}</span>
            </div>
            <span className="text-[10px] text-white/50 block mt-0.5">Total XP</span>
          </div>
        </div>

        {/* Shared Task details */}
        {participant.sharedTask && (
          <div className="bg-emerald-500/10 border border-emerald-500/20 p-3 rounded-xl flex items-start gap-2.5 text-xs text-emerald-300">
            <CheckSquare className="w-4 h-4 shrink-0 mt-0.5 text-emerald-400" />
            <div>
              <span className="font-semibold block text-[11px] text-emerald-400">Current Shared Task</span>
              <p className="text-white/90">{participant.sharedTask}</p>
            </div>
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex items-center gap-2 pt-1">
          {!isMe && (
            <button
              onClick={handleAddFriend}
              className="flex-1 h-9 bg-emerald-500 hover:bg-emerald-400 text-black font-semibold text-xs rounded-xl flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
            >
              <UserPlus className="w-3.5 h-3.5" />
              <span>Add Friend</span>
            </button>
          )}

          <button
            onClick={handleCopyLink}
            className="flex-1 h-9 bg-white/10 hover:bg-white/20 text-white font-semibold text-xs rounded-xl flex items-center justify-center gap-1.5 transition-colors cursor-pointer border border-white/10"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? 'Copied' : 'Share Profile'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
