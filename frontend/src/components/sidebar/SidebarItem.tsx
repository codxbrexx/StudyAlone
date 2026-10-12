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
        <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-5 bg-gradient-to-b from-indigo-400 to-indigo-600 rounded-r-full shadow-[0_0_10px_rgba(99,102,241,0.9)]" />
      )}

      <div className="relative z-10 flex items-center justify-center shrink-0 w-8 h-8">
        <Icon
          className={cn(
            'w-[18px] h-[18px] transition-all duration-200',
            isActive
              ? 'text-indigo-400 scale-105'
              : 'text-[#8E97AF] group-hover:text-white group-hover:scale-105'
          )}
          strokeWidth={isActive ? 2.2 : 1.8}
        />
        {!isOpen && item.badge !== undefined && (
          <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-indigo-500 ring-2 ring-[#161618] shadow-[0_0_8px_rgba(99,102,241,0.9)] animate-pulse" />
        )}
      </div>

      {isOpen && (
        <span
          className={cn(
            'relative z-10 text-[13px] tracking-tight truncate font-sans transition-colors duration-150',
            isActive
              ? 'text-white font-semibold'
              : 'text-[#9AA3BA] group-hover:text-white font-medium'
          )}
        >
          {item.label}
        </span>
      )}

      {isOpen && item.badge !== undefined && (
        <span className="ml-auto text-[10px] font-bold px-2 py-0.5 rounded-full bg-indigo-500/15 text-indigo-300 border border-indigo-500/30 shadow-[0_0_10px_rgba(99,102,241,0.15)] shrink-0">
          {item.badge}
        </span>
      )}
    </>
  );

  const buttonClasses = (isActive: boolean) =>
    cn(
      'relative flex items-center gap-3 px-3 py-2 rounded-xl transition-all duration-200 group overflow-hidden font-sans select-none cursor-pointer text-left',
      !isOpen ? 'justify-center px-0 w-10 h-10 mx-auto' : 'w-full',
      isActive
        ? 'bg-gradient-to-r from-indigo-500/15 via-indigo-500/[0.08] to-transparent text-white border border-indigo-500/20 shadow-[0_2px_12px_rgba(99,102,241,0.08)]'
        : 'text-[#9AA3BA] hover:text-white hover:bg-white/[0.06] border border-transparent'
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
      <Tooltip delayDuration={100}>
        <TooltipTrigger asChild>
          {element}
        </TooltipTrigger>
        <TooltipContent
          side="right"
          className="bg-[#14151a] text-white border border-white/10 text-xs font-semibold py-1.5 px-3 rounded-lg shadow-2xl z-50 backdrop-blur-md flex items-center gap-2"
        >
          <span>{item.label}</span>
          {item.badge !== undefined && (
            <span className="text-[10px] bg-indigo-500/30 text-indigo-300 border border-indigo-500/40 px-1.5 py-0.2 rounded-full font-bold">
              {item.badge}
            </span>
          )}
        </TooltipContent>
      </Tooltip>
    );
  }

  return element;
};
