import { useState, useEffect, useRef } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { toast } from 'sonner';
import { Shield, Loader2, Eye, EyeOff, Camera, Upload, Check } from 'lucide-react';
import { motion } from 'framer-motion';

import { useAuth } from '@/context/AuthContext';
import api from '@/services/api';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';
import { CLOUDINARY_ASSETS } from '@/constants/cloudinaryAssets';

const PRESET_AVATARS = [
  CLOUDINARY_ASSETS.profileLogo,
  'https://github.com/shadcn.png',
  'https://api.dicebear.com/7.x/bottts/svg?seed=scholar',
  'https://api.dicebear.com/7.x/avataaars/svg?seed=StudyAlone',
  'https://api.dicebear.com/7.x/open-peeps/svg?seed=academic',
  'https://api.dicebear.com/7.x/personas/svg?seed=pro',
];

// 1. Define a strict validation schema
const profileSchema = z
  .object({
    name: z.string().min(2, 'Name must be at least 2 characters'),
    email: z.string().email('Invalid email address'),
    currentPassword: z.string().optional(),
    newPassword: z
      .string()
      .min(6, 'Password must be at least 6 characters')
      .optional()
      .or(z.literal('')),
    confirmPassword: z.string().optional().or(z.literal('')),
  })
  .refine(
    (data) => {
      if (data.newPassword && data.newPassword !== data.confirmPassword) return false;
      return true;
    },
    {
      message: 'Passwords do not match',
      path: ['confirmPassword'],
    }
  )
  .refine(
    (data) => {
      if (data.newPassword && !data.currentPassword) return false;
      return true;
    },
    {
      message: 'Current password is required to set a new one',
      path: ['currentPassword'],
    }
  );

type ProfileFormValues = z.infer<typeof profileSchema>;

export const ProfileSettings = () => {
  const { user, refreshUser, updateUser } = useAuth();

  const [selectedPicture, setSelectedPicture] = useState<string>(
    user?.picture || CLOUDINARY_ASSETS.profileLogo
  );
  const [isOtpSent, setIsOtpSent] = useState(false);
  const [otp, setOtp] = useState('');
  const [verifyingOtp, setVerifyingOtp] = useState(false);
  const [sendingOtp, setSendingOtp] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const {
    register,
    handleSubmit,
    watch,
    reset,
    formState: { errors, isSubmitting, isDirty },
  } = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      name: user?.name || '',
      email: user?.email || '',
      currentPassword: '',
      newPassword: '',
      confirmPassword: '',
    },
  });

  const watchedEmail = watch('email');
  const isEmailChanged = watchedEmail !== user?.email;
  const isPictureChanged = selectedPicture !== (user?.picture || CLOUDINARY_ASSETS.profileLogo);
  const hasChanges = isDirty || isPictureChanged;

  // Sync form if user data loads late
  useEffect(() => {
    if (user) {
      reset({ name: user.name, email: user.email });
      if (user.picture) setSelectedPicture(user.picture);
    }
  }, [user, reset]);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        toast.error('Image size must be less than 5MB');
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64String = reader.result as string;
        setSelectedPicture(base64String);
        toast.success('New profile photo selected!');
      };
      reader.readAsDataURL(file);
    }
  };

  // Handle Name, Picture, and Password updates
  const onUpdateProfile = async (data: ProfileFormValues) => {
    try {
      const payload: any = {
        name: data.name,
        picture: selectedPicture,
      };
      if (data.newPassword) payload.password = data.newPassword;
      if (data.currentPassword) payload.currentPassword = data.currentPassword;

      // Update state and local storage immediately for snappy experience
      updateUser({ name: data.name, picture: selectedPicture });

      try {
        const res = await api.put('/auth/profile', payload);
        if (res.data) {
          // A password change revokes every old session server-side and returns a
          // fresh token for this one; keep it or the next request signs us out.
          const { token: refreshedToken, ...profile } = res.data;
          if (refreshedToken) localStorage.setItem('auth_token', refreshedToken);
          updateUser(profile);
        }
      } catch (err: any) {
        // The server answered and said no (wrong current password, validation, ...):
        // that is a real failure and must not be reported as a success.
        if (err?.response) throw err;
        // No response at all (offline): keep the optimistic local edit.
        console.warn('Backend unreachable, profile saved locally:', err);
      }

      toast.success('Profile updated successfully!');
      if (refreshUser) await refreshUser();

      reset({ ...data, currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to update profile');
    }
  };

  const handleSendOtp = async () => {
    setSendingOtp(true);
    try {
      await api.post('/auth/otp/send', { newEmail: watchedEmail });
      setIsOtpSent(true);
      toast.success(`Verification code sent to ${watchedEmail}`);
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to send OTP');
    } finally {
      setSendingOtp(false);
    }
  };

  const handleVerifyOtp = async () => {
    setVerifyingOtp(true);
    try {
      await api.put('/auth/otp/verify', { otp });
      toast.success('Email updated successfully');
      if (refreshUser) await refreshUser();
      setIsOtpSent(false);
    } catch {
      toast.error('Invalid code. Please try again.');
    } finally {
      setVerifyingOtp(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-12 pb-24 pt-4">
      <form onSubmit={handleSubmit(onUpdateProfile)} className="space-y-12">
        {/* --- Profile Photo Section --- */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="space-y-6"
        >
          <div className="border-b border-border/50 pb-2">
            <h3 className="text-lg font-semibold tracking-tight text-foreground">
              Profile Photo & Avatar
            </h3>
            <p className="text-sm text-muted-foreground mt-1">
              Choose a preset avatar or upload your custom profile picture.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-6 bg-muted/20 p-5 rounded-2xl border border-border/40">
            {/* Current Avatar Preview */}
            <div className="relative group shrink-0">
              <img
                src={selectedPicture}
                alt="Profile Preview"
                className="w-24 h-24 rounded-2xl object-cover border-2 border-primary/20 shadow-md transition-all group-hover:scale-105"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="absolute bottom-1 right-1 p-2 rounded-xl bg-primary text-primary-foreground shadow-lg hover:scale-110 transition-transform"
                title="Upload Photo"
              >
                <Camera className="w-4 h-4" />
              </button>
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleFileUpload}
            />

            {/* Presets & Actions */}
            <div className="flex-1 space-y-3 text-center sm:text-left">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-2">
                  Select Preset Avatar
                </p>
                <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2.5">
                  {PRESET_AVATARS.map((url, i) => {
                    const isSelected = selectedPicture === url;
                    return (
                      <button
                        key={i}
                        type="button"
                        onClick={() => setSelectedPicture(url)}
                        className={cn(
                          'relative w-10 h-10 rounded-xl overflow-hidden border-2 transition-all cursor-pointer',
                          isSelected
                            ? 'border-primary ring-2 ring-primary/30 scale-105 shadow-md'
                            : 'border-border/60 hover:border-primary/50'
                        )}
                      >
                        <img src={url} alt={`Preset ${i}`} className="w-full h-full object-cover" />
                        {isSelected && (
                          <div className="absolute inset-0 bg-primary/20 flex items-center justify-center">
                            <Check className="w-4 h-4 text-primary font-bold" />
                          </div>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="pt-1">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => fileInputRef.current?.click()}
                  className="text-xs font-semibold gap-2 border-border/80"
                >
                  <Upload className="w-3.5 h-3.5" />
                  Upload Custom Image
                </Button>
              </div>
            </div>
          </div>
        </motion.div>

        {/* --- Personal Information --- */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="space-y-6"
        >
          <div className="border-b border-border/50 pb-2">
            <h3 className="text-lg font-semibold tracking-tight text-foreground">
              Personal Information
            </h3>
            <p className="text-sm text-muted-foreground mt-1">Update your display name and details.</p>
          </div>

          <div className="grid gap-6">
            <div className="space-y-2">
              <Label htmlFor="name" className="text-sm font-medium text-foreground/80">
                Full Name
              </Label>
              <div className="relative group">
                <Input
                  id="name"
                  {...register('name')}
                  className={cn(
                    'h-10 bg-background border-input transition-all duration-200 focus:ring-1 focus:ring-primary/20',
                    errors.name && 'border-destructive focus:ring-destructive/20'
                  )}
                  placeholder="e.g. Jane Doe"
                />
              </div>
              {errors.name && (
                <p className="text-xs text-destructive font-medium mt-1">{errors.name.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="email" className="text-sm font-medium text-foreground/80">
                Email Address
              </Label>
              <div className="relative group">
                <Input
                  id="email"
                  type="email"
                  {...register('email')}
                  disabled={isOtpSent}
                  className={cn(
                    'h-10 bg-background border-input transition-all duration-200 focus:ring-1 focus:ring-primary/20',
                    isEmailChanged && 'border-amber-500/50'
                  )}
                  placeholder="name@example.com"
                />
              </div>

              {isEmailChanged && !isOtpSent && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  className="pt-2"
                >
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="w-full text-amber-600 hover:text-amber-700 hover:bg-amber-50 border-amber-200/50"
                    onClick={handleSendOtp}
                    disabled={sendingOtp}
                  >
                    {sendingOtp ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin mr-2" />
                    ) : (
                      <Shield className="w-3.5 h-3.5 mr-2" />
                    )}
                    Verify New Email
                  </Button>
                </motion.div>
              )}

              {isOtpSent && (
                <motion.div
                  initial={{ opacity: 0, y: -5 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mt-4 p-4 rounded-lg bg-muted/30 border border-border/50 space-y-3"
                >
                  <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                    Enter Verification Code
                  </p>
                  <Input
                    maxLength={6}
                    value={otp}
                    onChange={(e) => setOtp(e.target.value)}
                    className="text-center tracking-[0.5em] font-mono text-lg h-11 bg-background"
                    placeholder="000000"
                  />
                  <div className="flex gap-2">
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="flex-1"
                      onClick={() => setIsOtpSent(false)}
                    >
                      Cancel
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      className="flex-1"
                      onClick={handleVerifyOtp}
                      disabled={verifyingOtp || otp.length < 6}
                    >
                      {verifyingOtp ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : 'Confirm'}
                    </Button>
                  </div>
                </motion.div>
              )}
            </div>
          </div>
        </motion.div>

        {/* --- Security --- */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.1 }}
          className="space-y-6"
        >
          <div className="border-b border-border/50 pb-2">
            <h3 className="text-lg font-semibold tracking-tight text-foreground">Security</h3>
            <p className="text-sm text-muted-foreground mt-1">
              Manage your password and authentication settings.
            </p>
          </div>

          <div className="grid gap-5 bg-muted/20 p-5 rounded-xl border border-border/40">
            <div className="space-y-2">
              <Label className="text-xs font-semibold uppercase text-muted-foreground">
                Current Password
              </Label>
              <Input
                type="password"
                {...register('currentPassword')}
                className="h-10 bg-background"
                placeholder="Required for changes"
              />
              {errors.currentPassword && (
                <p className="text-xs text-destructive mt-1">{errors.currentPassword.message}</p>
              )}
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <div className="space-y-2">
                <Label className="text-xs font-semibold uppercase text-muted-foreground">
                  New Password
                </Label>
                <div className="relative">
                  <Input
                    type={showPassword ? 'text' : 'password'}
                    {...register('newPassword')}
                    className="h-10 bg-background pr-10"
                    placeholder="Min. 6 chars"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-2.5 text-muted-foreground hover:text-foreground transition-colors"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                {errors.newPassword && (
                  <p className="text-xs text-destructive mt-1">{errors.newPassword.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label className="text-xs font-semibold uppercase text-muted-foreground">
                  Confirm Password
                </Label>
                <Input
                  type="password"
                  {...register('confirmPassword')}
                  className="h-10 bg-background"
                  placeholder="Re-enter new password"
                />
                {errors.confirmPassword && (
                  <p className="text-xs text-destructive mt-1">{errors.confirmPassword.message}</p>
                )}
              </div>
            </div>
          </div>
        </motion.div>

        {/* --- Sticky Footer --- */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.2 }}
          className="sticky bottom-4 pt-4"
        >
          <div className="flex items-center justify-between p-4 bg-muted/40 rounded-xl border border-border/50">
            <div className="flex items-center gap-2">
              {hasChanges ? (
                <>
                  <span className="relative flex h-2.5 w-2.5">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-amber-500"></span>
                  </span>
                  <span className="text-sm font-medium text-amber-600">Unsaved changes</span>
                </>
              ) : (
                <span className="text-sm font-medium text-muted-foreground">Up to date</span>
              )}
            </div>

            <div className="flex items-center gap-3">
              {hasChanges && (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    reset();
                    setSelectedPicture(user?.picture || CLOUDINARY_ASSETS.profileLogo);
                  }}
                  disabled={isSubmitting}
                  className="text-muted-foreground hover:text-foreground"
                >
                  Discard
                </Button>
              )}
              <Button
                disabled={isSubmitting || !hasChanges}
                type="submit"
                size="sm"
                className="min-w-[100px] font-semibold"
              >
                {isSubmitting ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin mr-2" />
                ) : (
                  'Save Changes'
                )}
              </Button>
            </div>
          </div>
        </motion.div>
      </form>
    </div>
  );
};
