import {
  Home,
  Users,
  CalendarCheck,
  BarChart3,
  Sparkles,
  FileText,
  BookMarked,
  BarChart2,
  Music,
  ShieldCheck,
  ChevronLeft,
  ChevronRight,
  Settings as SettingsIcon,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { useDevice } from '@/context/DeviceContext';
import { useAuth } from '@/context/AuthContext';
import { SidebarItem, type SidebarItemData } from './SidebarItem';
import { CLOUDINARY_ASSETS } from '@/constants/cloudinaryAssets';

interface SidebarProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const MENU_ITEMS: SidebarItemData[] = [
  { path: '/dashboard', label: 'Dashboard', icon: Home },
  { path: '/rooms', label: 'Focus Rooms', icon: Users },
  { path: '/tasks', label: 'Tasks', icon: CalendarCheck },
  { path: '/leaderboard', label: 'Leaderboards', icon: BarChart3 },
  { path: '/study', label: 'Study AI', icon: Sparkles },
  { path: '/notes', label: 'Notes', icon: FileText },
  { path: '/journal', label: 'Journal', icon: BookMarked },
  { path: '/analytics', label: 'Analytics', icon: BarChart2 },
  { path: '/settings', label: 'Settings', icon: SettingsIcon },
  { path: '/spotify', label: 'Music', icon: Music },
];

export const SIDEBAR_WIDTH = 216;
export const SIDEBAR_WIDTH_COLLAPSED = 64;

export const Sidebar = ({ open, onOpenChange }: SidebarProps) => {
  const navigate = useNavigate();
  const { deviceType } = useDevice();
  const { user } = useAuth();
  const isScreenSmall = useMediaQuery('(max-width: 1023px)');
  const isMobile = deviceType === 'mobile' || deviceType === 'tablet' || isScreenSmall;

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
        'h-screen fixed left-0 top-0 z-40 flex flex-col font-sans border-r border-[#343435] bg-[#1e1e1f] shadow-xl text-slate-200 select-none',
        isMobile && 'w-full max-w-[240px]'
      )}
    >
      {/* Header / Brand */}
      <div
        className={cn(
          'h-14 flex items-center border-b border-[#343435] px-3.5 shrink-0 transition-all duration-200',
          open ? 'justify-between' : 'justify-center'
        )}
      >
        <div
          className="flex items-center gap-3 cursor-pointer"
          onClick={() => {
            navigate('/dashboard');
            if (isMobile) onOpenChange(false);
          }}
        >
          {/* Logo with clean gradient border matching the design */}
          <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-indigo-600 via-purple-600 to-sky-400 p-[1.5px] flex items-center justify-center shrink-0 shadow-[0_0_12px_rgba(99,102,241,0.25)]">
            <div className="w-full h-full bg-[#1e1e1f] rounded-[10px] flex items-center justify-center overflow-hidden">
              <img
                src={CLOUDINARY_ASSETS.iconLight}
                alt="StudyAlone"
                className="w-5 h-5 object-contain"
                onError={(e) => {
                  (e.currentTarget as HTMLImageElement).style.display = 'none';
                }}
              />
            </div>
          </div>

          {open && (
            <span className="font-bold text-[15px] tracking-tight text-white font-sans">
              StudyAlone
            </span>
          )}
        </div>
      </div>

      {/* Navigation List */}
      <div className="flex-1 px-2.5 py-3 space-y-1 overflow-y-auto scrollbar-none">
        {/* Admin Link */}
        {user?.role === 'admin' && (
          <SidebarItem
            item={{ path: '/admin', label: 'Admin Panel', icon: ShieldCheck }}
            isOpen={open}
            onClick={() => isMobile && onOpenChange(false)}
          />
        )}

        {/* Primary Menu Items */}
        {MENU_ITEMS.map((item) => (
          <SidebarItem
            key={item.path}
            item={item}
            isOpen={open}
            onClick={() => {
              if (isMobile) onOpenChange(false);
            }}
          />
        ))}
      </div>

      {/* Bottom bar collapse trigger */}
      <div className="border-t border-[#343435] p-2.5 shrink-0">
          <button
            type="button"
            aria-label={open ? 'Close Sidebar' : 'Open Sidebar'}
            onClick={() => onOpenChange(!open)}
            className={cn(
              'w-full flex items-center gap-3 px-2 py-2 rounded-xl text-xs font-medium text-slate-400 hover:text-white hover:bg-white/[0.05] transition-colors cursor-pointer group',
              !open ? 'justify-center px-0' : 'justify-start'
            )}
            title={open ? 'Collapse Sidebar' : 'Expand Sidebar'}
          >
            <div className="w-8 h-8 flex items-center justify-center shrink-0">
              {open ? (
                <ChevronLeft className="w-4 h-4 text-[#6F7993] group-hover:text-slate-200" />
              ) : (
                <ChevronRight className="w-4 h-4 text-[#6F7993] group-hover:text-slate-200" />
              )}
            </div>
            {open && (
              <span className="text-[13px] text-[#8E97AF] group-hover:text-white truncate">
                Collapse Sidebar
              </span>
            )}
          </button>
        </div>
    </motion.aside>
  );
};
