import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  Timer,
  ListTodo,
  Users,
  FileText,
  BookMarked,
  BookOpen,
  BarChart2,
  Trophy,
  MessageSquare,
} from 'lucide-react';
import { useRoomStore } from '@/store/useRoomStore';
import { ChatPanel } from '@/components/deepstudy/ChatPanel';

export interface NavItem {
  id: string;
  path: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}

const MAIN_NAV_ITEMS: NavItem[] = [
  { id: 'focus', path: '/dashboard', label: 'Focus', icon: Timer },
  { id: 'tasks', path: '/tasks', label: 'Tasks', icon: ListTodo },
  { id: 'rooms', path: '/rooms', label: 'Rooms', icon: Users },
  { id: 'chat', path: '#chat', label: 'Chat', icon: MessageSquare },
  { id: 'notes', path: '/notes', label: 'Notes', icon: FileText },
  { id: 'journal', path: '/journal', label: 'Journal', icon: BookMarked },
  { id: 'study', path: '/study', label: 'Study AI', icon: BookOpen },
  { id: 'analytics', path: '/analytics', label: 'Analytics', icon: BarChart2 },
  { id: 'leaderboard', path: '/leaderboard', label: 'Ranks', icon: Trophy },
];

interface UniversalBottomNavProps {
  className?: string;
  compact?: boolean;
  isInRoom?: boolean;
}

export const UniversalBottomNav: React.FC<UniversalBottomNavProps> = ({
  className = '',
  compact = false,
  isInRoom = false,
}) => {
  const location = useLocation();
  const navigate = useNavigate();
  const [isChatOpen, setIsChatOpen] = useState(false);
  const activeRoom = useRoomStore((s) => s.activeRoom);

  const isCurrentActive = (item: NavItem) => {
    if (isInRoom && item.id === 'rooms') return true;
    if (item.path === '/dashboard') {
      return location.pathname === '/dashboard' || location.pathname === '/pomodoro';
    }
    return location.pathname.startsWith(item.path);
  };

  return (
    <nav
      aria-label="Bottom Navigation Dock"
      className={`flex items-center gap-1 bg-[#1e1e1f]/95 backdrop-blur-2xl border border-[#343435] rounded-full px-2 py-1.5 shadow-[0_8px_32px_rgba(0,0,0,0.5)] ${className}`}
    >
      {/* Active Room Indicator Pill (if active room exists and not currently in that room) */}
      {activeRoom && !isInRoom && (
        <button
          type="button"
          onClick={() => navigate(`/rooms/${activeRoom._id}`)}
          className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/20 border border-emerald-500/40 text-[11px] font-semibold text-emerald-300 hover:bg-emerald-500/30 transition-all cursor-pointer mr-1 animate-pulse"
          title={`Return to live room: ${activeRoom.name}`}
        >
          <span className="w-2 h-2 rounded-full bg-emerald-400" />
          <span className="truncate max-w-[90px]">In Room</span>
        </button>
      )}

      {/* Main Destination Buttons */}
      {MAIN_NAV_ITEMS.map((item) => {
        const active = item.id === 'chat' ? isChatOpen : isCurrentActive(item);
        const Icon = item.icon;

        return (
          <button
            key={item.id}
            type="button"
            onClick={() => {
              if (item.id === 'chat') {
                setIsChatOpen(true);
              } else {
                navigate(item.path);
              }
            }}
            title={item.label}
            className={`relative flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-full text-xs font-medium transition-all duration-200 cursor-pointer ${
              active
                ? 'bg-white text-black font-semibold shadow-sm'
                : 'text-white/60 hover:text-white hover:bg-white/10'
            }`}
          >
            <Icon className={`w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0 ${active ? 'text-black' : ''}`} />
            {!compact && (
              <span className="hidden md:inline text-[11px] tracking-tight">
                {item.label}
              </span>
            )}
          </button>
        );
      })}
      <ChatPanel isOpen={isChatOpen} onClose={() => setIsChatOpen(false)} />
    </nav>
  );
};
