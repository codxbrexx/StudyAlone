import { useMemo, useEffect } from 'react';
import {
  Home,
  Users,
  CalendarCheck,
  GraduationCap,
  BarChart3,
  Sparkles,
  FileText,
  BookMarked,
  BarChart2,
  Music,
  ShieldCheck,
  Flame,
  MessageSquareQuote,
  Settings as SettingsIcon,
  ChevronLeft,
  ChevronRight,
  ChevronRight as ActiveArrow,
} from 'lucide-react';
import { NavLink, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '@/context/AuthContext';
import { useBadgeStore } from '@/store/useBadgeStore';
import { useHistoryStore } from '@/store/useHistoryStore';
import { computeStreak } from '@/utils/streakUtils';
import { ReportBugDialog } from '@/components/ReportBugDialog';
import { CLOUDINARY_ASSETS } from '@/constants/cloudinaryAssets';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';

export const CARD_SIDEBAR_COLLAPSED_W = 64;  // px — icon-only
export const CARD_SIDEBAR_EXPANDED_W = 220; // px — with labels

const ALL_NAV = [
  { path: '/dashboard', label: 'Dashboard', icon: Home, color: 'text-indigo-400', bg: 'bg-indigo-500/15' },
  { path: '/rooms', label: 'Focus Rooms', icon: Users, color: 'text-violet-400', bg: 'bg-violet-500/15' },
  { path: '/tasks', label: 'Tasks', icon: CalendarCheck, color: 'text-emerald-400', bg: 'bg-emerald-500/15' },
  { path: '/hubs', label: 'Groups', icon: GraduationCap, color: 'text-sky-400', bg: 'bg-sky-500/15' },
  { path: '/leaderboard', label: 'Leaderboards', icon: BarChart3, color: 'text-amber-400', bg: 'bg-amber-500/15' },
  { path: '/study', label: 'Study AI', icon: Sparkles, color: 'text-pink-400', bg: 'bg-pink-500/15' },
  { path: '/notes', label: 'Notes', icon: FileText, color: 'text-teal-400', bg: 'bg-teal-500/15' },
  { path: '/journal', label: 'Journal', icon: BookMarked, color: 'text-orange-400', bg: 'bg-orange-500/15' },
  { path: '/analytics', label: 'Analytics', icon: BarChart2, color: 'text-cyan-400', bg: 'bg-cyan-500/15' },
  { path: '/spotify', label: 'Music', icon: Music, color: 'text-green-400', bg: 'bg-green-500/15' },
];

interface CardSidebarProps {
  open: boolean;
  onOpenChange: (v: boolean) => void;
}

export const CardSidebar = ({ open, onOpenChange }: CardSidebarProps) => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const { xpSummary, fetchXpSummary } = useBadgeStore();
  const { sessions, fetchHistory } = useHistoryStore();

  useEffect(() => { fetchXpSummary(); fetchHistory(); }, [fetchXpSummary, fetchHistory]);

  const streakData = useMemo(
    () => computeStreak(sessions, xpSummary?.currentStreak ?? user?.currentStreak ?? user?.streak ?? 0, xpSummary?.longestStreak ?? user?.longestStreak ?? 0),
    [sessions, xpSummary, user]
  );

  const currentStreak = Math.max(0, xpSummary?.currentStreak ?? user?.currentStreak ?? user?.streak ?? streakData.current ?? 0);
  const initials = user?.name ? user.name.split(' ').map((n: string) => n[0]).join('').toUpperCase().slice(0, 2) : 'DS';

  return (
    <motion.aside
      initial={false}
      animate={{ width: open ? CARD_SIDEBAR_EXPANDED_W : CARD_SIDEBAR_COLLAPSED_W }}
      transition={{ type: 'spring', stiffness: 320, damping: 30 }}
      className="h-screen fixed left-0 top-0 z-40 flex flex-col overflow-hidden select-none bg-[#161617]"
      style={{ borderRight: '1px solid #2a2a2b' }}
    >
      {/* ── Inner card (with gap from edges) ── */}
      <div className="flex flex-col h-full py-3 gap-1">

        {/* ─── HEADER: Logo + toggle ─── */}
        <div className={`flex items-center px-3 mb-1 shrink-0 ${open ? 'justify-between' : 'justify-center'}`}>
          {/* Logo */}
          <button
            onClick={() => navigate('/dashboard')}
            className="w-8 h-8 rounded-xl bg-gradient-to-tr from-indigo-600 via-purple-600 to-sky-400 p-[1.5px] flex items-center justify-center shrink-0 shadow-[0_0_12px_rgba(99,102,241,0.3)] cursor-pointer hover:scale-105 transition-transform duration-200"
          >
            <div className="w-full h-full bg-[#161617] rounded-[10px] flex items-center justify-center overflow-hidden">
              <img src={CLOUDINARY_ASSETS.iconLight} alt="StudyAlone" className="w-[18px] h-[18px] object-contain"
                onError={(e) => { (e.currentTarget as HTMLImageElement).style.display = 'none'; }} />
            </div>
          </button>

          {open && (
            <span className="text-[14px] font-bold text-white tracking-tight truncate ml-2 flex-1">StudyAlone</span>
          )}

          {/* Collapse/expand toggle */}
          <button
            onClick={() => onOpenChange(!open)}
            className="w-7 h-7 rounded-lg bg-white/5 hover:bg-white/10 flex items-center justify-center text-white/40 hover:text-white transition-all cursor-pointer shrink-0"
            aria-label={open ? 'Collapse sidebar' : 'Expand sidebar'}
          >
            {open ? <ChevronLeft className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
          </button>
        </div>

        {/* ─── NAV ITEMS ─── */}
        <div className="flex-1 overflow-y-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden px-2 space-y-0.5">

          {/* Card wrapper — visible only when expanded */}
          <div className={`${open ? 'bg-[#1e1e1f] border border-[#2e2e30] rounded-2xl p-2 shadow-lg' : ''}`}>
            {open && (
              <p className="text-[10px] font-bold text-white/25 uppercase tracking-[0.12em] px-2 pt-1 pb-2">Pages</p>
            )}

            {ALL_NAV.map((item) => {
              const Icon = item.icon;
              const navItem = (
                <NavLink
                  key={item.path}
                  to={item.path}
                  end={item.path === '/dashboard'}
                  className={({ isActive }) =>
                    `flex items-center gap-3 rounded-xl transition-all duration-150 cursor-pointer group relative ${open ? 'px-2.5 py-2' : 'w-10 h-10 mx-auto justify-center'
                    } ${isActive
                      ? `${item.bg}`
                      : 'hover:bg-white/[0.05]'
                    }`
                  }
                >
                  {({ isActive }) => (
                    <>
                      {/* Active left bar */}
                      {isActive && !open && (
                        <span className="absolute left-0 top-1/2 -translate-y-1/2 w-[3px] h-5 bg-indigo-400 rounded-r-full" />
                      )}

                      <div className={`w-7 h-7 rounded-lg ${item.bg} flex items-center justify-center shrink-0`}>
                        <Icon
                          className={`${open ? 'w-[14px] h-[14px]' : 'w-[15px] h-[15px]'} ${item.color}`}
                          strokeWidth={isActive ? 2.2 : 1.8}
                        />
                      </div>

                      {open && (
                        <>
                          <span className={`text-[13px] font-semibold flex-1 truncate transition-colors ${isActive ? 'text-white' : 'text-white/55 group-hover:text-white/90'
                            }`}>
                            {item.label}
                          </span>
                          {isActive && <ActiveArrow className={`w-3.5 h-3.5 shrink-0 ${item.color} opacity-60`} />}
                        </>
                      )}
                    </>
                  )}
                </NavLink>
              );

              if (!open) {
                return (
                  <Tooltip key={item.path} delayDuration={80}>
                    <TooltipTrigger asChild>{navItem}</TooltipTrigger>
                    <TooltipContent side="right" className="bg-[#0f1117] text-white border border-[#252535] text-xs font-medium py-1 px-2.5 shadow-2xl z-[60]">
                      {item.label}
                    </TooltipContent>
                  </Tooltip>
                );
              }
              return navItem;
            })}
          </div>
        </div>

        {/* ─── BOTTOM SECTION ─── */}
        <div className="px-2 space-y-1 shrink-0">

          {/* Bottom card (visible only expanded) */}
          <div className={`${open ? 'bg-[#1e1e1f] border border-[#2e2e30] rounded-2xl p-2 shadow-lg space-y-0.5' : 'space-y-1'}`}>
            {open && (
              <p className="text-[10px] font-bold text-white/25 uppercase tracking-[0.12em] px-2 pt-1 pb-1">More</p>
            )}

            {/* Admin */}
            {user?.role === 'admin' && (() => {
              const adminItem = (
                <NavLink to="/admin"
                  className={({ isActive }) => `flex items-center gap-3 rounded-xl transition-all cursor-pointer group ${open ? 'px-2.5 py-2' : 'w-10 h-10 mx-auto justify-center'
                    } ${isActive ? 'bg-rose-500/15' : 'hover:bg-white/[0.05]'}`}
                >
                  {({ isActive }) => (
                    <>
                      <div className="w-7 h-7 rounded-lg bg-rose-500/15 flex items-center justify-center shrink-0">
                        <ShieldCheck className={`w-[14px] h-[14px] text-rose-400`} strokeWidth={1.9} />
                      </div>
                      {open && <span className={`text-[13px] font-semibold flex-1 ${isActive ? 'text-white' : 'text-white/55 group-hover:text-white/90'}`}>Admin</span>}
                    </>
                  )}
                </NavLink>
              );
              if (!open) return (
                <Tooltip delayDuration={80}>
                  <TooltipTrigger asChild>{adminItem}</TooltipTrigger>
                  <TooltipContent side="right" className="bg-[#0f1117] text-white border border-[#252535] text-xs font-medium py-1 px-2.5 shadow-2xl z-[60]">Admin Panel</TooltipContent>
                </Tooltip>
              );
              return adminItem;
            })()}

            {/* Feedback */}
            <ReportBugDialog>
              {!open ? (
                <Tooltip delayDuration={80}>
                  <TooltipTrigger asChild>
                    <button type="button" className="w-10 h-10 mx-auto flex items-center justify-center rounded-xl hover:bg-white/[0.05] cursor-pointer transition-all">
                      <div className="w-7 h-7 rounded-lg bg-slate-500/15 flex items-center justify-center">
                        <MessageSquareQuote className="w-[14px] h-[14px] text-slate-400" strokeWidth={1.8} />
                      </div>
                    </button>
                  </TooltipTrigger>
                  <TooltipContent side="right" className="bg-[#0f1117] text-white border border-[#252535] text-xs font-medium py-1 px-2.5 shadow-2xl z-[60]">Feedback</TooltipContent>
                </Tooltip>
              ) : (
                <button type="button" className="w-full flex items-center gap-3 px-2.5 py-2 rounded-xl hover:bg-white/[0.05] cursor-pointer group transition-all">
                  <div className="w-7 h-7 rounded-lg bg-slate-500/15 flex items-center justify-center shrink-0">
                    <MessageSquareQuote className="w-[14px] h-[14px] text-slate-400" strokeWidth={1.8} />
                  </div>
                  <span className="text-[13px] font-semibold text-white/55 group-hover:text-white/90 transition-colors">Feedback</span>
                </button>
              )}
            </ReportBugDialog>

            {/* Settings */}
            {(() => {
              const settingsItem = (
                <NavLink to="/settings"
                  className={({ isActive }) => `flex items-center gap-3 rounded-xl transition-all cursor-pointer group ${open ? 'px-2.5 py-2' : 'w-10 h-10 mx-auto justify-center'
                    } ${isActive ? 'bg-slate-500/15' : 'hover:bg-white/[0.05]'}`}
                >
                  {({ isActive }) => (
                    <>
                      <div className="w-7 h-7 rounded-lg bg-slate-500/15 flex items-center justify-center shrink-0">
                        <SettingsIcon className="w-[14px] h-[14px] text-slate-400" strokeWidth={1.8} />
                      </div>
                      {open && <span className={`text-[13px] font-semibold flex-1 ${isActive ? 'text-white' : 'text-white/55 group-hover:text-white/90'}`}>Settings</span>}
                    </>
                  )}
                </NavLink>
              );
              if (!open) return (
                <Tooltip delayDuration={80}>
                  <TooltipTrigger asChild>{settingsItem}</TooltipTrigger>
                  <TooltipContent side="right" className="bg-[#0f1117] text-white border border-[#252535] text-xs font-medium py-1 px-2.5 shadow-2xl z-[60]">Settings</TooltipContent>
                </Tooltip>
              );
              return settingsItem;
            })()}
          </div>

          {/* Streak card */}
          {open ? (
            <button
              onClick={() => navigate('/rooms')}
              className="w-full flex items-center gap-3 px-3 py-3 rounded-2xl bg-[#1e1e1f] border border-[#2e2e30] hover:border-orange-500/25 transition-all cursor-pointer group shadow-lg"
            >
              <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-amber-500/20 to-orange-500/10 border border-orange-500/20 flex items-center justify-center shrink-0">
                <Flame className="w-4 h-4 text-orange-400 fill-orange-400" />
              </div>
              <div className="flex-1 min-w-0 text-left">
                <p className="text-[12.5px] font-extrabold text-orange-300 leading-none">{currentStreak} day streak 🔥</p>
                <p className="text-[10px] text-white/30 mt-0.5 truncate">30m focus room to keep it going</p>
              </div>
            </button>
          ) : (
            <Tooltip delayDuration={80}>
              <TooltipTrigger asChild>
                <button
                  onClick={() => navigate('/rooms')}
                  className="w-10 h-10 mx-auto flex flex-col items-center justify-center rounded-xl bg-gradient-to-b from-amber-500/20 to-orange-500/10 border border-orange-500/20 cursor-pointer hover:border-orange-400/40 transition-all group"
                >
                  <Flame className="w-[14px] h-[14px] text-orange-400 fill-orange-400" />
                  <span className="text-[9px] font-black text-orange-300 mt-[2px]">{currentStreak}</span>
                </button>
              </TooltipTrigger>
              <TooltipContent side="right" className="bg-[#0f1117] text-white border border-[#252535] text-xs font-medium py-1 px-2.5 shadow-2xl z-[60]">
                {currentStreak} day streak 🔥
              </TooltipContent>
            </Tooltip>
          )}

          {/* User card */}
          {user && open && (
            <div className="flex items-center gap-2.5 px-3 py-2.5 rounded-2xl bg-[#1e1e1f] border border-[#2e2e30] shadow-lg">
              <div className="w-7 h-7 rounded-full border border-white/10 shrink-0 overflow-hidden">
                {user.picture ? (
                  <img src={user.picture} alt={user.name} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full bg-indigo-500/20 flex items-center justify-center">
                    <span className="text-[10px] font-bold text-indigo-300">{initials}</span>
                  </div>
                )}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-[11.5px] font-semibold text-white/80 truncate leading-none">{user.name}</p>
                <p className="text-[9.5px] text-white/30 truncate mt-0.5">{user.email}</p>
              </div>
              <button
                onClick={() => logout()}
                className="text-[10px] text-white/25 hover:text-rose-400 font-bold transition-colors cursor-pointer px-1.5 py-1 rounded-lg hover:bg-rose-500/10 shrink-0"
              >
                Out
              </button>
            </div>
          )}

          {/* Avatar pill (collapsed) */}
          {user && !open && (
            <Tooltip delayDuration={80}>
              <TooltipTrigger asChild>
                <button
                  onClick={() => navigate('/settings')}
                  className="w-10 h-10 mx-auto flex items-center justify-center rounded-xl overflow-hidden border border-white/10 hover:border-white/25 transition-all cursor-pointer"
                >
                  {user.picture ? (
                    <img src={user.picture} alt={user.name} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full bg-indigo-500/20 flex items-center justify-center">
                      <span className="text-[11px] font-bold text-indigo-300">{initials}</span>
                    </div>
                  )}
                </button>
              </TooltipTrigger>
              <TooltipContent side="right" className="bg-[#0f1117] text-white border border-[#252535] text-xs font-medium py-1 px-2.5 shadow-2xl z-[60]">
                {user.name}
              </TooltipContent>
            </Tooltip>
          )}
        </div>
      </div>
    </motion.aside>
  );
};
