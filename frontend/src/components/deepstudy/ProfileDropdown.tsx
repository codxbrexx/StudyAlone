import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  Sparkles,
  User,
  MessageSquare,
  Settings,
  Users,
  ExternalLink,
  ChevronRight,
  LogOut,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { toast } from 'sonner';

interface ProfileDropdownProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenFocusRooms?: () => void;
}

export const ProfileDropdown: React.FC<ProfileDropdownProps> = ({
  isOpen,
  onClose,
  onOpenFocusRooms,
}) => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  if (!isOpen) return null;

  const displayName = user?.name || 'Md Mozammil Ali';

  const handleLogout = () => {
    logout();
    onClose();
    toast.info('Logged out successfully');
    navigate('/login');
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: 10, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 10, scale: 0.95 }}
        transition={{ duration: 0.15, ease: 'easeOut' }}
        className="absolute top-12 right-0 z-50 w-72 bg-black/45 border border-white/10 rounded-xl p-3 shadow-xl text-white font-sans text-xs select-none space-y-1.5"
      >
        {/* Header with Name and Close button */}
        <div className="flex items-center justify-between px-3 py-2 border-b border-white/10 mb-1">
          <span className="font-bold text-sm text-white truncate max-w-[200px]">
            {displayName}
          </span>
          <button
            onClick={onClose}
            className="text-neutral-400 hover:text-white transition-colors p-1 rounded-lg hover:bg-white/10 cursor-pointer"
            title="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Menu Items */}
        <div className="space-y-0.5">
          {/* Upgrade to Plus */}
          <button
            onClick={() => {
              toast.success('Plus membership features coming soon!');
              onClose();
            }}
            className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-neutral-200 hover:text-white hover:bg-white/10 transition-colors cursor-pointer group"
          >
            <div className="flex items-center gap-2.5">
              <Sparkles className="w-4 h-4 text-neutral-400 group-hover:text-white/80 transition-colors" />
              <span className="font-medium">Upgrade to Plus</span>
            </div>
            <ChevronRight className="w-3.5 h-3.5 text-neutral-500 group-hover:text-white" />
          </button>

          {/* Public Profile */}
          <button
            onClick={() => {
              navigate('/profile');
              onClose();
            }}
            className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-neutral-200 hover:text-white hover:bg-white/10 transition-colors cursor-pointer group"
          >
            <div className="flex items-center gap-2.5">
              <User className="w-4 h-4 text-neutral-400 group-hover:text-white/80 transition-colors" />
              <span className="font-medium">Public profile</span>
            </div>
            <ChevronRight className="w-3.5 h-3.5 text-neutral-500 group-hover:text-white" />
          </button>

          {/* Find Study Room */}
          <button
            onClick={() => {
              onClose();
              if (onOpenFocusRooms) {
                onOpenFocusRooms();
              } else {
                navigate('/rooms');
              }
            }}
            className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-neutral-200 hover:text-white hover:bg-white/10 transition-colors cursor-pointer group"
          >
            <div className="flex items-center gap-2.5">
              <MessageSquare className="w-4 h-4 text-neutral-400 group-hover:text-white/80 transition-colors" />
              <span className="font-medium">Find study room</span>
            </div>
            <ChevronRight className="w-3.5 h-3.5 text-neutral-500 group-hover:text-white" />
          </button>

          {/* App Settings */}
          <button
            onClick={() => {
              navigate('/settings');
              onClose();
            }}
            className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-neutral-200 hover:text-white hover:bg-white/10 transition-colors cursor-pointer group"
          >
            <div className="flex items-center gap-2.5">
              <Settings className="w-4 h-4 text-neutral-400 group-hover:text-white/80 transition-colors" />
              <span className="font-medium">App settings</span>
            </div>
            <ChevronRight className="w-3.5 h-3.5 text-neutral-500 group-hover:text-white" />
          </button>

          {/* Manage Friends */}
          <button
            onClick={() => {
              toast.info('Friends management opened');
              onClose();
            }}
            className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-neutral-200 hover:text-white hover:bg-white/10 transition-colors cursor-pointer group"
          >
            <div className="flex items-center gap-2.5">
              <Users className="w-4 h-4 text-neutral-400 group-hover:text-white/80 transition-colors" />
              <span className="font-medium">Manage friends</span>
            </div>
            <ChevronRight className="w-3.5 h-3.5 text-neutral-500 group-hover:text-white" />
          </button>

          <div className="my-1 border-t border-white/10" />

          {/* Discord */}
          <a
            href="https://discord.gg"
            target="_blank"
            rel="noopener noreferrer"
            onClick={onClose}
            className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-neutral-200 hover:text-white hover:bg-white/10 transition-colors cursor-pointer group"
          >
            <div className="flex items-center gap-2.5">
              <MessageSquare className="w-4 h-4 text-neutral-400 group-hover:text-white/80 transition-colors" />
              <span className="font-medium">Discord</span>
            </div>
            <ExternalLink className="w-3.5 h-3.5 text-neutral-500 group-hover:text-white" />
          </a>

          <div className="my-1 border-t border-white/10" />

          {/* Logout */}
          <button
            onClick={handleLogout}
            className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-rose-400 hover:bg-rose-500/10 transition-colors cursor-pointer group"
          >
            <div className="flex items-center gap-2.5">
              <LogOut className="w-4 h-4 text-rose-400" />
              <span className="font-semibold">Logout</span>
            </div>
            <ExternalLink className="w-3.5 h-3.5 text-rose-400/70 group-hover:text-rose-400" />
          </button>
        </div>
      </motion.div>
    </AnimatePresence>
  );
};
