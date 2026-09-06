/**
 * EmailVerificationModal
 * Professional 6-digit OTP verification modal with:
 *   - Auto-focus and auto-advance between inputs
 *   - Paste support
 *   - 60-second resend cooldown timer
 *   - Attempt tracking + error handling
 *   - Motion animations
 */

import { useState, useRef, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Mail, Shield, RefreshCw, CheckCircle2, Loader2, AlertTriangle } from 'lucide-react';
import { cn } from '@/lib/utils';
import api from '@/services/api';
import { useAuth } from '@/context/AuthContext';
import { toast } from 'sonner';

interface EmailVerificationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onVerified?: () => void;
}

const OTP_LENGTH = 6;
const RESEND_COOLDOWN = 60; // seconds

export function EmailVerificationModal({ isOpen, onClose, onVerified }: EmailVerificationModalProps) {
  const { user, updateUser } = useAuth();
  const [digits, setDigits] = useState<string[]>(Array(OTP_LENGTH).fill(''));
  const [error, setError] = useState('');
  const [isVerifying, setIsVerifying] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [isVerified, setIsVerified] = useState(false);
  const [cooldown, setCooldown] = useState(0);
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
      setTimeout(() => inputRefs.current[0]?.focus(), 100);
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
      // If cooldown is being enforced by server, still start client-side cooldown
      if (err?.response?.status === 429) {
        startCooldown();
      }
      setError(msg);
    } finally {
      setIsSending(false);
    }
  };

  const handleDigitChange = (index: number, value: string) => {
    if (!/^\d*$/.test(value)) return; // only digits
    const newDigits = [...digits];

    if (value.length > 1) {
      // Handle paste into a single box
      const pasted = value.slice(0, OTP_LENGTH);
      const pastedDigits = pasted.split('');
      for (let i = 0; i < OTP_LENGTH; i++) {
        newDigits[i] = pastedDigits[i] || '';
      }
      setDigits(newDigits);
      const nextFocus = Math.min(pasted.length, OTP_LENGTH - 1);
      inputRefs.current[nextFocus]?.focus();
      return;
    }

    newDigits[index] = value;
    setDigits(newDigits);
    setError('');

    if (value && index < OTP_LENGTH - 1) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !digits[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handlePaste = (e: React.ClipboardEvent) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, OTP_LENGTH);
    if (!pasted) return;
    const newDigits = Array(OTP_LENGTH).fill('');
    pasted.split('').forEach((d, i) => { newDigits[i] = d; });
    setDigits(newDigits);
    const nextFocus = Math.min(pasted.length, OTP_LENGTH - 1);
    inputRefs.current[nextFocus]?.focus();
  };

  const handleVerify = async () => {
    const otp = digits.join('');
    if (otp.length < OTP_LENGTH) {
      setError('Please enter all 6 digits.');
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
      }, 2000);
    } catch (err: any) {
      const msg = err?.response?.data?.message || 'Verification failed. Please try again.';
      setError(msg);
      // Shake animation: clear digits on too many attempts
      if (err?.response?.status === 429) {
        setDigits(Array(OTP_LENGTH).fill(''));
        inputRefs.current[0]?.focus();
      }
    } finally {
      setIsVerifying(false);
    }
  };

  // Auto-submit when all digits filled
  useEffect(() => {
    if (digits.every((d) => d !== '') && !isVerifying && !isVerified) {
      handleVerify();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [digits]);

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
          className="fixed inset-0 z-[999] flex items-center justify-center p-4"
          style={{ background: 'rgba(0,0,0,0.75)', backdropFilter: 'blur(8px)' }}
          onClick={(e) => { if (e.target === e.currentTarget) handleClose(); }}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.92, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.92, y: 20 }}
            transition={{ type: 'spring', stiffness: 380, damping: 28 }}
            className="relative w-full max-w-md bg-[#13131a] border border-white/10 rounded-2xl shadow-2xl overflow-hidden"
          >
            {/* Gradient header accent */}
            <div className="absolute inset-x-0 top-0 h-0.5 bg-gradient-to-r from-violet-500 via-purple-500 to-indigo-500" />

            {/* Close button */}
            {!isVerified && (
              <button
                onClick={handleClose}
                className="absolute top-4 right-4 p-1.5 rounded-lg text-white/40 hover:text-white hover:bg-white/10 transition-colors z-10"
              >
                <X className="w-4 h-4" />
              </button>
            )}

            <div className="p-8">
              {isVerified ? (
                /* ── Success State ──────────────────────────────────── */
                <motion.div
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="flex flex-col items-center text-center py-4"
                >
                  <div className="w-16 h-16 rounded-full bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center mb-4">
                    <CheckCircle2 className="w-8 h-8 text-emerald-400" />
                  </div>
                  <h2 className="text-2xl font-bold text-white mb-2">Email Verified!</h2>
                  <p className="text-white/50 text-sm">Your account is now fully verified. 🎉</p>
                </motion.div>
              ) : (
                /* ── OTP Input State ────────────────────────────────── */
                <>
                  {/* Icon + Title */}
                  <div className="flex flex-col items-center text-center mb-6">
                    <div className="w-14 h-14 rounded-2xl bg-violet-500/15 border border-violet-500/25 flex items-center justify-center mb-4">
                      <Mail className="w-7 h-7 text-violet-400" />
                    </div>
                    <h2 className="text-xl font-bold text-white mb-1">Verify Your Email</h2>
                    <p className="text-white/50 text-sm leading-relaxed">
                      We sent a 6-digit code to<br />
                      <span className="text-violet-300 font-medium">{user?.email}</span>
                    </p>
                  </div>

                  {/* OTP Digit Boxes */}
                  <div className="flex gap-2.5 justify-center mb-5" onPaste={handlePaste}>
                    {digits.map((digit, i) => (
                      <input
                        key={i}
                        ref={(el) => { inputRefs.current[i] = el; }}
                        type="text"
                        inputMode="numeric"
                        pattern="[0-9]*"
                        maxLength={1}
                        value={digit}
                        onChange={(e) => handleDigitChange(i, e.target.value)}
                        onKeyDown={(e) => handleKeyDown(i, e)}
                        className={cn(
                          'w-11 h-14 text-center text-xl font-bold rounded-xl border-2 bg-white/5 text-white',
                          'focus:outline-none transition-all duration-200',
                          'caret-transparent select-none',
                          digit
                            ? 'border-violet-500 bg-violet-500/10 text-violet-200'
                            : 'border-white/10 focus:border-violet-500/70 focus:bg-white/8',
                          error && 'border-red-500/60 bg-red-500/5'
                        )}
                        disabled={isVerifying}
                        autoComplete="one-time-code"
                      />
                    ))}
                  </div>

                  {/* Error message */}
                  <AnimatePresence>
                    {error && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="flex items-center gap-2 text-red-400 text-sm mb-4 bg-red-500/10 border border-red-500/20 rounded-lg px-3 py-2.5"
                      >
                        <AlertTriangle className="w-4 h-4 shrink-0" />
                        {error}
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {/* Verify button */}
                  <button
                    onClick={handleVerify}
                    disabled={isVerifying || digits.some((d) => !d)}
                    className={cn(
                      'w-full py-3 px-4 rounded-xl font-semibold text-sm transition-all duration-200 flex items-center justify-center gap-2',
                      'bg-gradient-to-r from-violet-600 to-indigo-600 text-white',
                      'hover:from-violet-500 hover:to-indigo-500 shadow-lg shadow-violet-500/20',
                      'disabled:opacity-50 disabled:cursor-not-allowed disabled:shadow-none',
                      'mb-4'
                    )}
                  >
                    {isVerifying ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        Verifying…
                      </>
                    ) : (
                      <>
                        <Shield className="w-4 h-4" />
                        Verify Email
                      </>
                    )}
                  </button>

                  {/* Resend section */}
                  <div className="flex items-center justify-center gap-1.5 text-sm">
                    <span className="text-white/30">Didn't receive the code?</span>
                    {cooldown > 0 ? (
                      <span className="text-white/40 font-medium tabular-nums">
                        Resend in {cooldown}s
                      </span>
                    ) : (
                      <button
                        onClick={handleSendOTP}
                        disabled={isSending}
                        className="text-violet-400 hover:text-violet-300 font-medium transition-colors flex items-center gap-1"
                      >
                        {isSending ? (
                          <Loader2 className="w-3 h-3 animate-spin" />
                        ) : (
                          <RefreshCw className="w-3 h-3" />
                        )}
                        Resend Code
                      </button>
                    )}
                  </div>
                </>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
