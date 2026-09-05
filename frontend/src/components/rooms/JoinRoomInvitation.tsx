import React, { useState } from 'react';
import { X, RefreshCw, AlertCircle } from 'lucide-react';
import type { FocusRoom } from '@/store/useRoomStore';

interface JoinRoomInvitationProps {
  room: FocusRoom | null;
  onJoin: () => Promise<void>;
  onDecline: () => void;
  isLoading?: boolean;
  error?: string | null;
}

export const JoinRoomInvitation: React.FC<JoinRoomInvitationProps> = ({
  room,
  onJoin,
  onDecline,
  isLoading = false,
  error = null,
}) => {
  const [isJoining, setIsJoining] = useState(false);

  const handleJoinClick = async () => {
    setIsJoining(true);
    try {
      await onJoin();
    } catch {
      setIsJoining(false);
    }
  };

  const inviterName = room?.host?.name || 'Yoda Katasuki';
  const roomTitle = room?.name || 'Deep Focus Session';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65 backdrop-blur-md select-none font-sans animate-in fade-in duration-200">
      <div className="w-full max-w-[520px] bg-[#0c0e14]/90 backdrop-blur-2xl border border-white/10 rounded-2xl shadow-2xl overflow-hidden p-6 sm:p-8 text-white relative space-y-6">
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-transparent select-none font-sans animate-in fade-in duration-200">
      <div className="w-full max-w-[520px] bg-[#0c0e14]/35 backdrop-blur-2xl border border-white/20 rounded-2xl shadow-2xl overflow-hidden p-6 sm:p-8 text-white relative space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
            Join a room
          </h2>
          <button
            onClick={onDecline}
            className="text-neutral-400 hover:text-white transition-colors p-1.5 rounded-xl hover:bg-white/10 cursor-pointer"
            title="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Error message view if room full or unavailable */}
        {error ? (
          <div className="py-6 text-center space-y-3">
            <AlertCircle className="w-10 h-10 text-rose-400 mx-auto" />
            <div className="space-y-1">
              <h3 className="text-sm font-bold text-white">Room Unavailable</h3>
              <p className="text-xs text-neutral-400 font-medium">{error}</p>
            </div>
            <button
              onClick={onDecline}
              className="mt-4 px-6 py-2.5 bg-white/10 hover:bg-white/20 border border-white/15 text-white font-semibold text-xs rounded-xl cursor-pointer transition-all"
            >
              Back to Dashboard
            </button>
          </div>
        ) : (
          /* Normal Invitation View matching Screenshot #1 */
          <>
            <div className="py-4 text-center space-y-1.5">
              <p className="text-xs sm:text-sm text-neutral-400 font-medium tracking-wide">
                You&apos;ve been invited to join
              </p>
              <h3 className="text-xl sm:text-2xl font-extrabold text-white tracking-tight">
                {inviterName}
              </h3>
              {roomTitle && roomTitle !== inviterName && (
                <p className="text-xs text-purple-300 font-semibold pt-1">
                  Room: &ldquo;{roomTitle}&rdquo;
                </p>
              )}
            </div>

            {/* Action Buttons */}
            <div className="flex items-center gap-3 pt-2">
              <button
                type="button"
                onClick={onDecline}
                disabled={isJoining || isLoading}
                className="w-1/2 py-3 bg-white/5 hover:bg-white/10 active:scale-95 border border-white/15 text-white font-semibold text-xs rounded-xl transition-all cursor-pointer disabled:opacity-50"
              >
                Decline
              </button>

              <button
                type="button"
                onClick={handleJoinClick}
                disabled={isJoining || isLoading}
                className="w-1/2 py-3 bg-white hover:bg-white/90 active:scale-95 text-black font-extrabold text-xs rounded-xl shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-75"
              >
                {isJoining || isLoading ? (
                  <>
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    <span>Joining…</span>
                  </>
                ) : (
                  <span>Join</span>
                )}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};
