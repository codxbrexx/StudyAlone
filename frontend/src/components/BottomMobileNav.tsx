import { Link, useLocation } from 'react-router-dom';
import { LayoutDashboard, Timer, ListTodo, Calendar, Settings, BarChart2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { motion } from 'framer-motion';

export const BottomMobileNav = () => {
  const location = useLocation();

  const NAV_ITEMS = [
    { path: '/dashboard', label: 'Home', icon: LayoutDashboard },
    { path: '/tasks', label: 'Tasks', icon: ListTodo },
    { path: '/pomodoro', label: 'Focus', icon: Timer },
    { path: '/analytics', label: 'Analysis', icon: BarChart2 },
    { path: '/calendar', label: 'Calendar', icon: Calendar },
    { path: '/settings', label: 'Settings', icon: Settings },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 bg-[#0a0a0c]/90 backdrop-blur-2xl border-t border-white/10 lg:hidden pb-safe shadow-[0_-8px_24px_rgba(0,0,0,0.6)]">
      <div className="grid grid-cols-6 h-[60px] w-full px-1">
        {NAV_ITEMS.map((item) => {
          const isActive = location.pathname === item.path;
          return (
            <Link
              key={item.path}
              to={item.path}
              aria-current={isActive ? 'page' : undefined}
              className="relative flex flex-col items-center justify-center flex-1 h-full min-w-0 active:scale-95 transition-transform"
            >
              {/* Active Indicator Backdrop */}
              {isActive && (
                <motion.div
                  layoutId="bottomNavIndicator"
                  className="absolute inset-x-1 top-1.5 bottom-1.5 bg-gradient-to-tr from-[#6E36E4] to-[#9E65FF] rounded-xl shadow-[0_4px_14px_rgba(110,54,228,0.4)] border border-purple-400/20"
                  initial={{ opacity: 0, scale: 0.85 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{
                    type: 'spring',
                    stiffness: 400,
                    damping: 30,
                  }}
                />
              )}

              <div
                className={cn(
                  'relative z-10 flex flex-col items-center gap-0.5 transition-colors duration-200',
                  isActive ? 'text-white font-bold' : 'text-white/40 hover:text-white/70'
                )}
              >
                <item.icon
                  className={cn(
                    'w-4 h-4 transition-transform duration-300',
                    isActive && 'scale-110 -translate-y-0.5'
                  )}
                  strokeWidth={isActive ? 2.5 : 2}
                />
                <span className="text-[9px] font-bold tracking-tight truncate max-w-full text-center px-0.5">
                  {item.label}
                </span>
              </div>
            </Link>
          );
        })}
      </div>
    </nav>
  );
};
