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
  Grid,
  LogOut,
  ChevronRight,
  ExternalLink,
  Puzzle,
  FileText,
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

  const section1 = [
    {
      label: 'Upgrade to Plus',
      icon: <Crown className="w-4 h-4 text-white/80" />,
      isExternal: false,
      onClick: () => {
        toast.info('DeepStudy Plus is active for your account!');
        onClose();
      },
    },
    {
      label: 'Public profile',
      icon: <User className="w-4 h-4 text-white/80" />,
      isExternal: false,
      onClick: () => {
        if (onOpenProfile) onOpenProfile();
        onClose();
      },
    },
    {
      label: 'Find study room',
      icon: <Search className="w-4 h-4 text-white/80" />,
      isExternal: false,
      onClick: () => {
        window.location.href = '/rooms';
        onClose();
      },
    },
    {
      label: 'App settings',
      icon: <Settings className="w-4 h-4 text-white/80" />,
      isExternal: false,
      onClick: () => {
        if (onOpenSettings) onOpenSettings();
        else window.location.href = '/settings';
        onClose();
      },
    },
    {
      label: 'Manage friends',
      icon: <Users className="w-4 h-4 text-white/80" />,
      isExternal: false,
      onClick: () => {
        if (onOpenFriends) onOpenFriends();
        onClose();
      },
    },
  ];

  const section2 = [
    {
      label: 'Discord',
      icon: <MessageSquare className="w-4 h-4 text-white/80" />,
      isExternal: true,
      onClick: () => window.open('https://discord.gg', '_blank'),
    },
    {
      label: 'Chrome extension',
      icon: <Puzzle className="w-4 h-4 text-white/80" />,
      isExternal: true,
      onClick: () => window.open('https://chrome.google.com', '_blank'),
    },
    {
      label: 'Notion pomodoro timer',
      icon: <FileText className="w-4 h-4 text-white/80" />,
      isExternal: true,
      onClick: () => window.open('https://notion.so', '_blank'),
    },
    {
      label: 'Our apps',
      icon: <Grid className="w-4 h-4 text-white/80" />,
      isExternal: false,
      onClick: () => {
        toast.info('Explore all DeepStudy productivity apps!');
        onClose();
      },
    },
  ];

  const section3 = [
    {
      label: 'Logout',
      icon: <LogOut className="w-4 h-4 text-white/80" />,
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
      className="fixed top-16 right-6 z-50 w-72 bg-[#1c2227]/95 backdrop-blur-xl border border-white/10 rounded-2xl shadow-2xl overflow-hidden text-white font-sans select-none"
      className="fixed top-16 right-6 z-50 w-72 bg-[#0c0e14]/35 backdrop-blur-2xl border border-white/20 rounded-2xl shadow-2xl overflow-hidden text-white font-sans select-none"
    >
      {/* Menu Header */}
      <div className="flex items-center justify-between px-4 py-3.5 border-b border-white/10">
        <span className="font-bold text-sm text-white truncate">{userName}</span>
        <button
          onClick={onClose}
          className="text-white/50 hover:text-white transition-colors p-1 rounded-md cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Section 1 */}
      <div className="py-1">
        {section1.map((item, idx) => (
          <button
            key={idx}
            onClick={item.onClick}
            className="w-full flex items-center justify-between px-4 py-2.5 text-xs font-medium hover:bg-white/10 transition-colors text-white/90 hover:text-white cursor-pointer"
          >
            <div className="flex items-center gap-3">
              {item.icon}
              <span>{item.label}</span>
            </div>
            <ChevronRight className="w-3.5 h-3.5 text-white/40" />
          </button>
        ))}
      </div>

      {/* Section Divider 1 */}
      <div className="border-t border-white/10" />

      {/* Section 2 */}
      <div className="py-1">
        {section2.map((item, idx) => (
          <button
            key={idx}
            onClick={item.onClick}
            className="w-full flex items-center justify-between px-4 py-2.5 text-xs font-medium hover:bg-white/10 transition-colors text-white/90 hover:text-white cursor-pointer"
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

      {/* Section Divider 2 */}
      <div className="border-t border-white/10" />

      {/* Section 3 (Logout) */}
      <div className="py-1">
        {section3.map((item, idx) => (
          <button
            key={idx}
            onClick={item.onClick}
            className="w-full flex items-center justify-between px-4 py-2.5 text-xs font-medium hover:bg-white/10 transition-colors text-white/90 hover:text-white cursor-pointer"
          >
            <div className="flex items-center gap-3">
              {item.icon}
              <span>{item.label}</span>
            </div>
            <ExternalLink className="w-3.5 h-3.5 text-white/40" />
          </button>
        ))}
      </div>
    </div>
  );
};
