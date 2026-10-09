import { useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { useBadgeStore } from '@/store/useBadgeStore';
import { useHistoryStore } from '@/store/useHistoryStore';
import { computeStreak } from '@/utils/streakUtils';
import { ReportBugDialog } from '@/components/ReportBugDialog';
import { ICONS, type IconName } from '@/constants/icons';
import { CLOUDINARY_ASSETS } from '@/constants/cloudinaryAssets';
import { cn } from '@/lib/utils';
import { Flame, ChevronLeft, Settings } from 'lucide-react';

/**
 * Slide-out workspace sidebar matching the project's standard sidebar design.
 *
 * It slides smoothly over the canvas without shifting the timer or dock layout.
 * Clicking menu items to open cards keeps the sidebar open.
 */

export interface SidebarItem {
  id: string;
  label: string;
  icon: IconName;
  /** Dashboard action, e.g. toggling a modal. */
  onSelect?: () => void;
  /** Route to navigate to. */
  to?: string;
  active?: boolean;
}

export interface SidebarSection {
  title: string;
  items: SidebarItem[];
}

interface CardSidebarProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  sections: SidebarSection[];
}

const itemClass = (active: boolean) =>
  cn(
    'relative w-full flex items-center gap-3 rounded-xl px-2.5 py-2 text-left text-[13px] font-sans transition-all cursor-pointer group select-none',
    active
      ? 'bg-white/[0.08] text-white font-semibold'
      : 'text-[#8E97AF] hover:text-white hover:bg-white/[0.05] font-medium'
  );

const iconTileClass = (active: boolean) =>
  cn(
    'flex h-8 w-8 shrink-0 items-center justify-center rounded-lg transition-colors',
    active
      ? 'bg-indigo-500/20 text-indigo-400 border border-indigo-500/30 shadow-[0_0_8px_rgba(99,102,241,0.25)]'
      : 'bg-white/[0.04] text-[#8E97AF] group-hover:text-white group-hover:bg-white/[0.08]'
  );

const ItemIcon = ({ name, active }: { name: IconName; active: boolean }) => {
  const Icon = ICONS[name] || ICONS.tasks;
  return (
    <span className={iconTileClass(active)}>
      <Icon className="h-4 w-4" strokeWidth={active ? 2.2 : 1.9} aria-hidden="true" />
    </span>
  );
};

const SectionTitle = ({ children }: { children: string }) => (
  <p className="px-2.5 pb-1 pt-2.5 text-[10px] font-bold uppercase tracking-[0.12em] text-[#6F7993]">
    {children}
  </p>
);

export const CardSidebar = ({ open, onOpenChange, sections }: CardSidebarProps) => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const { xpSummary, fetchXpSummary } = useBadgeStore();
  const { sessions, fetchHistory } = useHistoryStore();

  useEffect(() => {
    fetchXpSummary();
    fetchHistory();
  }, [fetchXpSummary, fetchHistory]);

  const streakData = useMemo(
    () =>
      computeStreak(
        sessions,
        xpSummary?.currentStreak ?? user?.currentStreak ?? user?.streak ?? 0,
        xpSummary?.longestStreak ?? user?.longestStreak ?? 0
      ),
    [sessions, xpSummary, user]
  );

  const currentStreak = Math.max(
    0,
    xpSummary?.currentStreak ?? user?.currentStreak ?? user?.streak ?? streakData.current ?? 0
  );

  // Escape key closes the slide
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onOpenChange(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onOpenChange]);

  const runItem = (item: SidebarItem) => {
    if (item.to) {
      navigate(item.to);
    }
    if (item.onSelect) {
      // Open the card/modal and DO NOT hide the sidebar
      item.onSelect();
    }
  };

  const handleSignOut = () => {
    logout();
    onOpenChange(false);
    navigate('/login');
  };

  return (
    <>
      {/* Backdrop for small screens only */}
      {open && (
        <div
          className="fixed inset-0 z-30 bg-black/60 md:hidden backdrop-blur-xs transition-opacity"
          onClick={() => onOpenChange(false)}
          aria-hidden="true"
        />
      )}

      <aside
        aria-label="Sidebar navigation"
        aria-hidden={!open}
        className={cn(
          'fixed left-0 top-0 bottom-0 z-40 flex w-[260px] max-w-[calc(100vw-24px)] flex-col font-sans select-none bg-[#1e1e1f] text-slate-200 border-r border-[#343435] shadow-2xl transition-all duration-300 ease-out',
          open
            ? 'translate-x-0 opacity-100 pointer-events-auto'
            : '-translate-x-full opacity-0 pointer-events-none'
        )}
      >
        {/* Header / Brand matching project sidebar perfectly */}
        <div className="h-14 flex items-center justify-between border-b border-[#343435] px-3.5 shrink-0">
          <div
            className="flex items-center gap-2.5 cursor-pointer group"
            onClick={() => {
              navigate('/dashboard');
            }}
          >
            {/* Logo with clean gradient border matching the design */}
            <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-indigo-600 via-purple-600 to-sky-400 p-[1.5px] flex items-center justify-center shrink-0 shadow-[0_0_12px_rgba(99,102,241,0.25)] group-hover:scale-105 transition-transform">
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

            <span className="font-bold text-[15px] tracking-tight text-white font-sans">
              StudyAlone
            </span>
          </div>

          <button
            type="button"
            onClick={() => onOpenChange(false)}
            aria-label="Close sidebar"
            className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-white/10 hover:text-white"
          >
            <ChevronLeft className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Navigation List */}
        <nav className="flex-1 overflow-y-auto px-2.5 py-2.5 space-y-1 [scrollbar-width:thin] scrollbar-none">
          {sections.map((section) => (
            <div key={section.title}>
              <SectionTitle>{section.title}</SectionTitle>
              <ul className="space-y-0.5">
                {section.items.map((item) => (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => runItem(item)}
                      className={itemClass(!!item.active)}
                      aria-current={item.active ? 'true' : undefined}
                    >
                      {item.active && (
                        <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-4 bg-indigo-500 rounded-r-full shadow-[0_0_8px_rgba(99,102,241,0.8)]" />
                      )}
                      <ItemIcon name={item.icon} active={!!item.active} />
                      <span className="flex-1 truncate">{item.label}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ))}

          <SectionTitle>Account</SectionTitle>
          <ul className="space-y-0.5">
            <li>
              <ReportBugDialog>
                <div>
                  <button type="button" className={itemClass(false)}>
                    <ItemIcon name="feedback" active={false} />
                    <span className="flex-1 truncate">Feedback</span>
                  </button>
                </div>
              </ReportBugDialog>
            </li>
            {user?.role === 'admin' && (
              <li>
                <button
                  type="button"
                  className={itemClass(false)}
                  onClick={() => {
                    navigate('/admin');
                  }}
                >
                  <ItemIcon name="admin" active={false} />
                  <span className="flex-1 truncate">Admin Panel</span>
                </button>
              </li>
            )}
            <li>
              <button
                type="button"
                onClick={() => navigate('/settings')}
                className={itemClass(false)}
              >
                <span className={iconTileClass(false)}>
                  <Settings className="h-4 w-4 text-[#8E97AF] group-hover:text-white" />
                </span>
                <span className="flex-1 truncate">Settings</span>
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={handleSignOut}
                className={cn(itemClass(false), 'hover:text-rose-400')}
              >
                <ItemIcon name="signOut" active={false} />
                <span className="flex-1 truncate">Sign Out</span>
              </button>
            </li>
          </ul>
        </nav>

        {/* Bottom Streak Widget & Bottom Bar Collapse Trigger */}
        <div className="border-t border-[#343435] p-2.5 shrink-0 space-y-2">
          <div
            onClick={() => {
              navigate('/rooms');
            }}
            className="rounded-xl transition-all cursor-pointer group bg-[#282829] border border-[#343435] hover:border-indigo-500/40 hover:bg-[#323234] p-3"
            title={`${currentStreak} day streak — Join a focus room for 30m to build your streak!`}
          >
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-amber-500/20 via-orange-500/20 to-red-500/20 flex items-center justify-center shrink-0 border border-orange-500/20 shadow-[0_0_10px_rgba(249,115,22,0.15)]">
                <Flame className="w-4.5 h-4.5 text-orange-500 fill-orange-500 drop-shadow-[0_0_6px_rgba(249,115,22,0.5)]" />
              </div>
              <div className="flex items-baseline gap-1.5 min-w-0">
                <span className="font-extrabold text-lg text-indigo-300 font-mono leading-none">
                  {currentStreak}
                </span>
                <span className="text-xs font-medium text-slate-300 truncate">
                  day streak
                </span>
              </div>
            </div>
            <p className="text-[11px] text-slate-400 group-hover:text-slate-300 leading-tight mt-2 transition-colors">
              Join a focus room for 30m to build your streak!
            </p>
          </div>

          {/* Bottom open/close toggle */}
          <button
            type="button"
            onClick={() => onOpenChange(false)}
            aria-label="Close sidebar"
            className="w-full flex items-center justify-center gap-2 py-2 px-3 rounded-xl text-xs font-medium text-slate-400 hover:text-white hover:bg-white/[0.06] transition-colors border border-[#343435]/60 cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4 shrink-0" />
            <span>Collapse Sidebar</span>
          </button>
        </div>
      </aside>
    </>
  );
};
