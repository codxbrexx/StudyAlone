import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  User,
  MessageSquare,
  Settings,
  ChevronRight,
  LogOut,
  Sliders,
  Crown,
  ShieldCheck,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { toast } from 'sonner';
import { PlusModal } from '@/components/deepstudy/PlusModal';

interface ProfileDropdownProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenFocusRooms?: () => void;
  onOpenRoomSettings?: () => void;
  onOpenOwnProfile?: () => void;
  onOpenSettings?: () => void;
  onOpenPlansModal?: () => void;
}

export const ProfileDropdown: React.FC<ProfileDropdownProps> = ({
  isOpen,
  onClose,
  onOpenFocusRooms,
  onOpenRoomSettings,
  onOpenOwnProfile,
  onOpenSettings,
  onOpenPlansModal,
}) => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [showPaymentModal, setShowPaymentModal] = useState(false);

  if (!isOpen) return null;

  const displayName = user?.name || 'StudyAlone User';
  const plan = user?.subscription?.plan ?? 'free';
  const status = user?.subscription?.status ?? 'active';
  const isEmailVerified = Boolean(user?.emailVerified);
  const isFreePlan = plan === 'free' || status !== 'active';

  const handleLogout = () => {
    logout();
    onClose();
    toast.info('Logged out successfully');
    navigate('/login');
  };

  return (
    <>
      <AnimatePresence>
        {/* Click outside backdrop */}
        <div
          onClick={onClose}
          className="fixed inset-0 z-40 bg-transparent"
        />
        <motion.div
          initial={{ opacity: 0, y: 8, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 8, scale: 0.96 }}
          transition={{ duration: 0.14, ease: 'easeOut' }}
          className="fixed top-14 right-2 sm:top-20 sm:right-8 z-50 w-72 max-w-[calc(100vw-1rem)] max-h-[calc(100vh-4.5rem)] overflow-y-auto bg-[#1e1e1f] border border-[#343435] rounded-2xl p-3 shadow-2xl text-white font-sans text-xs select-none"
        >
          {/* ── Header ─────────────────────────────────────────── */}
          <div className="flex items-center justify-between px-2 pb-2.5 mb-1 border-b border-white/[0.07]">
            <div className="flex flex-col min-w-0 pr-2">
              <span className="font-semibold text-sm text-white truncate max-w-[180px]">
                {displayName}
              </span>
              <div className="flex items-center gap-1.5 mt-0.5">
                <span className="text-[11px] text-white/40 truncate">{user?.email}</span>
                {isEmailVerified ? (
                  <span title="Email verified" className="inline-flex">
                    <ShieldCheck className="w-3 h-3 text-emerald-400 shrink-0" />
                  </span>
                ) : (
                  <span
                    className="w-1.5 h-1.5 rounded-full bg-white/30 shrink-0"
                    title="Email not verified"
                  />
                )}
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-white/30 hover:text-white/70 hover:bg-white/[0.06] transition-colors cursor-pointer shrink-0"
              title="Close"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* ── Plan Badge (if paid) ────────────────────────────── */}
          {!isFreePlan && (
            <div className="mx-1 mb-2 px-3 py-2 rounded-xl bg-white/[0.05] border border-white/10 flex items-center gap-2">
              <Crown className="w-3.5 h-3.5 text-white/70 shrink-0" />
              <span className="text-[11px] font-semibold text-white/90 uppercase tracking-wider">
                {plan} — Active
              </span>
            </div>
          )}

          {/* ── Menu Items ─────────────────────────────────────── */}
          <div className="space-y-0.5">
            {/* Membership Plans / Upgrade */}
            <button
              onClick={() => {
                if (onOpenPlansModal) {
                  onOpenPlansModal();
                  onClose();
                } else {
                  setShowPaymentModal(true);
                }
              }}
              className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-white/70 hover:text-white hover:bg-white/[0.06] transition-colors cursor-pointer group"
            >
              <div className="flex items-center gap-2.5">
                <Crown className="w-4 h-4 text-white/40 group-hover:text-white/70 transition-colors" />
                <span className="font-medium text-[13px]">Membership Plans</span>
              </div>
              {isFreePlan && (
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-white/10 text-white/80 border border-white/15 font-medium">
                  Upgrade
                </span>
              )}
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
              className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-white/70 hover:text-white hover:bg-white/[0.06] transition-colors cursor-pointer group"
            >
              <div className="flex items-center gap-2.5">
                <User className="w-4 h-4 text-white/40 group-hover:text-white/70 transition-colors" />
                <span className="font-medium text-[13px]">Public Profile</span>
              </div>
              <ChevronRight className="w-3.5 h-3.5 text-white/25 group-hover:text-white/50" />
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
              className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-white/70 hover:text-white hover:bg-white/[0.06] transition-colors cursor-pointer group"
            >
              <div className="flex items-center gap-2.5">
                <MessageSquare className="w-4 h-4 text-white/40 group-hover:text-white/70 transition-colors" />
                <span className="font-medium text-[13px]">Study Rooms</span>
              </div>
              <ChevronRight className="w-3.5 h-3.5 text-white/25 group-hover:text-white/50" />
            </button>

            {/* Focus Room Settings (contextual) */}
            {onOpenRoomSettings && (
              <button
                onClick={() => {
                  onClose();
                  onOpenRoomSettings();
                }}
                className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-white/70 hover:text-white hover:bg-white/[0.06] transition-colors cursor-pointer group"
              >
                <div className="flex items-center gap-2.5">
                  <Sliders className="w-4 h-4 text-white/40 group-hover:text-white/70 transition-colors" />
                  <span className="font-medium text-[13px]">Room Settings</span>
                </div>
                <ChevronRight className="w-3.5 h-3.5 text-white/25 group-hover:text-white/50" />
              </button>
            )}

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
              className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-white/70 hover:text-white hover:bg-white/[0.06] transition-colors cursor-pointer group"
            >
              <div className="flex items-center gap-2.5">
                <Settings className="w-4 h-4 text-white/40 group-hover:text-white/70 transition-colors" />
                <span className="font-medium text-[13px]">Settings</span>
              </div>
              <ChevronRight className="w-3.5 h-3.5 text-white/25 group-hover:text-white/50" />
            </button>

            <div className="my-1 border-t border-white/[0.07]" />

            {/* Logout */}
            <button
              onClick={handleLogout}
              className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-white/70 hover:text-white hover:bg-white/[0.06] transition-colors cursor-pointer group"
            >
              <div className="flex items-center gap-2.5">
                <LogOut className="w-4 h-4 text-white/40 group-hover:text-white/70 transition-colors" />
                <span className="font-medium text-[13px]">Log Out</span>
              </div>
              <ChevronRight className="w-3.5 h-3.5 text-white/25 group-hover:text-white/50" />
            </button>
          </div>
        </motion.div>
      </AnimatePresence>

      {/* Unified Choose Plan Modal */}
      <PlusModal
        isOpen={showPaymentModal}
        onClose={() => setShowPaymentModal(false)}
      />
    </>
  );
};
