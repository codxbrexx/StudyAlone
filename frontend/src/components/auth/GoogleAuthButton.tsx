import React, { useCallback } from 'react';
import { GoogleLogin } from '@react-oauth/google';
import { toast } from 'sonner';
import { isFirebaseConfigured, signInWithGoogle } from '../../services/firebase';

export interface GoogleAuthPayloadExtra {
  googleToken?: string;
  firebaseToken?: string;
}

interface GoogleAuthButtonProps {
  onSuccess: (credential: string, extra?: GoogleAuthPayloadExtra) => Promise<void>;
  onError: (errorMessage: string) => void;
  isLoading?: boolean;
}

export const GoogleAuthButton: React.FC<GoogleAuthButtonProps> = React.memo(
  ({ onSuccess, onError, isLoading = false }) => {
    const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;
    const isGoogleOAuthConfigured = Boolean(
      clientId &&
        clientId !== 'PLACEHOLDER_CLIENT_ID' &&
        !clientId.includes('your_google_client_id')
    );

    const handleFirebaseGoogleLogin = async () => {
      try {
        const { idToken, googleIdToken } = await signInWithGoogle();
        const primaryToken = googleIdToken || idToken;
        if (primaryToken) {
          await onSuccess(primaryToken, {
            googleToken: googleIdToken || undefined,
            firebaseToken: idToken || undefined,
          });
        }
      } catch (err: any) {
        if (err.code !== 'auth/popup-closed-by-user') {
          onError(err.message || 'Firebase Google Sign-In failed');
        }
      }
    };

    const handleSuccess = useCallback(
      async (credentialResponse: any) => {
        if (credentialResponse.credential) {
          try {
            await onSuccess(credentialResponse.credential, {
              googleToken: credentialResponse.credential,
            });
          } catch (err: any) {
            const serverMessage =
              err.response?.data?.message ||
              err.message ||
              'Server rejected Google credential. Please check backend GOOGLE_CLIENT_ID configuration.';
            onError(serverMessage);
          }
        } else {
          onError('Google Sign-In failed: No credential returned by Google.');
        }
      },
      [onSuccess, onError]
    );

    const handleError = useCallback(() => {
      const origin = typeof window !== 'undefined' ? window.location.origin : 'this domain';
      const msg = `Google Sign-In unavailable: Origin '${origin}' is not authorized in Google Cloud Console. Please sign in with email/password or add '${origin}' to Authorized Origins in GCP.`;
      onError(msg);
    }, [onError]);

    if (isFirebaseConfigured) {
      return (
        <button
          type="button"
          disabled={isLoading}
          onClick={handleFirebaseGoogleLogin}
          className="w-full h-11 bg-white hover:bg-[#F4F4F0] border border-[#E6E4DF] text-[#191918] font-medium rounded-xl transition-all flex items-center justify-center gap-3 text-sm cursor-pointer shadow-sm disabled:opacity-50"
        >
          <svg className="w-4 h-4" viewBox="0 0 24 24">
            <path
              fill="#4285F4"
              d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
            />
            <path
              fill="#34A853"
              d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
            />
            <path
              fill="#FBBC05"
              d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
            />
            <path
              fill="#EA4335"
              d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
            />
          </svg>
          Continue with Google
        </button>
      );
    }

    if (!isGoogleOAuthConfigured) {
      return (
        <button
          type="button"
          disabled={isLoading}
          className="w-full h-11 bg-white hover:bg-[#F4F4F0] border border-[#E6E4DF] text-[#191918] font-medium rounded-xl transition-all flex items-center justify-center gap-3 text-sm cursor-pointer shadow-sm disabled:opacity-50"
          onClick={() => {
            toast.info(
              'Google Login setup: Add VITE_FIREBASE_API_KEY or VITE_GOOGLE_CLIENT_ID to frontend/.env file.'
            );
          }}
        >
          <svg className="w-4 h-4" viewBox="0 0 24 24">
            <path
              fill="#4285F4"
              d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
            />
            <path
              fill="#34A853"
              d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
            />
            <path
              fill="#FBBC05"
              d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
            />
            <path
              fill="#EA4335"
              d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
            />
          </svg>
          Continue with Google
        </button>
      );
    }

    return (
      <div className="w-full flex justify-center min-h-[44px]">
        <GoogleLogin
          onSuccess={handleSuccess}
          onError={handleError}
          theme="outline"
          size="large"
          text="continue_with"
          shape="pill"
          width="356"
        />
      </div>
    );
  }
);
