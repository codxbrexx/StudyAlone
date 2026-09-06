/**
 * EmailVerificationModal
 * Pixel-perfect 6-digit OTP verification card matching user specification:
 *   - Illustrated security envelope header with key & passcode badge
 *   - Auto-advancing 6-box digit input with paste & backspace navigation
 *   - Clear active box indicator
 *   - Prominent orange/amber "Verify Email" pill button
 *   - Resend cooldown timer & attempt limits
 *   - Seamless auto-claim / callback on success
 */

import { useState, useRef, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, CheckCircle2, Loader2, AlertCircle } from 'lucide-react';
import { cn } from '@/lib/utils';
import api from '@/services/api';
import { useAuth } from '@/context/AuthContext';
import { toast } from 'sonner';

interface EmailVerificationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onVerified?: () => void;
  customTitle?: string;
  customSubtitle?: string;
}

const OTP_LENGTH = 6;
const RESEND_COOLDOWN = 60; // seconds

export function EmailVerificationModal({
  isOpen,
  onClose,
  onVerified,
  customTitle,
  customSubtitle,
}: EmailVerificationModalProps) {
  const { user, updateUser } = useAuth();
  const [digits, setDigits] = useState<string[]>(Array(OTP_LENGTH).fill(''));
  const [error, setError] = useState('');
  const [isVerifying, setIsVerifying] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [isVerified, setIsVerified] = useState(false);
  const [cooldown, setCooldown] = useState(0);
  const [focusedIndex, setFocusedIndex] = useState(0);
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);
  const cooldownRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // ── Auto-send OTP when modal opens ────────────────────────────────
  useEffect(() => {
    if (isOpen && !isVerified) {
      handleSendOTP();
    }
    return () => {
      if (cooldownRef.current) clearInterval(cooldownRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen]);

  // ── Focus first input when modal opens ────────────────────────────
  useEffect(() => {
    if (isOpen && !isVerified) {
      setTimeout(() => {
        inputRefs.current[0]?.focus();
        setFocusedIndex(0);
      }, 120);
    }
  }, [isOpen, isVerified]);

  const startCooldown = useCallback(() => {
    setCooldown(RESEND_COOLDOWN);
    if (cooldownRef.current) clearInterval(cooldownRef.current);
    cooldownRef.current = setInterval(() => {
      setCooldown((prev) => {
        if (prev <= 1) {
          if (cooldownRef.current) clearInterval(cooldownRef.current);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  }, []);

  const handleSendOTP = async () => {
    if (cooldown > 0 || isSending) return;
    setIsSending(true);
    setError('');
    try {
      await api.post('/auth/otp/send-verification');
      startCooldown();
      toast.success('Verification code sent to your email!');
    } catch (err: any) {
      const msg = err?.response?.data?.message || 'Failed to send code. Please try again.';
      if (err?.response?.status === 429) {
        startCooldown();
      }
      setError(msg);
    } finally {
      setIsSending(false);
    }
  };

  const handleDigitChange = (index: number, value: string) => {
    if (!/^\d*$/.test(value)) return;
    const newDigits = [...digits];

    if (value.length > 1) {
      // Handle paste into a single box
      const pasted = value.slice(0, OTP_LENGTH).split('');
      for (let i = 0; i < OTP_LENGTH; i++) {
        newDigits[i] = pasted[i] || '';
      }
      setDigits(newDigits);
      const nextFocus = Math.min(pasted.length, OTP_LENGTH - 1);
      inputRefs.current[nextFocus]?.focus();
      setFocusedIndex(nextFocus);
      return;
    }

    newDigits[index] = value;
    setDigits(newDigits);
    setError('');

    if (value && index < OTP_LENGTH - 1) {
      inputRefs.current[index + 1]?.focus();
      setFocusedIndex(index + 1);
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !digits[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
      setFocusedIndex(index - 1);
    }
  };

  const handlePaste = (e: React.ClipboardEvent) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, OTP_LENGTH);
    if (!pasted) return;
    const newDigits = Array(OTP_LENGTH).fill('');
    pasted.split('').forEach((d, i) => {
      newDigits[i] = d;
    });
    setDigits(newDigits);
    const nextFocus = Math.min(pasted.length, OTP_LENGTH - 1);
    inputRefs.current[nextFocus]?.focus();
    setFocusedIndex(nextFocus);
  };

  const handleVerify = async () => {
    const otp = digits.join('');
    if (otp.length < OTP_LENGTH) {
      setError('Please enter all 6 digits of the code.');
      return;
    }
    setIsVerifying(true);
    setError('');
    try {
      await api.put('/auth/otp/verify-email', { otp });
      setIsVerified(true);
      updateUser({ emailVerified: true });
      toast.success('Email verified successfully! 🎉');
      setTimeout(() => {
        onVerified?.();
        onClose();
      }, 1400);
    } catch (err: any) {
      const msg = err?.response?.data?.message || 'Verification failed. Please try again.';
      setError(msg);
      if (err?.response?.status === 429) {
        setDigits(Array(OTP_LENGTH).fill(''));
        inputRefs.current[0]?.focus();
        setFocusedIndex(0);
      }
    } finally {
      setIsVerifying(false);
    }
  };

  const handleClose = () => {
    if (isVerifying) return;
    setDigits(Array(OTP_LENGTH).fill(''));
    setError('');
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/75 backdrop-blur-md"
          onClick={(e) => {
            if (e.target === e.currentTarget) handleClose();
          }}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 16 }}
            transition={{ type: 'spring', stiffness: 350, damping: 28 }}
            className="relative w-full max-w-md bg-[#13151b] border border-white/10 rounded-3xl p-6 sm:p-8 shadow-2xl text-white font-sans text-center overflow-hidden"
          >
            {/* Top Close Button */}
            {!isVerified && (
              <button
                type="button"
                onClick={handleClose}
                className="absolute top-4 right-4 p-2 rounded-full text-white/40 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
                aria-label="Close"
              >
                <X className="w-5 h-5" />
              </button>
            )}

            {isVerified ? (
              /* Success State */
              <div className="py-8 flex flex-col items-center animate-fade-in">
                <div className="w-18 h-18 rounded-full bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center mb-4 text-emerald-400 shadow-lg shadow-emerald-500/20">
                  <CheckCircle2 className="w-10 h-10" />
                </div>
                <h3 className="text-2xl font-bold text-white mb-1">Email Verified!</h3>
                <p className="text-xs text-white/60 max-w-xs">
                  Your email has been confirmed. Activating your membership...
                </p>
              </div>
            ) : (
              /* OTP Form State */
              <div className="flex flex-col items-center">
                {/* ── Illustrated Envelope with Key & Password Dots Badge ── */}
                <div className="relative w-28 h-24 mb-4 flex items-center justify-center">
                  {/* Glowing backdrop circle */}
                  <div className="absolute inset-0 bg-amber-500/15 rounded-full blur-xl" />

                  {/* Envelope Base */}
                  <div className="relative w-24 h-16 bg-gradient-to-br from-amber-400 to-amber-500 rounded-2xl shadow-lg shadow-amber-500/20 flex items-center justify-center overflow-hidden border border-amber-300/40">
                    {/* Envelope Flap Lines */}
                    <div className="absolute top-0 inset-x-0 h-8 border-b-2 border-amber-600/30 bg-amber-400/80 [clip-path:polygon(0_0,100%_0,50%_100%)]" />
                  </div>

                  {/* Key Badge (Left) */}
                  <div className="absolute -left-2 top-3 w-8 h-8 rounded-full bg-gradient-to-tr from-rose-500 to-orange-400 border-2 border-[#13151b] shadow-md flex items-center justify-center">
                    <svg className="w-4 h-4 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                      <circle cx="8" cy="8" r="5" />
                      <path d="M11.5 11.5L20 20M17 17l2 2M15 19l2 2" />
                    </svg>
                  </div>

                  {/* Password Dots Badge (Right) */}
                  <div className="absolute -right-2 bottom-2 px-2.5 py-1 rounded-full bg-white text-neutral-900 border-2 border-[#13151b] shadow-md flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-neutral-800" />
                    <span className="w-1.5 h-1.5 rounded-full bg-neutral-800" />
                    <span className="w-1.5 h-1.5 rounded-full bg-neutral-800" />
                    <span className="w-1.5 h-1.5 rounded-full bg-neutral-800" />
                    <span className="w-1.5 h-1.5 rounded-full bg-neutral-800" />
                    <span className="w-1.5 h-1.5 rounded-full bg-neutral-800" />
                  </div>
                </div>

                {/* Heading & Subheading */}
                <h3 className="text-xl sm:text-2xl font-bold tracking-tight text-white mb-2">
                  {customTitle || 'Verify Your Email Address'}
                </h3>
                <p className="text-xs sm:text-[13px] text-white/60 max-w-xs leading-relaxed mb-6">
                  {customSubtitle || (
                    <>
                      We've sent a 6-digit verification code to{' '}
                      <span className="text-amber-300 font-semibold">{user?.email || 'your email'}</span>.
                      Please enter it below.
                    </>
                  )}
                </p>

                {/* 6 Digit Input Boxes */}
                <div
                  className="flex items-center justify-center gap-2 sm:gap-2.5 mb-4"
                  onPaste={handlePaste}
                >
                  {digits.map((digit, index) => {
                    const isFocused = focusedIndex === index;
                    return (
                      <input
                        key={index}
                        ref={(el) => {
                          inputRefs.current[index] = el;
                        }}
                        type="text"
                        inputMode="numeric"
                        pattern="[0-9]*"
                        maxLength={1}
                        value={digit}
                        onFocus={() => setFocusedIndex(index)}
                        onChange={(e) => handleDigitChange(index, e.target.value)}
                        onKeyDown={(e) => handleKeyDown(index, e)}
                        className={cn(
                          'w-11 h-14 sm:w-12 sm:h-14 rounded-xl text-center text-xl sm:text-2xl font-bold transition-all duration-150',
                          'bg-white/[0.06] text-white caret-transparent select-none focus:outline-none',
                          isFocused
                            ? 'border-2 border-amber-400 ring-2 ring-amber-400/20 bg-amber-400/10 text-amber-200'
                            : digit
                            ? 'border border-amber-400/60 text-white bg-white/[0.08]'
                            : 'border border-white/15 hover:border-white/30',
                          error && 'border-rose-500/60 bg-rose-500/5 text-rose-300'
                        )}
                      />
                    );
                  })}
                </div>

                {/* Error Banner */}
                {error && (
                  <div className="flex items-center gap-1.5 text-xs text-rose-400 bg-rose-500/10 border border-rose-500/20 px-3 py-1.5 rounded-lg mb-4">
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                    <span>{error}</span>
                  </div>
                )}

                {/* Helper notice */}
                <p className="text-[11px] text-white/40 mb-6">
                  Didn't receive the email? Check your spam folder or request a new code below.
                </p>

                {/* Main Action Button: Orange / Amber Pill */}
                <button
                  type="button"
                  onClick={handleVerify}
                  disabled={isVerifying || digits.join('').length < OTP_LENGTH}
                  className={cn(
                    'w-full py-3.5 px-6 rounded-2xl font-bold text-sm sm:text-base text-neutral-950 transition-all duration-150 cursor-pointer shadow-lg active:scale-[0.98]',
                    'bg-gradient-to-r from-amber-400 via-orange-500 to-amber-500 hover:from-amber-300 hover:to-orange-400 shadow-orange-500/25',
                    'disabled:opacity-50 disabled:cursor-not-allowed disabled:shadow-none'
                  )}
                >
                  {isVerifying ? (
                    <span className="flex items-center justify-center gap-2">
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Verifying Code…</span>
                    </span>
                  ) : (
                    <span>Verify Email</span>
                  )}
                </button>

                {/* Bottom Resend Link with Cooldown Timer */}
                <div className="mt-4 pt-2">
                  <button
                    type="button"
                    onClick={handleSendOTP}
                    disabled={cooldown > 0 || isSending}
                    className={cn(
                      'text-xs font-semibold underline-offset-4 hover:underline transition-colors',
                      cooldown > 0
                        ? 'text-white/40 cursor-default'
                        : 'text-amber-400 hover:text-amber-300 cursor-pointer'
                    )}
                  >
                    {isSending
                      ? 'Sending code…'
                      : cooldown > 0
                      ? `Resend code in ${cooldown}s`
                      : 'Resend Code'}
                  </button>
                </div>
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
