import { useState, useEffect, useRef, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ListTodo,
  Users,
  FileText,
  BookMarked,
  Sparkles,
  BarChart2,
  Trophy,
  LogOut,
  Settings,
  User,
  Crown,
  Sun,
  Moon,
  Monitor,
  ChevronDown,
  Palette,
  ChevronRight,
  Flame,
  ShieldCheck,
  UserPlus,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { useTheme } from '@/context/ThemeContext';
import { useBadgeStore } from '@/store/useBadgeStore';
import { useHistoryStore } from '@/store/useHistoryStore';
import { computeStreak } from '@/utils/streakUtils';
import { getLevelInfo, getProgressPercent } from '@/utils/levelUtils';
import { CLOUDINARY_ASSETS } from '@/constants/cloudinaryAssets';
import { ProfileFrame } from '@/components/gamification/ProfileFrame';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';
import { EmailVerificationModal } from '@/components/auth/EmailVerificationModal';
import api from '@/services/api';

// Modals
import { TaskModal } from './deepstudy/TaskModal';
import { FocusRoomsModal } from './deepstudy/FocusRoomsModal';
import { AiStudyModal } from './deepstudy/AiStudyModal';
import { JournalModal } from './deepstudy/JournalModal';
import { LeaderboardModal } from './deepstudy/LeaderboardModal';
import { ActivitiesSummaryModal } from './deepstudy/ActivitiesSummaryModal';
import { FriendsModal } from './deepstudy/FriendsModal';
import { SettingsModal } from './deepstudy/SettingsModal';
import { PlusModal } from './deepstudy/PlusModal';

interface NavItem {
  id: string;
  label: string;
  icon: LucideIcon;
}

const NAV_ITEMS: NavItem[] = [
  { id: 'tasks', label: 'Tasks', icon: ListTodo },
  { id: 'rooms', label: 'Rooms', icon: Users },
  { id: 'notes', label: 'Notes', icon: FileText },
  { id: 'journal', label: 'Journal', icon: BookMarked },
  { id: 'ai', label: 'AI Study', icon: Sparkles },
  { id: 'analytics', label: 'Analytics', icon: BarChart2 },
  { id: 'leaderboard', label: 'Leaders', icon: Trophy },
  { id: 'friends', label: 'Friends', icon: UserPlus },
];

function MenuItem({
  icon: Icon,
  label,
  onClick,
}: {
  icon: LucideIcon;
  label: string;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className="w-full flex items-center gap-2.5 px-3 py-2 text-sm text-foreground/80 hover:text-foreground hover:bg-accent/50 rounded-lg transition-colors group/item"
    >
      <Icon className="w-4 h-4 text-muted-foreground group-hover/item:text-primary transition-colors" />
      {label}
    </button>
  );
}

export function DashboardNavBar() {
  const { user, logout, refreshUser } = useAuth();
  const { setTheme, theme } = useTheme();
  const navigate = useNavigate();
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [showTheme, setShowTheme] = useState(false);
  const [showVerifyModal, setShowVerifyModal] = useState(false);
  const profileRef = useRef<HTMLDivElement>(null);
  const streakRef = useRef<HTMLDivElement>(null);
  const [isStreakOpen, setIsStreakOpen] = useState(false);

  // Modal states
  const [isTasksOpen, setIsTasksOpen] = useState(false);
  const [isRoomsOpen, setIsRoomsOpen] = useState(false);
  const [isAiOpen, setIsAiOpen] = useState(false);
  const [isJournalOpen, setIsJournalOpen] = useState(false);
  const [isLeaderboardOpen, setIsLeaderboardOpen] = useState(false);
  const [isAnalyticsOpen, setIsAnalyticsOpen] = useState(false);
  const [isFriendsOpen, setIsFriendsOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isPlusOpen, setIsPlusOpen] = useState(false);

  const { xpSummary, fetchXpSummary } = useBadgeStore();
  const { sessions, fetchHistory, clockEntries, addClockEntry, updateClockEntry } = useHistoryStore();

  const isClockedIn = clockEntries.some((e) => !e.clockOut);
  const activeClock = clockEntries.find((e) => !e.clockOut);

  const userPoints = user?.points || 0;
  const level = getLevelInfo(userPoints);
  const progress = getProgressPercent(userPoints);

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

  // Close on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) {
        setIsProfileOpen(false);
        setShowTheme(false);
      }
      if (streakRef.current && !streakRef.current.contains(e.target as Node)) {
        setIsStreakOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const handleNavItem = (id: string) => {
    switch (id) {
      case 'tasks': setIsTasksOpen(true); break;
      case 'rooms': setIsRoomsOpen(true); break;
      case 'notes': navigate('/notes'); break;
      case 'ai': setIsAiOpen(true); break;
      case 'journal': setIsJournalOpen(true); break;
      case 'leaderboard': setIsLeaderboardOpen(true); break;
      case 'analytics': setIsAnalyticsOpen(true); break;
      case 'friends': setIsFriendsOpen(true); break;
    }
  };

  const handleNav = (path: string) => {
    navigate(path);
    setIsProfileOpen(false);
  };

  const handleLogout = () => {
    navigate('/');
    logout();
  };

  const handleToggleClockIn = async () => {
    if (!isClockedIn) {
      try {
        await addClockEntry({ clockIn: new Date(), date: new Date().toLocaleDateString('en-CA'), breakTime: 0 });
        toast.success('Clocked in!');
      } catch { toast.error('Could not clock in'); }
    } else if (activeClock) {
      try {
        await updateClockEntry(activeClock.id, { clockOut: new Date(), breakTime: 0 });
        toast.success('Clocked out!');
      } catch { toast.error('Could not clock out'); }
    }
  };

  const themes = [
    { id: 'light' as const, label: 'Light', icon: Sun },
    { id: 'dark' as const, label: 'Dark', icon: Moon },
    { id: 'blue' as const, label: 'Navy', icon: Monitor },
  ];

  return (
    <>
      {/* ── Floating Nav Bar ─────────────────────────────────── */}
      <header className="sticky top-0 z-40 w-full flex items-center justify-between px-3 sm:px-5 h-14 bg-[#0A0D12]/95 backdrop-blur-xl border-b border-white/[0.06] shadow-[0_1px_0_rgba(255,255,255,0.04)]">

        {/* LEFT — Logo */}
        <button
          onClick={() => navigate('/dashboard')}
          className="flex items-center gap-2 shrink-0 hover:opacity-80 transition-opacity"
        >
          <img
            src={CLOUDINARY_ASSETS.iconLight}
            alt="StudyAlone"
            className="w-7 h-7 rounded-lg object-contain"
          />
          <span className="hidden sm:block text-sm font-bold tracking-tight text-white/90">
            StudyAlone
          </span>
        </button>

        {/* CENTER — Nav Items */}
        <nav className="flex items-center gap-0.5 overflow-x-auto scrollbar-hide max-w-[55vw] sm:max-w-none">
          {NAV_ITEMS.map((item) => (
            <button
              key={item.id}
              onClick={() => handleNavItem(item.id)}
              className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-medium text-white/45 hover:text-white/85 hover:bg-white/[0.06] transition-all shrink-0 whitespace-nowrap"
              title={item.label}
            >
              <item.icon className="w-3.5 h-3.5 shrink-0" />
              <span className="hidden md:block">{item.label}</span>
            </button>
          ))}
        </nav>

        {/* RIGHT — Streak + Profile */}
        <div className="flex items-center gap-1.5 shrink-0">
          {/* Streak pill */}
          <div className="relative" ref={streakRef}>
            <button
              onClick={() => setIsStreakOpen(!isStreakOpen)}
              className="h-8 px-2.5 flex items-center gap-1 bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.07] rounded-lg text-xs font-semibold text-white/75 transition-colors"
            >
              <Flame className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
              <span>{currentStreak}</span>
            </button>

            <AnimatePresence>
              {isStreakOpen && (
                <>
                  <div onClick={() => setIsStreakOpen(false)} className="fixed inset-0 z-40 bg-transparent" />
                  <motion.div
                    initial={{ opacity: 0, y: -6, scale: 0.96 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -6, scale: 0.96 }}
                    transition={{ duration: 0.15 }}
                    className="absolute right-0 top-10 z-50 w-60 bg-[#0B0E14] border border-[#1E2430] rounded-2xl p-4 text-white shadow-2xl font-sans space-y-3"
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
                    <div className="bg-[#161B26] border border-[#232B3E] rounded-xl px-3 py-2 flex items-center justify-between text-xs font-semibold">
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

          {/* Profile button */}
          <div className="relative" ref={profileRef}>
            <button
              onClick={() => { setIsProfileOpen(!isProfileOpen); setShowTheme(false); }}
              className={cn(
                'flex items-center gap-2 pl-1 pr-2 py-1 rounded-xl border transition-all duration-200',
                isProfileOpen
                  ? 'bg-white/[0.08] border-white/[0.12]'
                  : 'bg-transparent border-white/[0.06] hover:bg-white/[0.05]'
              )}
            >
              <div className="relative shrink-0">
                <ProfileFrame frameId={xpSummary?.equippedFrame || user?.equippedFrame || 'default'} className="w-7 h-7">
                  <img
                    src={user?.picture || CLOUDINARY_ASSETS.profileLogo}
                    alt="Profile"
                    className="w-full h-full rounded-full object-cover"
                  />
                </ProfileFrame>
                <span className="absolute -bottom-0.5 -right-0.5 w-2 h-2 bg-emerald-500 border-2 border-[#0A0D12] rounded-full" />
              </div>
              <div className="hidden sm:flex flex-col items-start leading-none gap-0.5">
                <span className="text-xs font-semibold text-white/85 truncate max-w-[90px]">
                  {user?.name?.split(' ')[0] || 'User'}
                </span>
                <span className="text-[10px] font-bold uppercase tracking-wide text-white/35">
                  Lv.{level.level}
                </span>
              </div>
              <ChevronDown
                className={cn('w-3 h-3 text-white/30 transition-transform duration-200 hidden sm:block', isProfileOpen && 'rotate-180')}
              />
            </button>

            {/* Profile dropdown */}
            <AnimatePresence>
              {isProfileOpen && (
                <motion.div
                  initial={{ opacity: 0, y: -6, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -6, scale: 0.97 }}
                  transition={{ type: 'spring', stiffness: 350, damping: 28 }}
                  className="absolute right-0 top-[calc(100%+8px)] w-64 max-h-[calc(100vh-5rem)] overflow-y-auto rounded-2xl border border-[#1E2430] bg-[#0B0E14] shadow-2xl z-50"
                  onClick={(e) => e.stopPropagation()}
                >
                  {/* User card */}
                  <div className="p-4 pb-3 border-b border-white/[0.06]">
                    <div className="flex items-center gap-3">
                      <div className="relative shrink-0">
                        <ProfileFrame frameId={xpSummary?.equippedFrame || user?.equippedFrame || 'default'} className="w-11 h-11">
                          <img
                            src={user?.picture || CLOUDINARY_ASSETS.profileLogo}
                            alt="Profile"
                            className="w-full h-full rounded-full object-cover"
                          />
                        </ProfileFrame>
                        <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-emerald-500 border-2 border-[#0B0E14] rounded-full" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-semibold text-white truncate">{user?.name || 'Guest User'}</p>
                        <p className="text-xs text-white/40 truncate">{user?.email}</p>
                        <div className="mt-1.5 flex items-center gap-2">
                          <div className="flex-1 h-1 rounded-full bg-white/10 overflow-hidden">
                            <div
                              className="h-full rounded-full bg-gradient-to-r from-violet-500 to-indigo-500 transition-all"
                              style={{ width: `${progress}%` }}
                            />
                          </div>
                          <span className="text-[10px] font-bold uppercase text-white/40">{level.name}</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="p-1.5 space-y-0.5">
                    <MenuItem icon={Crown} label="Membership Plans" onClick={() => handleNav('/plans')} />
                    <MenuItem icon={User} label="My Profile" onClick={() => handleNav('/profile')} />
                    <MenuItem icon={Settings} label="Settings" onClick={() => { setIsSettingsOpen(true); setIsProfileOpen(false); }} />
                    {user?.role === 'admin' && (
                      <MenuItem icon={ShieldCheck} label="Admin Panel" onClick={() => handleNav('/admin')} />
                    )}

                    <div className="h-px bg-white/[0.06] my-1 mx-1" />

                    {/* Theme toggle */}
                    <button
                      onClick={(e) => { e.stopPropagation(); setShowTheme(!showTheme); }}
                      className="w-full flex items-center justify-between px-3 py-2 text-sm rounded-lg hover:bg-white/[0.05] transition-colors group"
                    >
                      <div className="flex items-center gap-2.5">
                        <Palette className="w-4 h-4 text-white/40 group-hover:text-white/80 transition-colors" />
                        <span className="text-white/60 group-hover:text-white/90 transition-colors">Theme</span>
                      </div>
                      <ChevronRight className={cn('w-4 h-4 text-white/30 transition-transform duration-200', showTheme && 'rotate-90')} />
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
                          <div className="grid grid-cols-3 gap-1 bg-white/[0.03] p-1.5 mx-1 mb-1 mt-0.5 rounded-xl">
                            {themes.map(({ id, label, icon: Icon }) => (
                              <button
                                key={id}
                                onClick={(e) => { e.stopPropagation(); setTheme(id); }}
                                className={cn(
                                  'flex flex-col items-center gap-1 py-2 rounded-lg text-[10px] font-semibold transition-all duration-200',
                                  theme === id
                                    ? id === 'blue'
                                      ? 'bg-[#020617] text-blue-400 shadow ring-1 ring-blue-500/30'
                                      : 'bg-white/10 text-white shadow ring-1 ring-white/20'
                                    : 'text-white/30 hover:bg-white/[0.05] hover:text-white/70'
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

                    <div className="h-px bg-white/[0.06] my-1 mx-1" />

                    <button
                      onClick={handleLogout}
                      className="w-full flex items-center gap-2.5 px-3 py-2 text-sm text-white/60 hover:text-white hover:bg-white/[0.05] rounded-lg transition-colors group"
                    >
                      <LogOut className="w-4 h-4 text-white/40 group-hover:text-rose-400 transition-colors" />
                      <span>Log out</span>
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </header>

      {/* ── Modals ───────────────────────────────────────────── */}
      <TaskModal isOpen={isTasksOpen} onClose={() => setIsTasksOpen(false)} />
      <FocusRoomsModal isOpen={isRoomsOpen} onClose={() => setIsRoomsOpen(false)} />
      <AiStudyModal isOpen={isAiOpen} onClose={() => setIsAiOpen(false)} />
      <JournalModal isOpen={isJournalOpen} onClose={() => setIsJournalOpen(false)} />
      <LeaderboardModal isOpen={isLeaderboardOpen} onClose={() => setIsLeaderboardOpen(false)} />
      <ActivitiesSummaryModal
        isOpen={isAnalyticsOpen}
        onClose={() => setIsAnalyticsOpen(false)}
        isClockedIn={isClockedIn}
        onToggleClockIn={handleToggleClockIn}
      />
      <FriendsModal isOpen={isFriendsOpen} onClose={() => setIsFriendsOpen(false)} />
      <SettingsModal isOpen={isSettingsOpen} onClose={() => setIsSettingsOpen(false)} />
      <PlusModal isOpen={isPlusOpen} onClose={() => setIsPlusOpen(false)} />

      {/* Email Verification */}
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
    </>
  );
}
