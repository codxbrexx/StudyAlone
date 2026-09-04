import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  User,
  MessageSquare,
  Settings,
  Users,
  ExternalLink,
  ChevronRight,
  LogOut,
  Sliders,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { toast } from 'sonner';

interface ProfileDropdownProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenFocusRooms?: () => void;
  onOpenRoomSettings?: () => void;
  onOpenOwnProfile?: () => void;
  onOpenSettings?: () => void;
}

export const ProfileDropdown: React.FC<ProfileDropdownProps> = ({
  isOpen,
  onClose,
  onOpenFocusRooms,
  onOpenRoomSettings,
  onOpenOwnProfile,
  onOpenSettings,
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
        className="fixed sm:absolute top-14 right-2 sm:right-0 sm:top-12 z-50 w-[calc(100vw-1rem)] sm:w-80 max-w-xs bg-[#0b0c0e]/95 backdrop-blur-2xl border border-white/15 rounded-2xl p-4 shadow-2xl text-white font-sans text-xs select-none space-y-2"
      >
        {/* Header with Name and Close button */}
        <div className="flex items-center justify-between px-2 pb-2.5 border-b border-white/10">
          <div className="flex flex-col">
            <span className="font-bold text-sm text-white truncate max-w-[210px]">
              {displayName}
            </span>
            <span className="text-[10px] text-white/50 font-medium">DeepStudy Pro Account</span>
          </div>
          <button
            onClick={onClose}
            className="text-white/50 hover:text-white transition-colors p-1.5 rounded-xl hover:bg-white/10 cursor-pointer"
            title="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Menu Items */}
        <div className="space-y-1 pt-1">
          {/* Upgrade to Plus */}
          <button
            onClick={() => {
              toast.success('Plus membership features coming soon!');
              onClose();
            }}
            className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-neutral-200 hover:text-white hover:bg-white/10 transition-colors cursor-pointer group"
          >
            <div className="flex items-center gap-2.5">
              <span className="font-semibold text-white">Upgrade to Plus</span>
            </div>
            <ChevronRight className="w-3.5 h-3.5 text-white/40 group-hover:text-white" />
          </button>

          {/* Public Profile */}
          <button
            onClick={() => {
              if (onOpenOwnProfile) {
                onOpenOwnProfile();
              } else {
                navigate('/profile');
              }
              onClose();
            }}
            className="w-full flex items-center justify-between px-3 py-2 rounded-xl text-white/80 hover:text-white hover:bg-white/10 transition-colors cursor-pointer group"
          >
            <div className="flex items-center gap-2.5">
              <User className="w-4 h-4 text-white/60 group-hover:text-white transition-colors" />
              <span className="font-medium">Public Profile</span>
            </div>
            <ChevronRight className="w-3.5 h-3.5 text-white/40 group-hover:text-white" />
          </button>

          {/* Room / Focus Settings */}
          {onOpenRoomSettings && (
            <button
              onClick={() => {
                onClose();
                onOpenRoomSettings();
              }}
              className="w-full flex items-center justify-between px-3 py-2 rounded-xl text-white/80 hover:text-white hover:bg-white/10 transition-colors cursor-pointer group"
            >
              <div className="flex items-center gap-2.5">
                <Sliders className="w-4 h-4 text-white/60 group-hover:text-white transition-colors" />
                <span className="font-medium">Focus Room Settings</span>
              </div>
              <ChevronRight className="w-3.5 h-3.5 text-white/40 group-hover:text-white" />
            </button>
          )}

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
            className="w-full flex items-center justify-between px-3 py-2 rounded-xl text-white/80 hover:text-white hover:bg-white/10 transition-colors cursor-pointer group"
          >
            <div className="flex items-center gap-2.5">
              <MessageSquare className="w-4 h-4 text-white/60 group-hover:text-white transition-colors" />
              <span className="font-medium">Find Study Room</span>
            </div>
            <ChevronRight className="w-3.5 h-3.5 text-white/40 group-hover:text-white" />
          </button>

          {/* App Settings */}
          <button
            onClick={() => {
              if (onOpenSettings) {
                onOpenSettings();
              } else {
                navigate('/settings');
              }
              onClose();
            }}
            className="w-full flex items-center justify-between px-3 py-2 rounded-xl text-white/80 hover:text-white hover:bg-white/10 transition-colors cursor-pointer group"
          >
            <div className="flex items-center gap-2.5">
              <Settings className="w-4 h-4 text-white/60 group-hover:text-white transition-colors" />
              <span className="font-medium">App Settings</span>
            </div>
            <ChevronRight className="w-3.5 h-3.5 text-white/40 group-hover:text-white" />
          </button>

          {/* Manage Friends */}
          <button
            onClick={() => {
              toast.info('Friends management opened');
              onClose();
            }}
            className="w-full flex items-center justify-between px-3 py-2 rounded-xl text-white/80 hover:text-white hover:bg-white/10 transition-colors cursor-pointer group"
          >
            <div className="flex items-center gap-2.5">
              <Users className="w-4 h-4 text-white/60 group-hover:text-white transition-colors" />
              <span className="font-medium">Manage Friends</span>
            </div>
            <ChevronRight className="w-3.5 h-3.5 text-white/40 group-hover:text-white" />
          </button>

          <div className="my-1 border-t border-white/10" />

          {/* Logout */}
          <button
            onClick={handleLogout}
            className="w-full flex items-center justify-between px-3 py-2 rounded-xl text-rose-400 hover:bg-rose-500/10 transition-colors cursor-pointer group"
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
