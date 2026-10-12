import React, { useEffect, useRef, useMemo } from 'react';
import {
  X,
  Crown,
  User,
  Settings,
  Users,
  LogOut,
  ChevronRight,
  ListTodo,
  Clock,
  BarChart2,
  Trophy,
  Coins,
  Flame,
  ShieldCheck,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { useTaskStore } from '@/store/useTaskStore';
import { useBadgeStore } from '@/store/useBadgeStore';
import { getLevelInfo, getProgressPercent } from '@/utils/levelUtils';

interface AccountMenuProps {
  isOpen: boolean;
  onClose: () => void;
  userName?: string;
  onOpenProfile?: () => void;
  onOpenTasks?: () => void;
  onOpenActivities?: () => void;
  onOpenLeaderboard?: () => void;
  onOpenFriends?: () => void;
  onOpenPlans?: () => void;
  onOpenSettings?: () => void;
  onOpenCalendar?: () => void;
  onOpenFocusRooms?: () => void;
  onOpenClock?: () => void;
  onToggleClockIn?: () => void;
  isClockedIn?: boolean;
  onLogout?: () => void;
}

export const AccountMenu: React.FC<AccountMenuProps> = ({
  isOpen,
  onClose,
  userName = 'Deep Learner',
  onOpenProfile,
  onOpenTasks,
  onOpenActivities,
  onOpenLeaderboard,
  onOpenFriends,
  onOpenPlans,
  onOpenSettings,
  onOpenFocusRooms,
  onOpenClock,
  onToggleClockIn,
  isClockedIn,
  onLogout,
}) => {
  const menuRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();
  const { user } = useAuth();
  const { tasks } = useTaskStore();
  const { xpSummary, fetchXpSummary } = useBadgeStore();

  useEffect(() => {
    if (isOpen) {
      fetchXpSummary({ force: true });
    }
  }, [isOpen, fetchXpSummary]);

  const pendingTasksCount = useMemo(() => {
    return Array.isArray(tasks) ? tasks.filter((t) => !t.isCompleted).length : 0;
  }, [tasks]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        onClose();
      }
    };
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const displayName = user?.name || userName;
  const userCoins = user?.points ?? 10;
  const currentStreak = xpSummary?.currentStreak ?? user?.currentStreak ?? 1;
  const userXP = xpSummary?.totalXP ?? user?.xp?.total ?? 0;
  const levelInfo = getLevelInfo(userXP);
  const progressPercent = xpSummary?.progressPercent ?? getProgressPercent(userXP);

  const workspaceLinks = [
    {
      label: 'My Profile',
      icon: <User className="w-4 h-4 text-slate-400" />,
      onClick: () => {
        onClose();
        onOpenProfile?.();
      },
    },
    {
      label: 'To-Do List',
      icon: <ListTodo className="w-4 h-4 text-slate-400" />,
      badge: pendingTasksCount > 0 ? pendingTasksCount : undefined,
      onClick: () => {
        onClose();
        onOpenTasks?.();
      },
    },
    {
      label: 'Clock In / Out',
      icon: <Clock className="w-4 h-4 text-slate-400" />,
      badge: isClockedIn ? 'Active' : undefined,
      onClick: () => {
        onClose();
        if (onOpenClock) {
          onOpenClock();
        } else if (onToggleClockIn) {
          onToggleClockIn();
        }
      },
    },
    {
      label: 'Study Analytics',
      icon: <BarChart2 className="w-4 h-4 text-slate-400" />,
      onClick: () => {
        onClose();
        onOpenActivities?.();
      },
    },
    {
      label: 'Leaderboards',
      icon: <Trophy className="w-4 h-4 text-slate-400" />,
      onClick: () => {
        onClose();
        onOpenLeaderboard?.();
      },
    },
    {
      label: 'Study Friends',
      icon: <Users className="w-4 h-4 text-slate-400" />,
      onClick: () => {
        onClose();
        onOpenFriends?.();
      },
    },
    ...(onOpenFocusRooms ? [{
      label: 'Focus Rooms',
      icon: <Users className="w-4 h-4 text-slate-400" />,
      onClick: () => {
        onClose();
        onOpenFocusRooms();
      },
    }] : []),
  ];

  const systemLinks = [
    {
      label: 'Membership Plans',
      icon: <Crown className="w-4 h-4 text-amber-400" />,
      badge: user?.subscription?.plan === 'plus' ? 'PRO' : 'Upgrade',
      onClick: () => {
        onClose();
        onOpenPlans?.();
      },
    },
    {
      label: 'Settings',
      icon: <Settings className="w-4 h-4 text-slate-400" />,
      onClick: () => {
        onClose();
        onOpenSettings?.();
      },
    },
  ];

  return (
    <div
      ref={menuRef}
      className="fixed top-14 right-2 sm:top-16 sm:right-6 z-50 w-76 max-w-[calc(100vw-1rem)] max-h-[calc(100vh-4.5rem)] overflow-y-auto bg-[#141416]/95 border border-white/[0.08] backdrop-blur-xl rounded-2xl p-3 shadow-2xl text-white font-sans select-none scrollbar-none"
    >
      {/* Header */}
      <div className="p-3 rounded-xl bg-white/[0.03] border border-white/[0.06] mb-2">
        <div className="flex items-center justify-between mb-2">
          <div className="min-w-0 pr-2">
            <div className="flex items-center gap-1.5">
              <span className="font-bold text-sm text-white truncate max-w-[150px]">
                {displayName}
              </span>
              {user?.emailVerified && (
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
              )}
            </div>
            <p className="text-[11px] text-slate-400 truncate">{user?.email}</p>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-white/40 hover:text-white hover:bg-white/[0.08] transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Level & XP Bar */}
        <div className="space-y-1 mb-2 pt-1 border-t border-white/[0.06]">
          <div className="flex items-center justify-between text-[10px]">
            <span className="font-bold uppercase tracking-wider text-indigo-300">
              Lv.{levelInfo.level} {levelInfo.name}
            </span>
            <span className="text-slate-400 font-mono">{userXP} XP</span>
          </div>
          <div className="w-full h-1.5 bg-white/[0.08] rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-indigo-500 via-blue-500 to-emerald-400 rounded-full transition-all duration-300"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>

        {/* Coins and streak */}
        <div className="flex items-center gap-2 pt-2 border-t border-white/[0.06]">
          <div className="flex items-center gap-1 px-2 py-0.5 rounded-lg bg-amber-400/10 border border-amber-400/20 text-amber-300 text-[10px] font-bold">
            <Coins className="w-3 h-3 text-amber-400" />
            <span>{userCoins} Coins</span>
          </div>
          <div className="flex items-center gap-1 px-2 py-0.5 rounded-lg bg-orange-500/10 border border-orange-500/20 text-orange-300 text-[10px] font-bold">
            <Flame className="w-3 h-3 text-orange-400" />
            <span>{currentStreak}d Streak</span>
          </div>
        </div>
      </div>

      {/* Workspace Links */}
      <div className="space-y-0.5">
        {workspaceLinks.map((item, idx) => (
          <button
            key={idx}
            onClick={item.onClick}
            className="w-full flex items-center justify-between px-3 py-2 rounded-xl text-slate-300 hover:text-white hover:bg-white/[0.06] transition-colors cursor-pointer group"
          >
            <div className="flex items-center gap-2.5">
              {item.icon}
              <span className="font-medium text-xs">{item.label}</span>
            </div>
            {item.badge !== undefined ? (
              <span className="text-[10px] font-bold px-1.5 py-0.2 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                {item.badge}
              </span>
            ) : (
              <ChevronRight className="w-3.5 h-3.5 text-white/20 group-hover:text-white/50" />
            )}
          </button>
        ))}
      </div>

      <div className="my-1.5 border-t border-white/[0.06]" />

      {/* System Links */}
      <div className="space-y-0.5">
        {systemLinks.map((item, idx) => (
          <button
            key={idx}
            onClick={item.onClick}
            className="w-full flex items-center justify-between px-3 py-2 rounded-xl text-slate-300 hover:text-white hover:bg-white/[0.06] transition-colors cursor-pointer group"
          >
            <div className="flex items-center gap-2.5">
              {item.icon}
              <span className="font-medium text-xs">{item.label}</span>
            </div>
            {item.badge ? (
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                {item.badge}
              </span>
            ) : (
              <ChevronRight className="w-3.5 h-3.5 text-white/20 group-hover:text-white/50" />
            )}
          </button>
        ))}

        {/* Logout */}
        <button
          onClick={() => {
            onClose();
            if (onLogout) onLogout();
            else navigate('/login');
          }}
          className="w-full flex items-center justify-between px-3 py-2 rounded-xl text-rose-300/80 hover:text-rose-200 hover:bg-rose-500/10 transition-colors cursor-pointer group"
        >
          <div className="flex items-center gap-2.5">
            <LogOut className="w-4 h-4 text-rose-400 group-hover:text-rose-300" />
            <span className="font-medium text-xs">Log Out</span>
          </div>
          <ChevronRight className="w-3.5 h-3.5 text-rose-400/40 group-hover:text-rose-300" />
        </button>
      </div>
    </div>
  );
};
