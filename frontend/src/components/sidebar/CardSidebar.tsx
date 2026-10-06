import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { ReportBugDialog } from '@/components/ReportBugDialog';
import { ICONS, type IconName } from '@/constants/icons';
import { cn } from '@/lib/utils';

/**
 * Floating workspace card for the dashboard.
 *
 * It overlays the canvas instead of pushing it, so opening or closing it never
 * moves the timer, the logo or the dock. It sits below the top bar, so the logo
 * stays visible and clickable.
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
    'w-full flex items-center gap-3 rounded-xl px-2 py-1.5 text-left text-[13px] font-medium transition-colors cursor-pointer',
    active ? 'bg-white/10 text-white' : 'text-white/65 hover:bg-white/[0.06] hover:text-white',
  );

const iconTileClass = (active: boolean) =>
  cn(
    'flex h-8 w-8 shrink-0 items-center justify-center rounded-lg transition-colors',
    active ? 'bg-white/15 text-white' : 'bg-white/[0.06] text-white/70',
  );

const ItemIcon = ({ name, active }: { name: IconName; active: boolean }) => {
  const Icon = ICONS[name];
  return (
    <span className={iconTileClass(active)}>
      <Icon className="h-4 w-4" strokeWidth={1.9} aria-hidden="true" />
    </span>
  );
};

const SectionTitle = ({ children }: { children: string }) => (
  <p className="px-2 pb-1 pt-3 text-[10px] font-bold uppercase tracking-[0.12em] text-white/35">
    {children}
  </p>
);

export const CardSidebar = ({ open, onOpenChange, sections }: CardSidebarProps) => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  // Escape closes the card, which is the usual dismiss gesture for a panel.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onOpenChange(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onOpenChange]);

  const runItem = (item: SidebarItem) => {
    if (item.to) navigate(item.to);
    item.onSelect?.();
    onOpenChange(false);
  };

  const handleSignOut = () => {
    logout();
    onOpenChange(false);
    navigate('/login');
  };

  return (
    <>
      {/* Backdrop only on small screens, so the card is easy to dismiss. */}
      {open && (
        <div
          className="fixed inset-0 z-30 bg-black/30 md:hidden"
          onClick={() => onOpenChange(false)}
          aria-hidden="true"
        />
      )}

      <aside
        aria-label="Workspace"
        aria-hidden={!open}
        inert={!open}
        className={cn(
          'fixed left-3 top-20 bottom-28 z-40 flex w-[264px] max-w-[calc(100vw-24px)] flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#1e1e1f]/95 shadow-2xl backdrop-blur-xl transition-[transform,opacity] duration-300 ease-out motion-reduce:transition-none',
          open
            ? 'translate-x-0 opacity-100'
            : '-translate-x-[calc(100%+24px)] opacity-0',
        )}
      >
        <div className="flex shrink-0 items-center justify-between px-3 pt-3">
          <span className="text-sm font-semibold text-white">Workspace</span>
          <button
            type="button"
            onClick={() => onOpenChange(false)}
            aria-label="Close workspace"
            className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg text-white/50 transition-colors hover:bg-white/10 hover:text-white"
          >
            <ICONS.close className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-2 pb-3 [scrollbar-width:thin]">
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
                <button type="button" className={itemClass(false)}>
                  <ItemIcon name="feedback" active={false} />
                  <span className="flex-1 truncate">Send feedback</span>
                </button>
              </ReportBugDialog>
            </li>
            {user?.role === 'admin' && (
              <li>
                <button
                  type="button"
                  className={itemClass(false)}
                  onClick={() => {
                    navigate('/admin');
                    onOpenChange(false);
                  }}
                >
                  <ItemIcon name="admin" active={false} />
                  <span className="flex-1 truncate">Admin panel</span>
                </button>
              </li>
            )}
            <li>
              <button type="button" onClick={handleSignOut} className={cn(itemClass(false), 'hover:text-rose-300')}>
                <ItemIcon name="signOut" active={false} />
                <span className="flex-1 truncate">Sign out</span>
              </button>
            </li>
          </ul>
        </nav>
      </aside>
    </>
  );
};
