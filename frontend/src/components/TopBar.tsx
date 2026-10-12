import { useState, useEffect, useRef, useMemo } from 'react';
import {
  Menu,
  User,
  Settings,
  LogOut,
  Sun,
  Moon,
  Monitor,
  ShieldCheck,
  Palette,
  ChevronDown,
  ChevronRight,
  Crown,
  Flame,
  Trophy,
  Coins,
  ListTodo,
  Clock,
  BarChart2,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/context/AuthContext';
import { useTheme } from '@/context/ThemeContext';
import { useBadgeStore } from '@/store/useBadgeStore';
import { useTaskStore } from '@/store/useTaskStore';
import { useHistoryStore } from '@/store/useHistoryStore';
import { computeStreak } from '@/utils/streakUtils';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils';
import { getLevelInfo, getProgressPercent } from '@/utils/levelUtils';
import { CLOUDINARY_ASSETS } from '@/constants/cloudinaryAssets';
import { EmailVerificationModal } from '@/components/auth/EmailVerificationModal';
import { ProfileFrame } from '@/components/gamification/ProfileFrame';
import api from '@/services/api';
import { toast } from 'sonner';

interface TopBarProps {
  onMenuClick?: () => void;
}

export function TopBar({ onMenuClick }: TopBarProps) {
  const { user, logout, refreshUser } = useAuth();
  const { setTheme, theme } = useTheme();
  const navigate = useNavigate();
  const [currentTime, setCurrentTime] = useState(new Date());
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [showTheme, setShowTheme] = useState(false);
  const [showVerifyModal, setShowVerifyModal] = useState(false);
  const [isStreakPopoverOpen, setIsStreakPopoverOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const streakRef = useRef<HTMLDivElement>(null);

  const { xpSummary, fetchXpSummary } = useBadgeStore();
  const { tasks } = useTaskStore();
  const { sessions, fetchHistory } = useHistoryStore();

  const userPoints = user?.points || 0;
  const level = getLevelInfo(userPoints);
  const progress = getProgressPercent(userPoints);

  const pendingTasksCount = useMemo(() => {
    return Array.isArray(tasks) ? tasks.filter((t) => !t.isCompleted).length : 0;
  }, [tasks]);

  useEffect(() => {
    fetchXpSummary();
    fetchHistory();
  }, [fetchXpSummary, fetchHistory]);

  const streakData = useMemo(() => computeStreak(
    sessions,
    xpSummary?.currentStreak ?? user?.currentStreak ?? user?.streak ?? 1,
    xpSummary?.longestStreak ?? user?.longestStreak ?? 1
  ), [sessions, xpSummary, user]);

  const currentStreak = Math.max(
    1,
    xpSummary?.currentStreak ?? user?.currentStreak ?? user?.streak ?? streakData.current ?? 1
  );
  const longestStreak = Math.max(
    currentStreak,
    xpSummary?.longestStreak ?? user?.longestStreak ?? streakData.longest ?? 1
  );

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  // Close on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setIsMenuOpen(false);
        setShowTheme(false);
      }
      if (streakRef.current && !streakRef.current.contains(e.target as Node)) {
        setIsStreakPopoverOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const formatTime = (date: Date) =>
    date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true });

  const formatDate = (date: Date) =>
    date.toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });

  const handleNav = (path: string) => {
    navigate(path);
    setIsMenuOpen(false);
  };

  const handleLogout = () => {
    navigate('/');
    logout();
  };

  const themes = [
    { id: 'light' as const, label: 'Light', icon: Sun },
    { id: 'dark' as const, label: 'Dark', icon: Moon },
    { id: 'blue' as const, label: 'Navy', icon: Monitor },
  ];

  return (
    <header className="h-16 border-b border-border bg-card px-4 md:px-6 flex items-center justify-between sticky top-0 z-30">
      {/* LEFT — hamburger + clock */}
      <div className="flex items-center gap-4">
        <Button
          variant="ghost"
          size="icon"
          className="lg:hidden -ml-1 text-muted-foreground h-9 w-9"
          onClick={onMenuClick}
        >
          <Menu className="w-5 h-5" />
        </Button>
        <div className="flex flex-col gap-0">
          <span className="text-xl font-bold tracking-tight text-foreground tabular-nums leading-tight">
            {formatTime(currentTime)}
          </span>
          <span className="text-[11px] font-medium text-muted-foreground uppercase tracking-wider hidden lg:block leading-tight">
            {formatDate(currentTime)}
          </span>
        </div>
      </div>

      {/* RIGHT — streak pill + profile pill */}
      <div className="flex items-center gap-2.5">
        {/* Streak pill button */}
        <div className="relative" ref={streakRef}>
          <button
            onClick={() => setIsStreakPopoverOpen(!isStreakPopoverOpen)}
            className="h-9 px-3 flex items-center gap-1.5 bg-[#1e1e1f] hover:bg-[#282829] border border-[#343435] rounded-xl text-xs font-semibold text-white transition-colors cursor-pointer shadow-sm"
            title="Current Streak"
          >
            <Flame className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
            <span>{currentStreak}</span>
          </button>

          <AnimatePresence>
            {isStreakPopoverOpen && (
              <>
                <div
                  onClick={() => setIsStreakPopoverOpen(false)}
                  className="fixed inset-0 z-40 bg-transparent"
                />
                <motion.div
                  initial={{ opacity: 0, y: -6, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -6, scale: 0.96 }}
                  transition={{ duration: 0.15 }}
                  className="absolute right-0 top-11 z-50 w-64 bg-[#1e1e1f] border border-[#343435] rounded-2xl p-4 sm:p-5 text-white shadow-2xl select-none font-sans space-y-3"
                >
                  <p className="text-xs font-semibold text-neutral-400">You are on a</p>
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-4xl font-extrabold text-white tracking-tight">{currentStreak}</h3>
                      <p className="text-xs text-neutral-400 font-medium">
                        {currentStreak === 1 ? 'streak day' : 'streak days'}
                      </p>
                    </div>
                    <Flame className="w-12 h-12 text-amber-500 fill-amber-500 drop-shadow-md" />
                  </div>

                  <div className="bg-[#282829] border border-[#343435] rounded-xl px-3.5 py-2.5 flex items-center justify-between text-xs font-semibold mt-2">
                    <span className="text-neutral-400">Best Streak</span>
                    <div className="flex items-center gap-1.5 text-white">
                      <Trophy className="w-3.5 h-3.5 text-amber-400" />
                      <span>{longestStreak} {longestStreak === 1 ? 'day' : 'days'}</span>
                    </div>
                  </div>
                </motion.div>
              </>
            )}
          </AnimatePresence>
        </div>

        {/* Profile pill */}
        <div 
          className="relative" 
          ref={menuRef}
          onMouseEnter={() => setIsMenuOpen(true)}
          onMouseLeave={() => { setIsMenuOpen(false); setShowTheme(false); }}
        >
        {/* Trigger */}
        <button
          onClick={() => { setIsMenuOpen(!isMenuOpen); setShowTheme(false); }}
          className={cn(
            'flex items-center gap-2.5 pl-1.5 pr-3 py-1.5 rounded-xl border transition-all duration-200',
            'hover:bg-accent/50',
            isMenuOpen
              ? 'bg-accent/60 border-border/80 shadow-sm'
              : 'bg-transparent border-border/30'
          )}
        >
          {/* Avatar + online dot */}
          <div className="relative shrink-0">
            <ProfileFrame frameId={xpSummary?.equippedFrame || user?.equippedFrame || 'default'} className="w-8 h-8">
              <img
                src={user?.picture || CLOUDINARY_ASSETS.profileLogo}
                alt="Profile"
                className="w-full h-full rounded-full object-cover"
              />
            </ProfileFrame>
            <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 bg-emerald-500 border-2 border-background rounded-full" />
          </div>

          {/* Name + level — hidden on small screens */}
          <div className="hidden sm:flex flex-col items-start leading-none gap-0.5">
            <span className="text-sm font-semibold text-foreground truncate max-w-[120px]">
              {user?.name?.split(' ')[0] || 'User'}
            </span>
            <span className={cn('text-[10px] font-bold uppercase tracking-wide', level.color)}>
              Lv.{level.level} {level.name}
            </span>
          </div>

          <ChevronDown
            className={cn(
              'w-3.5 h-3.5 text-muted-foreground transition-transform duration-200 hidden sm:block',
              isMenuOpen && 'rotate-180'
            )}
          />
        </button>

        {/* Dropdown panel */}
        <AnimatePresence>
          {isMenuOpen && (
            <motion.div
              initial={{ opacity: 0, y: -6, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -6, scale: 0.97 }}
              transition={{ type: 'spring', stiffness: 350, damping: 28 }}
              className="absolute right-0 top-[calc(100%+8px)] w-64 max-h-[calc(100vh-5rem)] overflow-y-auto rounded-2xl border border-[#343435] bg-[#1e1e1f] shadow-2xl z-50"
              onClick={(e) => e.stopPropagation()}
            >
              {/* User card header */}
              <div className="p-4 pb-3 border-b border-border/40">
                <div className="flex items-center gap-3">
                  <div className="relative shrink-0">
                    <ProfileFrame frameId={xpSummary?.equippedFrame || user?.equippedFrame || 'default'} className="w-11 h-11">
                      <img
                        src={user?.picture || CLOUDINARY_ASSETS.profileLogo}
                        alt="Profile"
                        className="w-full h-full rounded-full object-cover"
                      />
                    </ProfileFrame>
                    <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-emerald-500 border-2 border-card rounded-full" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold text-foreground truncate">
                      {user?.name || 'Guest User'}
                    </p>
                    <p className="text-xs text-muted-foreground truncate">{user?.email}</p>
                    {/* Level progress bar */}
                    <div className="mt-1.5 flex items-center gap-2">
                      <div className="flex-1 h-1 rounded-full bg-muted overflow-hidden">
                        <div
                          className={cn('h-full rounded-full bg-gradient-to-r transition-all', level.gradient)}
                          style={{ width: `${progress}%` }}
                        />
                      </div>
                      <span className={cn('text-[10px] font-bold uppercase', level.color)}>
                        {level.name}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Coins and streak row */}
                <div className="flex items-center gap-2 mt-3 pt-2.5 border-t border-border/30">
                  <div className="flex items-center gap-1 px-2 py-0.5 rounded-lg bg-amber-400/10 border border-amber-400/20 text-amber-300 text-[10px] font-bold">
                    <Coins className="w-3 h-3 text-amber-400" />
                    <span>{user?.points ?? 10} Coins</span>
                  </div>
                  <div className="flex items-center gap-1 px-2 py-0.5 rounded-lg bg-orange-500/10 border border-orange-500/20 text-orange-300 text-[10px] font-bold">
                    <Flame className="w-3 h-3 text-orange-400" />
                    <span>{currentStreak}d Streak</span>
                  </div>
                </div>
              </div>

              {/* Menu items */}
              <div className="p-1.5 space-y-0.5">
                <MenuItem icon={User} label="My Profile" onClick={() => handleNav('/profile')} />
                <MenuItem
                  icon={ListTodo}
                  label="To-Do List"
                  onClick={() => handleNav('/todo')}
                  badge={
                    pendingTasksCount > 0 ? (
                      <span className="text-[10px] font-bold px-1.5 py-0.2 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                        {pendingTasksCount}
                      </span>
                    ) : undefined
                  }
                />
                <MenuItem icon={Clock} label="Clock In / Out" onClick={() => handleNav('/clock')} />
                <MenuItem icon={BarChart2} label="Analytics" onClick={() => handleNav('/analytics')} />
                <MenuItem icon={Trophy} label="Leaderboards" onClick={() => handleNav('/leaderboard')} />

                <div className="h-px bg-border/40 my-1 mx-1" />

                <MenuItem
                  icon={Crown}
                  label="Membership Plans"
                  onClick={() => handleNav('/plans')}
                  badge={
                    user?.subscription?.plan === 'plus' ? (
                      <span className="text-[10px] font-bold text-amber-300">PRO</span>
                    ) : (
                      <span className="text-[9px] font-bold px-1.5 py-0.2 rounded-full bg-indigo-500/20 text-indigo-300">Upgrade</span>
                    )
                  }
                />
                <MenuItem icon={Settings} label="Settings" onClick={() => handleNav('/settings')} />
                {user?.role === 'admin' && (
                  <MenuItem
                    icon={ShieldCheck}
                    label="Admin Panel"
                    onClick={() => handleNav('/admin')}
                  />
                )}

                <div className="h-px bg-border/40 my-1 mx-1" />

                {/* Theme row */}
                <button
                  onClick={(e) => { e.stopPropagation(); setShowTheme(!showTheme); }}
                  className="w-full flex items-center justify-between px-3 py-2 text-sm rounded-lg hover:bg-accent/50 transition-colors group"
                >
                  <div className="flex items-center gap-2.5">
                    <Palette className="w-4 h-4 text-muted-foreground group-hover:text-foreground transition-colors" />
                    <span className="text-foreground/80 group-hover:text-foreground transition-colors">Theme</span>
                  </div>
                  <ChevronRight className={cn('w-4 h-4 text-muted-foreground transition-transform duration-200', showTheme && 'rotate-90')} />
                </button>

                <AnimatePresence>
                  {showTheme && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ type: 'spring', stiffness: 320, damping: 26 }}
                      className="overflow-hidden"
                    >
                      <div className="grid grid-cols-3 gap-1 bg-muted/30 p-1.5 mx-1 mb-1 mt-0.5 rounded-xl">
                        {themes.map(({ id, label, icon: Icon }) => (
                          <button
                            key={id}
                            onClick={(e) => { e.stopPropagation(); setTheme(id); }}
                            className={cn(
                              'flex flex-col items-center gap-1 py-2 rounded-lg text-[10px] font-semibold transition-all duration-200',
                              theme === id
                                ? id === 'blue'
                                  ? 'bg-[#020617] text-blue-400 shadow ring-1 ring-blue-500/30'
                                  : 'bg-background text-primary shadow ring-1 ring-border'
                                : 'text-muted-foreground hover:bg-background/60 hover:text-foreground'
                            )}
                          >
                            <Icon className="w-4 h-4" />
                            {label}
                          </button>
                        ))}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                <div className="h-px bg-border/40 my-1 mx-1" />

                <button
                  onClick={handleLogout}
                  className="w-full flex items-center gap-2.5 px-3 py-2 text-sm text-foreground/80 hover:text-foreground hover:bg-accent/50 rounded-lg transition-colors group"
                >
                  <LogOut className="w-4 h-4 text-muted-foreground group-hover:text-foreground transition-colors" />
                  <span>Log out</span>
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>

      {/* Email Verification Modal */}
      <EmailVerificationModal
        isOpen={showVerifyModal}
        onClose={() => setShowVerifyModal(false)}
        onVerified={async () => {
          try {
            await api.post('/subscription/upgrade', { plan: 'plus' });
            await refreshUser();
            toast.success('Email verified & 1 Year of Plus activated!');
          } catch {
            await refreshUser();
            toast.info('Email verified!');
          }
        }}
      />
    </header>
  );
}

/* ── Small reusable menu item ────────────────────────────── */
function MenuItem({
  icon: Icon,
  label,
  onClick,
  className,
  iconClass,
  badge,
}: {
  icon: LucideIcon;
  label: string;
  onClick: () => void;
  className?: string;
  iconClass?: string;
  badge?: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      className={cn(
        'w-full flex items-center justify-between px-3 py-2 text-sm text-foreground/80 hover:text-foreground hover:bg-accent/50 rounded-lg transition-colors group/item',
        className
      )}
    >
      <div className="flex items-center gap-2.5">
        <Icon className={cn('w-4 h-4 text-muted-foreground group-hover/item:text-primary transition-colors', iconClass)} />
        <span>{label}</span>
      </div>
      {badge}
    </button>
  );
}
