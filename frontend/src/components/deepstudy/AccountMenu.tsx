import React, { useEffect, useRef } from 'react';
import { toast } from 'sonner';
import {
  X,
  Crown,
  User,
  Search,
  Settings,
  Users,
  MessageSquare,
  Globe,
  CheckSquare,
  Grid,
  LogOut,
  ChevronRight,
  ExternalLink,
} from 'lucide-react';

interface AccountMenuProps {
  isOpen: boolean;
  onClose: () => void;
  userName?: string;
  onOpenProfile?: () => void;
  onOpenFriends?: () => void;
  onOpenSettings?: () => void;
  onOpenCalendar?: () => void;
  onLogout?: () => void;
}

export const AccountMenu: React.FC<AccountMenuProps> = ({
  isOpen,
  onClose,
  userName = 'Md Mozammil Ali',
  onOpenProfile,
  onOpenFriends,
  onOpenSettings,
  onOpenCalendar,
  onLogout,
}) => {
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        onClose();
      }
    };
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const menuItems = [
    {
      label: 'Upgrade to Plus',
      icon: <Crown className="w-4 h-4 text-amber-400" />,
      isExternal: false,
      onClick: () => {
        toast.info('DeepStudy Plus is active for your account! Enjoy unlimited focus features.');
        onClose();
      },
    },
    {
      label: 'Public profile',
      icon: <User className="w-4 h-4" />,
      isExternal: false,
      onClick: () => {
        if (onOpenProfile) onOpenProfile();
        onClose();
      },
    },
    {
      label: 'Focus Calendar',
      icon: <CheckSquare className="w-4 h-4 text-emerald-400" />,
      isExternal: false,
      onClick: () => {
        if (onOpenCalendar) onOpenCalendar();
        else window.location.href = '/calendar';
        onClose();
      },
    },
    {
      label: 'Study AI Assistant',
      icon: <Grid className="w-4 h-4 text-purple-400" />,
      isExternal: false,
      onClick: () => {
        window.location.href = '/study';
        onClose();
      },
    },
    {
      label: 'Find study room',
      icon: <Search className="w-4 h-4 text-blue-400" />,
      isExternal: false,
      onClick: () => {
        window.location.href = '/rooms';
        onClose();
      },
    },
    {
      label: 'Tasks & Todo',
      icon: <CheckSquare className="w-4 h-4 text-indigo-400" />,
      isExternal: false,
      onClick: () => {
        window.location.href = '/tasks';
        onClose();
      },
    },
    {
      label: 'Shift Clock In / Out',
      icon: <Globe className="w-4 h-4 text-rose-400" />,
      isExternal: false,
      onClick: () => {
        window.location.href = '/clock';
        onClose();
      },
    },
    {
      label: 'App settings',
      icon: <Settings className="w-4 h-4" />,
      isExternal: false,
      onClick: () => {
        if (onOpenSettings) onOpenSettings();
        else window.location.href = '/settings';
        onClose();
      },
    },
    {
      label: 'Manage friends',
      icon: <Users className="w-4 h-4 text-emerald-300" />,
      isExternal: false,
      onClick: () => {
        if (onOpenFriends) onOpenFriends();
        onClose();
      },
    },
    {
      label: 'Discord Community',
      icon: <MessageSquare className="w-4 h-4 text-[#5865F2]" />,
      isExternal: true,
      onClick: () => window.open('https://discord.gg', '_blank'),
    },
    {
      label: 'Chrome extension',
      icon: <Globe className="w-4 h-4 text-amber-300" />,
      isExternal: true,
      onClick: () => window.open('https://chrome.google.com', '_blank'),
    },
    {
      label: 'Notion pomodoro timer',
      icon: <ExternalLink className="w-4 h-4 text-slate-300" />,
      isExternal: true,
      onClick: () => window.open('https://notion.so', '_blank'),
    },
    {
      label: 'Logout',
      icon: <LogOut className="w-4 h-4 text-red-400" />,
      isExternal: false,
      onClick: () => {
        if (onLogout) onLogout();
        onClose();
      },
    },
  ];

  return (
    <div
      ref={menuRef}
      className="absolute top-16 right-6 z-50 w-72 bg-[#0b0b0d] border border-white/10 rounded-2xl shadow-2xl overflow-hidden text-white font-sans backdrop-blur-xl"
    >
      {/* Menu Header */}
      <div className="flex items-center justify-between px-5 py-4 border-b border-white/10">
        <span className="font-bold text-sm text-white truncate">{userName}</span>
        <button
          onClick={onClose}
          className="text-white/50 hover:text-white transition-colors p-1 rounded-md"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Menu List */}
      <div className="py-2">
        {menuItems.map((item, idx) => (
          <button
            key={idx}
            onClick={item.onClick}
            className="w-full flex items-center justify-between px-5 py-2.5 text-xs font-semibold hover:bg-white/10 transition-colors text-white/90 hover:text-white border-b border-white/5 last:border-0"
          >
            <div className="flex items-center gap-3">
              {item.icon}
              <span>{item.label}</span>
            </div>
            {item.isExternal ? (
              <ExternalLink className="w-3.5 h-3.5 text-white/40" />
            ) : (
              <ChevronRight className="w-3.5 h-3.5 text-white/40" />
            )}
          </button>
        ))}
      </div>
    </div>
  );
};
