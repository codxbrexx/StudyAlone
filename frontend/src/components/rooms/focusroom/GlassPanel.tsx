import React from 'react';
import type { LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

interface GlassPanelProps {
  title: string;
  icon?: LucideIcon;
  /** Compact metadata beside the title, e.g. "0/13" or a lock indicator. */
  meta?: React.ReactNode;
  /** Right-aligned header control, e.g. the overflow "⋯" button. */
  action?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
  /** Body is a scroll container by default. Pass overrides here (merged via tailwind-merge). */
  bodyClassName?: string;
}

/**
 * The shared translucent surface for every Focus Room panel — Timer, Tasks, Chat and the
 * participant drawer.
 *
 * The specification is explicit that these must not diverge: "Timer, tasks and chat must
 * share border, radius, shadow, padding rules, typography scale, hover language. Only
 * their content and controls should differ." Routing all of them through one component is
 * what enforces that. Do not add ad-hoc panel styling elsewhere.
 *
 * Header layout follows FOCUSROOM_DESIGN_SYSTEM.md §Panel Headers:
 * `[icon optional] title [meta]  …  [action]`, 44–52px tall.
 */
export const GlassPanel: React.FC<GlassPanelProps> = ({
  title,
  icon: Icon,
  meta,
  action,
  children,
  className = '',
  bodyClassName = '',
}) => {
  return (
    <section
      className={cn(
        'focusroom-glass rounded-(--fr-radius-lg) overflow-hidden flex flex-col',
        className
      )}
      aria-label={title}
    >
      <header className="h-12 shrink-0 px-4 flex items-center justify-between gap-2 border-b border-(--fr-border)">
        <div className="flex items-center gap-2 min-w-0">
          {Icon && (
            <Icon
              className="w-4 h-4 shrink-0 text-(--fr-text-secondary)"
              aria-hidden="true"
            />
          )}
          <h2 className="text-[13px] font-semibold tracking-tight text-(--fr-text) truncate">
            {title}
          </h2>
          {meta && (
            <span className="text-[11px] font-medium shrink-0 text-(--fr-text-muted)">
              {meta}
            </span>
          )}
        </div>
        {action && <div className="shrink-0 flex items-center">{action}</div>}
      </header>

      <div className={cn('flex-1 min-h-0 overflow-y-auto custom-scrollbar', bodyClassName)}>
        {children}
      </div>
    </section>
  );
};

/**
 * The panel-header overflow / settings control. Icon-only, so it always carries a label
 * for screen readers and a visible focus ring from `.focusroom-scope :focus-visible`.
 */
export const PanelHeaderButton: React.FC<{
  icon: LucideIcon;
  label: string;
  onClick?: () => void;
}> = ({ icon: Icon, label, onClick }) => (
  <button
    type="button"
    onClick={onClick}
    title={label}
    aria-label={label}
    className="w-7 h-7 inline-flex items-center justify-center rounded-[8px] text-(--fr-text-secondary) hover:text-(--fr-text) hover:bg-white/8 transition-colors duration-(--fr-hover) cursor-pointer"
  >
    <Icon className="w-4 h-4" aria-hidden="true" />
  </button>
);
