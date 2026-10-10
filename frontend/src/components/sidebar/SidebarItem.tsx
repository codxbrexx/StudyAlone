import { NavLink } from 'react-router-dom';
import { cn } from '@/lib/utils';
import { type LucideIcon } from 'lucide-react';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';

export interface SidebarItemData {
  path?: string;
  label: string;
  icon: LucideIcon;
  badge?: string | number;
  onClick?: () => void;
}

interface SidebarItemProps {
  item: SidebarItemData;
  isOpen: boolean;
  onClick?: () => void;
}

export const SidebarItem = ({ item, isOpen, onClick }: SidebarItemProps) => {
  const Icon = item.icon;

  const renderContent = (isActive: boolean) => (
    <>
      {isActive && (
        <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-4 bg-indigo-500 rounded-r-full shadow-[0_0_8px_rgba(99,102,241,0.8)]" />
      )}

      <div className="relative z-10 flex items-center justify-center shrink-0 w-8 h-8">
        <Icon
          className={cn(
            'w-[18px] h-[18px] transition-colors duration-150',
            isActive
              ? 'text-indigo-400'
              : 'text-[#6F7993] group-hover:text-slate-200'
          )}
          strokeWidth={isActive ? 2.2 : 1.8}
        />
      </div>

      {isOpen && (
        <span
          className={cn(
            'relative z-10 text-[13px] tracking-tight truncate font-sans',
            isActive ? 'text-white font-semibold' : 'text-[#8E97AF] group-hover:text-white font-medium'
          )}
        >
          {item.label}
        </span>
      )}

      {isOpen && item.badge !== undefined && (
        <span className="ml-auto text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
          {item.badge}
        </span>
      )}
    </>
  );

  const buttonClasses = (isActive: boolean) =>
    cn(
      'relative flex items-center gap-3 px-3 py-2 rounded-xl transition-all duration-150 group overflow-hidden font-sans select-none cursor-pointer text-left',
      !isOpen ? 'justify-center px-2 w-10 h-10 mx-auto' : 'w-full',
      isActive
        ? 'bg-white/[0.08] text-white'
        : 'text-[#8E97AF] hover:text-white hover:bg-white/[0.05]'
    );

  const element = item.path ? (
    <NavLink
      to={item.path}
      end={item.path === '/dashboard'}
      onClick={(e) => {
        e.stopPropagation();
        onClick?.();
        item.onClick?.();
      }}
      className={({ isActive }) => buttonClasses(isActive)}
    >
      {({ isActive }) => renderContent(isActive)}
    </NavLink>
  ) : (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        onClick?.();
        item.onClick?.();
      }}
      className={buttonClasses(false)}
    >
      {renderContent(false)}
    </button>
  );

  if (!isOpen) {
    return (
      <Tooltip delayDuration={150}>
        <TooltipTrigger asChild>
          {element}
        </TooltipTrigger>
        <TooltipContent
          side="right"
          className="bg-[#181c2b] text-white border border-[#262c3e] text-xs font-medium py-1 px-2.5 shadow-xl z-50"
        >
          {item.label}
        </TooltipContent>
      </Tooltip>
    );
  }

  return element;
};
