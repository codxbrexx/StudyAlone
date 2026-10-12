import { useMemo } from 'react';
import {
  Home,
  Users,
  ListTodo,
  BarChart3,
  Sparkles,
  FileText,
  BookMarked,
  BarChart2,
  Clock,
  Music,
  ShieldCheck,
  ChevronLeft,
  ChevronRight,
  Settings as SettingsIcon,
  Coins,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { useDevice } from '@/context/DeviceContext';
import { useAuth } from '@/context/AuthContext';
import { useTaskStore } from '@/store/useTaskStore';
import { SidebarItem, type SidebarItemData } from './SidebarItem';
import { CLOUDINARY_ASSETS } from '@/constants/cloudinaryAssets';

interface SidebarProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

interface NavSection {
  title: string;
  items: SidebarItemData[];
}

export const SIDEBAR_WIDTH = 216;
export const SIDEBAR_WIDTH_COLLAPSED = 64;

export const Sidebar = ({ open, onOpenChange }: SidebarProps) => {
  const navigate = useNavigate();
  const { deviceType } = useDevice();
  const { user } = useAuth();
  const { tasks } = useTaskStore();
  const isScreenSmall = useMediaQuery('(max-width: 1023px)');
  const isMobile = deviceType === 'mobile' || deviceType === 'tablet' || isScreenSmall;

  const pendingTasksCount = useMemo(() => {
    return Array.isArray(tasks) ? tasks.filter((t) => !t.isCompleted).length : 0;
  }, [tasks]);

  const navSections: NavSection[] = useMemo(() => [
    {
      title: 'Workspace',
      items: [
        { path: '/dashboard', label: 'Dashboard', icon: Home },
        { path: '/rooms', label: 'Focus Rooms', icon: Users },
        {
          path: '/todo',
          label: 'To-Do List',
          icon: ListTodo,
          badge: pendingTasksCount > 0 ? pendingTasksCount : undefined,
        },
        { path: '/study', label: 'Study AI', icon: Sparkles },
      ],
    },
    {
      title: 'Productivity',
      items: [
        { path: '/notes', label: 'Notes', icon: FileText },
        { path: '/journal', label: 'Journal', icon: BookMarked },
        { path: '/clock', label: 'Clock In / Out', icon: Clock },
        { path: '/spotify', label: 'Music', icon: Music },
      ],
    },
    {
      title: 'Insights & System',
      items: [
        { path: '/leaderboard', label: 'Leaderboards', icon: BarChart3 },
        { path: '/analytics', label: 'Analytics', icon: BarChart2 },
        { path: '/settings', label: 'Settings', icon: SettingsIcon },
      ],
    },
  ], [pendingTasksCount]);

  const sidebarVariants = {
    desktop: {
      width: open ? SIDEBAR_WIDTH : SIDEBAR_WIDTH_COLLAPSED,
      x: 0,
      opacity: 1,
    },
    mobileOpen: {
      width: SIDEBAR_WIDTH,
      x: 0,
      opacity: 1,
    },
    mobileClosed: {
      width: SIDEBAR_WIDTH,
      x: '-100%',
      opacity: 0,
    },
  };

  const currentVariant = isMobile ? (open ? 'mobileOpen' : 'mobileClosed') : 'desktop';

  return (
    <motion.aside
      initial={false}
      animate={currentVariant}
      variants={sidebarVariants}
      transition={{
        type: 'spring',
        stiffness: 340,
        damping: 30,
      }}
      className={cn(
        'h-screen fixed left-0 top-0 z-40 flex flex-col font-sans border-r border-white/[0.08] bg-[#141416]/95 backdrop-blur-xl shadow-2xl text-slate-200 select-none transition-colors',
        isMobile && 'w-full max-w-[240px]'
      )}
    >
      {/* Header / Brand */}
      <div
        className={cn(
          'h-14 flex items-center border-b border-white/[0.08] px-3.5 shrink-0 transition-all duration-200 bg-gradient-to-b from-white/[0.02] to-transparent',
          open ? 'justify-between' : 'justify-center'
        )}
      >
        <div
          className="flex items-center gap-2.5 cursor-pointer group"
          onClick={() => {
            navigate('/dashboard');
            if (isMobile) onOpenChange(false);
          }}
        >
          <div className="relative flex items-center justify-center">
            <img
              src={CLOUDINARY_ASSETS.iconLight}
              alt="StudyAlone"
              className="w-6 h-6 object-contain shrink-0 transition-transform duration-200 group-hover:scale-110"
              onError={(e) => {
                (e.currentTarget as HTMLImageElement).style.display = 'none';
              }}
            />
          </div>

          {open && (
            <div className="flex items-center gap-1.5">
              <span className="font-bold text-[15px] tracking-tight text-white font-sans">
                DeepStudy
              </span>
              <span className="text-[9px] font-extrabold uppercase tracking-wider px-1.5 py-0.5 rounded-full bg-indigo-500/15 text-indigo-300 border border-indigo-500/30">
                PRO
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Navigation List */}
      <div className="flex-1 px-2.5 py-3 space-y-4 overflow-y-auto scrollbar-none">
        {/* Admin Link if authorized */}
        {user?.role === 'admin' && (
          <div className="space-y-1">
            {open && (
              <p className="text-[10px] uppercase font-bold tracking-wider text-amber-400/80 px-2.5 pt-1 pb-1">
                Admin
              </p>
            )}
            <SidebarItem
              item={{ path: '/admin', label: 'Admin Panel', icon: ShieldCheck }}
              isOpen={open}
              onClick={() => isMobile && onOpenChange(false)}
            />
          </div>
        )}

        {/* Grouped Nav Sections */}
        {navSections.map((section, sIdx) => (
          <div key={section.title} className="space-y-1">
            {open ? (
              <p className="text-[10px] uppercase font-bold tracking-wider text-slate-500 px-2.5 pt-1 pb-1">
                {section.title}
              </p>
            ) : sIdx > 0 ? (
              <div className="w-6 h-[1px] bg-white/[0.08] mx-auto my-2" />
            ) : null}

            {section.items.map((item) => (
              <SidebarItem
                key={item.path || item.label}
                item={item}
                isOpen={open}
                onClick={() => {
                  if (isMobile) onOpenChange(false);
                }}
              />
            ))}
          </div>
        ))}
      </div>

      {/* User Mini Profile Badge */}
      <div className="border-t border-white/[0.08] p-2 shrink-0 bg-white/[0.01]">
        <div
          onClick={() => {
            navigate('/profile');
            if (isMobile) onOpenChange(false);
          }}
          className={cn(
            'flex items-center gap-2.5 p-1.5 rounded-xl transition-all duration-200 cursor-pointer hover:bg-white/[0.06] group',
            !open && 'justify-center p-1'
          )}
          title={!open ? `${user?.name || 'Profile'} · ${user?.points ?? 10} Coins` : undefined}
        >
          <div className="relative shrink-0">
            {user?.picture ? (
              <img
                src={user.picture}
                alt={user.name}
                className="w-7 h-7 rounded-lg object-cover ring-1 ring-white/20"
              />
            ) : (
              <div className="w-7 h-7 rounded-lg bg-gradient-to-tr from-indigo-600 to-purple-600 flex items-center justify-center text-xs font-bold text-white shadow-sm">
                {(user?.name || 'U').charAt(0).toUpperCase()}
              </div>
            )}
            <span className="absolute -bottom-0.5 -right-0.5 w-2 h-2 rounded-full bg-emerald-500 ring-2 ring-[#141416]" />
          </div>

          {open && (
            <div className="flex-1 min-w-0 flex items-center justify-between">
              <div className="min-w-0 pr-1">
                <p className="text-xs font-semibold text-white truncate group-hover:text-indigo-300 transition-colors">
                  {user?.name || 'Deep Learner'}
                </p>
                <p className="text-[10px] text-slate-400 truncate">
                  View Profile
                </p>
              </div>
              <div className="flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-amber-400/10 border border-amber-400/20 text-amber-300 text-[10px] font-bold shrink-0">
                <Coins className="w-3 h-3 text-amber-400" />
                <span>{user?.points ?? 10}</span>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Bottom bar collapse trigger */}
      <div className="border-t border-white/[0.06] p-2 shrink-0">
        <button
          type="button"
          aria-label={open ? 'Close Sidebar' : 'Open Sidebar'}
          onClick={() => onOpenChange(!open)}
          className={cn(
            'w-full flex items-center gap-3 px-2 py-2 rounded-xl text-xs font-medium text-slate-400 hover:text-white hover:bg-white/[0.06] transition-colors cursor-pointer group',
            !open ? 'justify-center px-0' : 'justify-start'
          )}
          title={open ? 'Collapse Sidebar' : 'Expand Sidebar'}
        >
          <div className="w-7 h-7 flex items-center justify-center shrink-0 rounded-lg bg-white/[0.03] group-hover:bg-white/[0.08] transition-colors">
            {open ? (
              <ChevronLeft className="w-4 h-4 text-[#8E97AF] group-hover:text-white transition-colors" />
            ) : (
              <ChevronRight className="w-4 h-4 text-[#8E97AF] group-hover:text-white transition-colors" />
            )}
          </div>
          {open && (
            <span className="text-[12px] text-[#8E97AF] group-hover:text-white truncate font-medium">
              Collapse Sidebar
            </span>
          )}
        </button>
      </div>
    </motion.aside>
  );
};
