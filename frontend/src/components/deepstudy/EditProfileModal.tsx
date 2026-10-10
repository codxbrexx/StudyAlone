import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { User, X, Camera, Copy, ArrowRight, Check } from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '@/context/AuthContext';
import { useNavigate } from 'react-router-dom';

interface EditProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenPublicProfile?: () => void;
}

const COUNTRIES = [
  'Select your country...',
  'United States',
  'India',
  'United Kingdom',
  'Canada',
  'Australia',
  'Germany',
  'France',
  'Japan',
  'Brazil',
  'Singapore',
];

export const EditProfileModal: React.FC<EditProfileModalProps> = ({
  isOpen,
  onClose,
  onOpenPublicProfile,
}) => {
  const { user, updateUser, logout } = useAuth();
  const navigate = useNavigate();

  const [name, setName] = useState(user?.name || 'Md Mozammil Ali');
  const [bio, setBio] = useState((user as any)?.bio || '');
  const [country, setCountry] = useState((user as any)?.country || 'Select your country...');
  const [avatar, setAvatar] = useState(user?.picture || '');
  const [avatarSuccessMsg, setAvatarSuccessMsg] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (user) {
      setName(user.name || 'Md Mozammil Ali');
      setAvatar(user.picture || '');
      if ((user as any).bio) setBio((user as any).bio);
      if ((user as any).country) setCountry((user as any).country);
    }
  }, [user, isOpen]);

  if (!isOpen) return null;

  const crewCode = (user as any)?.crewCode || '2ySfC1zieejbl21rfDJq0X';

  const handleAvatarClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        toast.error('Image size must be less than 5MB');
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64 = reader.result as string;
        setAvatar(base64);
        updateUser({ picture: base64 });
        setAvatarSuccessMsg(true);
        toast.success('Avatar updated!');
        setTimeout(() => setAvatarSuccessMsg(false), 3000);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleRemoveAvatar = () => {
    setAvatar('');
    updateUser({ picture: '' });
    setAvatarSuccessMsg(true);
    toast.info('Avatar removed');
    setTimeout(() => setAvatarSuccessMsg(false), 3000);
  };

  const handleCopyCrewCode = () => {
    navigator.clipboard.writeText(crewCode);
    toast.success('Crew code copied to clipboard!');
  };

  const handleSave = () => {
    updateUser({
      name,
      picture: avatar,
      ...( { bio, country } as any ),
    });
    toast.success('Profile saved successfully!');
    if (onOpenPublicProfile) {
      onOpenPublicProfile();
    } else {
      onClose();
    }
  };

  const handleLogout = () => {
    logout();
    onClose();
    toast.info('Logged out successfully');
    navigate('/login');
  };

  const handleDeleteAccount = () => {
    if (confirm('Are you sure you want to delete your account? This action cannot be undone.')) {
      logout();
      onClose();
      toast.error('Account deleted');
      navigate('/login');
    }
  };

  return (
    <AnimatePresence>
      <div onClick={onClose} className="fixed inset-0 z-50 flex items-center justify-center p-4">
        {/* Backdrop click (transparent) */}
        <div
          onClick={onClose}
          className="fixed inset-0 bg-transparent"
        />

        <motion.div
          onClick={(e) => e.stopPropagation()}
          initial={{ opacity: 0, scale: 0.94, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.94, y: 15 }}
          transition={{ duration: 0.2, ease: 'easeOut' }}
          className="relative w-full max-w-3xl bg-[#1e1e1f] border border-[#343435] rounded-3xl p-6 sm:p-8 shadow-2xl text-white font-sans select-none space-y-6 overflow-y-auto max-h-[90vh] scrollbar-none [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden z-10"
        >
          {/* Header Row */}
          <div className="flex items-center justify-between pb-2 border-b border-[#343435]">
            <div className="flex items-center gap-3">
              <User className="w-5 h-5 text-white/90" />
              <h2 className="text-lg font-extrabold text-white tracking-tight">Edit Profile</h2>

              <button
                type="button"
                onClick={() => {
                  if (onOpenPublicProfile) {
                    onOpenPublicProfile();
                  } else {
                    onClose();
                  }
                }}
                className="bg-white/10 hover:bg-white/20 text-white text-xs font-semibold px-3.5 py-1.5 rounded-full border border-white/15 flex items-center gap-1.5 cursor-pointer transition-all hover:scale-105 ml-2"
              >
                <span>Public profile</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="text-white/40 hover:text-white transition-colors p-1.5 rounded-xl hover:bg-white/10 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Top Banner: Avatar Upload + Quick Credentials Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 bg-[#282829] border border-[#343435] rounded-2xl p-5 items-center">
            {/* Avatar Column */}
            <div className="flex flex-col items-center justify-center space-y-2 border-b md:border-b-0 md:border-r border-[#343435] pb-4 md:pb-0 md:pr-4">
              <div className="relative group">
                <div className="w-24 h-24 rounded-full border-2 border-white/20 overflow-hidden bg-[#1a2026] flex items-center justify-center shadow-xl">
                  {avatar ? (
                    <img src={avatar} alt="Avatar" className="w-full h-full object-cover" />
                  ) : (
                    <span className="text-3xl font-extrabold text-white">
                      {name ? name.substring(0, 2).toUpperCase() : 'MA'}
                    </span>
                  )}
                </div>

                {/* Camera Upload Badge */}
                <button
                  type="button"
                  onClick={handleAvatarClick}
                  className="absolute bottom-0 right-0 bg-[#2080ff] hover:bg-[#358eff] p-2.5 rounded-full text-white cursor-pointer shadow-lg border-2 border-[#0b0c0e] transition-transform hover:scale-110"
                  title="Change Avatar"
                >
                  <Camera className="w-4 h-4" />
                </button>

                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="hidden"
                />
              </div>

              <button
                type="button"
                onClick={handleRemoveAvatar}
                className="mt-2 bg-[#45181c] hover:bg-[#5a1e23] text-[#ff7070] border border-rose-500/20 text-xs font-semibold px-4 py-1 rounded-full cursor-pointer transition-colors"
              >
                Remove avatar
              </button>
            </div>

            {/* Credentials Column (Crew code & Email) */}
            <div className="md:col-span-2 space-y-4">
              {/* Crew code Card */}
              <div className="bg-[#1e1e1f] border border-[#343435] rounded-xl p-3.5 flex items-center justify-between">
                <div>
                  <span className="text-white/60 text-xs font-semibold block">Crew Code</span>
                  <span className="font-mono text-sm text-white font-bold tracking-wider">{crewCode}</span>
                </div>
                <button
                  type="button"
                  onClick={handleCopyCrewCode}
                  className="bg-white/10 hover:bg-white/20 border border-white/15 text-white text-xs px-3 py-1.5 rounded-lg font-medium cursor-pointer transition-all flex items-center gap-1.5"
                >
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copy</span>
                </button>
              </div>

              {/* Email Card */}
              <div className="bg-[#1e1e1f] border border-[#343435] rounded-xl p-3.5 flex items-center justify-between">
                <div>
                  <span className="text-white/60 text-xs font-semibold block">Account Email</span>
                  <span className="font-mono text-sm text-white font-medium">{user?.email || 'mozammilali2022@gmail.com'}</span>
                </div>
                <button
                  type="button"
                  onClick={() => toast.info('Email changes are managed in Security settings.')}
                  className="bg-white/10 hover:bg-white/20 border border-white/15 text-white text-xs px-3 py-1.5 rounded-lg font-medium cursor-pointer transition-all"
                >
                  Change email
                </button>
              </div>
            </div>
          </div>

          {/* Main Form Fields (2-Column Grid) */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 text-xs">
            {/* Name Input */}
            <div className="space-y-1.5">
              <label className="text-white/80 font-bold text-xs">Name</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full bg-[#282829] border border-[#343435] rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-white/50 font-medium transition-colors"
              />
            </div>

            {/* Country Dropdown */}
            <div className="space-y-1.5">
              <label className="text-white/80 font-bold text-xs">Country</label>
              <select
                value={country}
                onChange={(e) => setCountry(e.target.value)}
                className="w-full bg-[#282829] border border-[#343435] rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-white/50 font-medium cursor-pointer"
              >
                {COUNTRIES.map((c) => (
                  <option key={c} value={c} className="bg-[#1e1e1f] text-white">
                    {c}
                  </option>
                ))}
              </select>
            </div>

            {/* Bio Textarea (Full Width) */}
            <div className="md:col-span-2 space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="text-white/80 font-bold text-xs">Bio</label>
                <span className="text-[11px] text-white/40 font-mono pr-1">
                  {bio.length}/200
                </span>
              </div>
              <textarea
                value={bio}
                onChange={(e) => setBio(e.target.value.slice(0, 200))}
                placeholder="Drop your goals or random fun facts..."
                className="w-full bg-[#282829] border border-[#343435] rounded-xl px-4 py-3 text-sm text-white placeholder-white/30 focus:outline-none focus:border-white/50 font-medium h-28 resize-none transition-colors"
              />
            </div>

            {/* Avatar Updated Notice */}
            {avatarSuccessMsg && (
              <div className="md:col-span-2 flex items-center gap-2 text-xs text-emerald-400 font-semibold bg-emerald-500/10 border border-emerald-500/20 p-2.5 rounded-xl">
                <Check className="w-4 h-4 text-emerald-400" />
                <span>Avatar updated successfully!</span>
              </div>
            )}
          </div>

          {/* Action Row */}
          <div className="pt-4 border-t border-[#343435] flex items-center gap-4">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 bg-transparent border border-[#343435] hover:bg-white/10 text-white font-bold py-3 rounded-2xl transition-all cursor-pointer text-sm"
            >
              Cancel
            </button>

            <button
              type="button"
              onClick={handleSave}
              className="flex-1 bg-white hover:bg-neutral-100 text-slate-900 font-extrabold py-3 rounded-2xl shadow-xl transition-all cursor-pointer text-sm"
            >
              Save Changes
            </button>
          </div>

          {/* Sub Action Links */}
          <div className="flex items-center justify-center gap-6 pt-2">
            <button
              type="button"
              onClick={handleLogout}
              className="text-xs text-white/50 hover:text-white font-medium cursor-pointer transition-colors"
            >
              Log Out
            </button>

            <span className="text-white/20 text-xs">•</span>

            <button
              type="button"
              onClick={handleDeleteAccount}
              className="text-xs text-rose-500 hover:text-rose-400 font-medium cursor-pointer transition-colors"
            >
              Delete account
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
