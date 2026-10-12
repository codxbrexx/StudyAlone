import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Timer,
  DoorOpen,
  CheckSquare2,
  BrainCircuit,
  LayoutGrid,
  School,
  Trophy,
  StickyNote,
  BookHeart,
  LineChart,
  Headphones,
  SlidersHorizontal,
  MessageCircleMore,
  X,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { motion, AnimatePresence } from 'framer-motion';
import { useState } from 'react';
import { ReportBugDialog } from '@/components/ReportBugDialog';
import { ChatPanel } from '@/components/deepstudy/ChatPanel';

// ── 4 pinned + More ──────────────────────────────────────────────────────────
const PINNED = [
  { path: '/dashboard', label: 'Focus',   icon: Timer        },
  { path: '/rooms',     label: 'Rooms',   icon: DoorOpen     },
  { path: '/tasks',     label: 'Tasks',   icon: CheckSquare2 },
  { path: '/study',     label: 'Study AI',icon: BrainCircuit },
];

// ── More sheet items ─────────────────────────────────────────────────────────
const MORE_ITEMS = [
  { path: '#chat',        label: 'Friends Chat', icon: MessageCircleMore, color: '#c084fc', bg: '#231138', isChat: true },
  { path: '/hubs',        label: 'Groups',       icon: School,           color: '#38bdf8', bg: '#0c2035' },
  { path: '/leaderboard', label: 'Leaderboard',  icon: Trophy,           color: '#fbbf24', bg: '#211a06' },
  { path: '/notes',       label: 'Notes',        icon: StickyNote,       color: '#2dd4bf', bg: '#051c1a' },
  { path: '/journal',     label: 'Journal',      icon: BookHeart,        color: '#fb923c', bg: '#1f1007' },
  { path: '/analytics',   label: 'Analytics',    icon: LineChart,        color: '#22d3ee', bg: '#061b1e' },
  { path: '/spotify',     label: 'Music',        icon: Headphones,       color: '#4ade80', bg: '#071a0c' },
  { path: '/settings',    label: 'Settings',     icon: SlidersHorizontal,color: '#94a3b8', bg: '#141820' },
];

export const BottomMobileNav = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [moreOpen, setMoreOpen] = useState(false);
  const [isChatOpen, setIsChatOpen] = useState(false);

  return (
    <>
      {/* ── Bottom Bar ──────────────────────────────────────────── */}
      <nav className="fixed bottom-0 left-0 right-0 z-50 lg:hidden">
        <div
          className="border-t shadow-[0_-4px_24px_rgba(0,0,0,0.7)]"
          style={{ background: '#101011', borderColor: 'rgba(255,255,255,0.07)' }}
        >
          <div className="grid grid-cols-5 h-[60px] px-2">

            {PINNED.map((item) => {
              const isActive = location.pathname === item.path || location.pathname.startsWith(item.path + '/');
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  onClick={() => setMoreOpen(false)}
                  className="relative flex flex-col items-center justify-center gap-[3px] active:scale-90 transition-all duration-150"
                >
                  {/* Active top pill */}
                  {isActive && (
                    <motion.span
                      layoutId="bnav-pill"
                      className="absolute top-0 w-8 h-[2.5px] rounded-full"
                      style={{ background: '#818cf8' }}
                      transition={{ type: 'spring', stiffness: 500, damping: 36 }}
                    />
                  )}

                  {/* Icon container */}
                  <div
                    className={`w-8 h-8 rounded-xl flex items-center justify-center transition-all ${
                      isActive ? 'bg-indigo-500/15' : ''
                    }`}
                  >
                    <item.icon
                      className={cn(
                        'w-[18px] h-[18px] transition-all duration-200',
                        isActive ? 'text-indigo-400' : 'text-white/40'
                      )}
                      strokeWidth={isActive ? 2.2 : 1.7}
                    />
                  </div>

                  <span
                    className={cn(
                      'text-[9px] font-semibold tracking-tight leading-none',
                      isActive ? 'text-indigo-400' : 'text-white/30'
                    )}
                  >
                    {item.label}
                  </span>
                </Link>
              );
            })}

            {/* ── More ── */}
            <button
              onClick={() => setMoreOpen((v) => !v)}
              className="relative flex flex-col items-center justify-center gap-[3px] active:scale-90 transition-all duration-150 cursor-pointer"
            >
              {moreOpen && (
                <motion.span
                  layoutId="bnav-pill"
                  className="absolute top-0 w-8 h-[2.5px] rounded-full"
                  style={{ background: '#818cf8' }}
                  transition={{ type: 'spring', stiffness: 500, damping: 36 }}
                />
              )}
              <div
                className={`w-8 h-8 rounded-xl flex items-center justify-center transition-all ${
                  moreOpen ? 'bg-indigo-500/15' : ''
                }`}
              >
                <LayoutGrid
                  className={cn('w-[18px] h-[18px] transition-all', moreOpen ? 'text-indigo-400' : 'text-white/40')}
                  strokeWidth={moreOpen ? 2.2 : 1.7}
                />
              </div>
              <span className={cn('text-[9px] font-semibold tracking-tight leading-none', moreOpen ? 'text-indigo-400' : 'text-white/30')}>
                More
              </span>
            </button>

          </div>
        </div>
      </nav>

      {/* ── More Sheet ──────────────────────────────────────────── */}
      <AnimatePresence>
        {moreOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              key="backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18 }}
              className="fixed inset-0 z-[48] lg:hidden"
              style={{ background: 'rgba(0,0,0,0.72)' }}
              onClick={() => setMoreOpen(false)}
            />

            {/* Sheet */}
            <motion.div
              key="sheet"
              initial={{ y: 24, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 24, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 420, damping: 34 }}
              className="fixed bottom-[60px] left-3 right-3 z-[49] lg:hidden rounded-3xl overflow-hidden"
              style={{
                background: '#18181a',
                border: '1px solid rgba(255,255,255,0.09)',
                boxShadow: '0 -8px 48px rgba(0,0,0,0.7), 0 0 0 1px rgba(255,255,255,0.04)',
              }}
            >
              {/* ── Header ── */}
              <div
                className="flex items-center justify-between px-5 pt-4 pb-3"
                style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}
              >
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.14em]" style={{ color: 'rgba(255,255,255,0.3)' }}>
                    Navigation
                  </p>
                  <p className="text-[14px] font-bold text-white mt-0.5">All Pages</p>
                </div>
                <button
                  onClick={() => setMoreOpen(false)}
                  className="w-8 h-8 rounded-xl flex items-center justify-center cursor-pointer transition-all active:scale-90"
                  style={{ background: 'rgba(255,255,255,0.07)', color: 'rgba(255,255,255,0.5)' }}
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* ── Grid ── */}
              <div className="grid grid-cols-4 gap-2 px-4 py-4">
                {MORE_ITEMS.map((item) => {
                  const Icon = item.icon;
                  const isActive = location.pathname === item.path;
                  return (
                    <button
                      key={item.path}
                      onClick={() => {
                        if ((item as any).isChat) {
                          setIsChatOpen(true);
                          setMoreOpen(false);
                          return;
                        }
                        navigate(item.path);
                        setMoreOpen(false);
                      }}
                      className="flex flex-col items-center gap-2 py-3 px-1 rounded-2xl cursor-pointer transition-all active:scale-90"
                      style={{
                        background: isActive ? item.bg : 'rgba(255,255,255,0.04)',
                        border: isActive ? `1px solid ${item.color}25` : '1px solid transparent',
                      }}
                    >
                      <div
                        className="w-10 h-10 rounded-2xl flex items-center justify-center"
                        style={{ background: item.bg, border: `1px solid ${item.color}20` }}
                      >
                        <Icon className="w-[18px] h-[18px]" style={{ color: item.color }} strokeWidth={1.8} />
                      </div>
                      <span
                        className="text-[10.5px] font-semibold leading-none"
                        style={{ color: isActive ? '#fff' : 'rgba(255,255,255,0.55)' }}
                      >
                        {item.label}
                      </span>
                    </button>
                  );
                })}

                {/* Feedback */}
                <ReportBugDialog>
                  <button
                    type="button"
                    onClick={() => setMoreOpen(false)}
                    className="flex flex-col items-center gap-2 py-3 px-1 rounded-2xl cursor-pointer transition-all active:scale-90"
                    style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid transparent' }}
                  >
                    <div
                      className="w-10 h-10 rounded-2xl flex items-center justify-center"
                      style={{ background: '#141820', border: '1px solid rgba(148,163,184,0.15)' }}
                    >
                      <MessageCircleMore className="w-[18px] h-[18px]" style={{ color: '#94a3b8' }} strokeWidth={1.8} />
                    </div>
                    <span className="text-[10.5px] font-semibold leading-none" style={{ color: 'rgba(255,255,255,0.55)' }}>
                      Feedback
                    </span>
                  </button>
                </ReportBugDialog>
              </div>

              {/* Safe area spacer */}
              <div className="h-3" />
            </motion.div>
          </>
        )}
      </AnimatePresence>
      <ChatPanel isOpen={isChatOpen} onClose={() => setIsChatOpen(false)} />
    </>
  );
};
