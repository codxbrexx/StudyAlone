/**
 * EmailVerificationModal
 * Clean, minimal 6-digit OTP verification card.
 * Design: Blue / indigo palette — matches the primary "Sign In" button style.
 */

import { useState, useRef, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, CheckCircle2, Loader2, AlertCircle, Mail } from 'lucide-react';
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
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
          onClick={(e) => {
            if (e.target === e.currentTarget) handleClose();
          }}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ type: 'spring', stiffness: 380, damping: 30 }}
            className="relative w-full max-w-sm bg-[#0f1117] border border-white/[0.08] rounded-2xl p-7 shadow-2xl text-white font-sans text-center overflow-hidden"
          >
            {/* Close Button */}
            {!isVerified && (
              <button
                type="button"
                onClick={handleClose}
                className="absolute top-4 right-4 p-1.5 rounded-lg text-white/30 hover:text-white/70 hover:bg-white/[0.06] transition-colors cursor-pointer"
                aria-label="Close"
              >
                <X className="w-4 h-4" />
              </button>
            )}

            {isVerified ? (
              /* ── Success State ─────────────────────────────────── */
              <div className="py-8 flex flex-col items-center">
                <div className="w-16 h-16 rounded-full bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center mb-4 text-emerald-400">
                  <CheckCircle2 className="w-8 h-8" />
                </div>
                <h3 className="text-lg font-semibold text-white mb-1.5">Email Verified</h3>
                <p className="text-xs text-white/50 max-w-[220px] leading-relaxed">
                  Your email has been confirmed. Activating your membership…
                </p>
              </div>
            ) : (
              /* ── OTP Form State ────────────────────────────────── */
              <div className="flex flex-col items-center">

                {/* Icon */}
                <div className="w-14 h-14 rounded-2xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center mb-5 text-blue-400">
                  <Mail className="w-6 h-6" />
                </div>

                {/* Heading */}
                <h3 className="text-base font-semibold text-white mb-1.5">
                  {customTitle || 'Check your inbox'}
                </h3>
                <p className="text-[12px] text-white/50 max-w-[260px] leading-relaxed mb-6">
                  {customSubtitle || (
                    <>
                      We sent a 6-digit code to{' '}
                      <span className="text-white/80 font-medium">{user?.email || 'your email'}</span>.
                      Enter it below to verify.
                    </>
                  )}
                </p>

                {/* 6-Digit OTP Input */}
                <div
                  className="flex items-center justify-center gap-2 mb-4"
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
                          'w-10 h-12 rounded-xl text-center text-lg font-bold transition-all duration-150',
                          'bg-white/[0.04] text-white caret-transparent select-none focus:outline-none',
                          isFocused
                            ? 'border-2 border-blue-500 ring-2 ring-blue-500/15 bg-blue-500/10'
                            : digit
                            ? 'border border-blue-500/40 text-white bg-white/[0.06]'
                            : 'border border-white/10 hover:border-white/20',
                          error && 'border-rose-500/50 bg-rose-500/[0.04]'
                        )}
                      />
                    );
                  })}
                </div>

                {/* Error */}
                {error && (
                  <div className="flex items-center gap-1.5 text-[11px] text-rose-400 bg-rose-500/[0.08] border border-rose-500/15 px-3 py-2 rounded-lg mb-4 w-full">
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                    <span>{error}</span>
                  </div>
                )}

                {/* Verify Button — Blue */}
                <button
                  type="button"
                  onClick={handleVerify}
                  disabled={isVerifying || digits.join('').length < OTP_LENGTH}
                  className={cn(
                    'w-full py-3 px-6 rounded-xl font-semibold text-sm text-white transition-all duration-150 cursor-pointer',
                    'bg-blue-600 hover:bg-blue-500 active:scale-[0.98]',
                    'disabled:opacity-40 disabled:cursor-not-allowed',
                    'shadow-lg shadow-blue-600/20'
                  )}
                >
                  {isVerifying ? (
                    <span className="flex items-center justify-center gap-2">
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Verifying…</span>
                    </span>
                  ) : (
                    'Verify Email'
                  )}
                </button>

                {/* Resend */}
                <div className="mt-4">
                  <button
                    type="button"
                    onClick={handleSendOTP}
                    disabled={cooldown > 0 || isSending}
                    className={cn(
                      'text-[11px] font-medium transition-colors',
                      cooldown > 0
                        ? 'text-white/30 cursor-default'
                        : 'text-white/50 hover:text-white/80 cursor-pointer underline underline-offset-2'
                    )}
                  >
                    {isSending
                      ? 'Sending…'
                      : cooldown > 0
                      ? `Resend in ${cooldown}s`
                      : 'Resend code'}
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
