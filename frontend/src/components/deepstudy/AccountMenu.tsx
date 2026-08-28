import React, { useEffect, useRef } from 'react';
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
  onLogout?: () => void;
}

export const AccountMenu: React.FC<AccountMenuProps> = ({
  isOpen,
  onClose,
  userName = 'Md Mozammil Ali',
  onOpenProfile,
  onOpenFriends,
  onOpenSettings,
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
      onClick: () => alert('Upgrade to Plus clicked!'),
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
      label: 'Find study room',
      icon: <Search className="w-4 h-4" />,
      isExternal: false,
      onClick: () => alert('Find study room clicked!'),
    },
    {
      label: 'App settings',
      icon: <Settings className="w-4 h-4" />,
      isExternal: false,
      onClick: () => {
        if (onOpenSettings) onOpenSettings();
        onClose();
      },
    },
    {
      label: 'Manage friends',
      icon: <Users className="w-4 h-4" />,
      isExternal: false,
      onClick: () => {
        if (onOpenFriends) onOpenFriends();
        onClose();
      },
    },
    {
      label: 'Discord',
      icon: <MessageSquare className="w-4 h-4" />,
      isExternal: true,
      onClick: () => window.open('https://discord.gg', '_blank'),
    },
    {
      label: 'Chrome extension',
      icon: <Globe className="w-4 h-4" />,
      isExternal: true,
      onClick: () => window.open('https://chrome.google.com', '_blank'),
    },
    {
      label: 'Notion pomodoro timer',
      icon: <CheckSquare className="w-4 h-4" />,
      isExternal: true,
      onClick: () => window.open('https://notion.so', '_blank'),
    },
    {
      label: 'Our apps',
      icon: <Grid className="w-4 h-4" />,
      isExternal: false,
      onClick: () => alert('Our apps clicked!'),
    },
    {
      label: 'Logout',
      icon: <LogOut className="w-4 h-4 text-red-400" />,
      isExternal: true,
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
