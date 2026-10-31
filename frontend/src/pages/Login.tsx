import { useState, useCallback, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { GoogleAuthButton } from '../components/auth/GoogleAuthButton';
import { useAuth } from '../context/AuthContext';
import { Input } from '../components/ui/input';
import { Loader2, Eye, EyeOff, X } from 'lucide-react';
import { toast } from 'sonner';
import { LoadingPage } from '../components/ui/LoadingPage';
import { AuthImageSlider } from '../components/auth/AuthImageSlider';
import { AuthPricingSection } from '../components/auth/AuthPricingSection';
import { CLOUDINARY_ASSETS } from '../constants/cloudinaryAssets';
import api from '../services/api';

export function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const [error, setError] = useState('');
  const { login, loginAsGuest, googleLogin } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    // Proactively warm up backend to eliminate cold-start latency before user submits credentials
    api.get('/health').catch(() => {});
  }, []);

  const isAnyLoading = isLoading || isGoogleLoading;

  const handleGoogleSuccess = useCallback(
    async (credential: string, extra?: { googleToken?: string; firebaseToken?: string }) => {
      try {
        setIsGoogleLoading(true);
        setError('');
        await googleLogin(credential, extra);
        navigate('/dashboard');
      } catch (err: any) {
        const msg = err.response?.data?.message || 'Google authentication failed on server.';
        setError(msg);
      } finally {
        setIsGoogleLoading(false);
      }
    },
    [googleLogin, navigate]
  );

  const handleGoogleError = useCallback((errorMessage: string) => {
    setError(errorMessage);
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!email || !password) {
      toast.error('Please fill in all fields');
      setError('Please fill in all fields');
      return;
    }

    setIsLoading(true);
    try {
      await login(email, password);
      navigate('/dashboard');
    } catch (err: any) {
      const data = err.response?.data;
      const errorMessage =
        data?.errors?.[0]?.message ||
        data?.message ||
        'Login failed. Please check your credentials.';
      setError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  if (isGoogleLoading) {
    return <LoadingPage customMessage="Authenticating with Google..." />;
  }

  return (
    <div className="light min-h-screen w-full bg-[#F8FAFC] text-[#191918] selection:bg-indigo-100 selection:text-indigo-900 font-sans relative">
      {/* Hero Viewport Section */}
      <div className="min-h-screen flex flex-col justify-between">
        {/* Top Navigation Bar */}
      <header className="w-full px-6 sm:px-12 py-3 sm:py-4 flex items-center justify-between z-10 shrink-0">
        <Link to="/?landing=true" className="flex items-center gap-3 group">
          <img
            src={CLOUDINARY_ASSETS.iconDark}
            alt="StudyAlone Logo"
            className="h-8 w-8 object-contain transition-transform group-hover:scale-105 duration-300"
          />
          <span className="font-serif text-2xl font-bold tracking-tight text-[#191918]">
            StudyAlone
          </span>
        </Link>

        <Link
          to="/?landing=true"
          className="hidden sm:flex text-[#75736C] hover:text-[#191918] p-2 rounded-full hover:bg-[#EFECE6] transition-colors"
          title="Return to Home"
        >
          <X className="h-5 w-5" />
        </Link>
      </header>

      {/* Main Content Area */}
      <main className="w-full max-w-7xl mx-auto px-6 sm:px-12 py-2 lg:py-4 flex-1 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center overflow-hidden">
        {/* Left Column: Headline & Auth Box */}
        <div className="lg:col-span-6 flex flex-col justify-center items-center lg:items-start text-center lg:text-left">
          {/* Headlines with Solid Colors */}
          <div className="max-w-xl mb-4 sm:mb-6">
            <h1 className="text-3xl sm:text-4xl lg:text-[46px] font-normal leading-[1.1] tracking-tight text-[#191918]">
              Log in & master your focus
            </h1>
            <p className="font-serif italic text-base sm:text-lg text-[#666560] mt-2">
              Your AI-powered partner for deep work & study plans
            </p>
          </div>

          {/* Auth Card Box - Clean Light Theme */}
          <div className="w-full max-w-[420px] bg-white border border-[#E6E4DF] rounded-3xl p-5 sm:p-6 shadow-[0_8px_30px_rgba(0,0,0,0.06)] relative">
            {/* Error Banner */}
            {error && (
              <div className="mb-5 p-3 rounded-xl bg-red-50 border border-red-200 text-red-600 text-xs">
                {error}
              </div>
            )}

            {/* Google Login Section */}
            <div className="mb-5 flex justify-center w-full">
              <GoogleAuthButton
                onSuccess={handleGoogleSuccess}
                onError={handleGoogleError}
                isLoading={isAnyLoading}
              />
            </div>

            {/* Divider */}
            <div className="flex items-center gap-3 my-5">
              <div className="flex-1 h-px bg-[#E6E4DF]"></div>
              <span className="text-[11px] font-mono uppercase tracking-widest text-[#9C9A92]">
                OR
              </span>
              <div className="flex-1 h-px bg-[#E6E4DF]"></div>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label htmlFor="email" className="block text-xs font-semibold text-[#191918] mb-1.5 text-left">
                  Email
                </label>
                <Input
                  id="email"
                  type="email"
                  placeholder="Enter your email"
                  className="h-11 bg-[#F4F4F0] border-[#E6E4DF] text-[#191918] placeholder:text-[#9C9A92] focus:border-[#191918] focus:bg-white focus-visible:ring-0 focus-visible:ring-offset-0 rounded-xl text-sm px-4"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  disabled={isAnyLoading}
                />
              </div>

              <div>
                <label htmlFor="password" className="block text-xs font-semibold text-[#191918] mb-1.5 text-left">
                  Password
                </label>
                <div className="relative">
                  <Input
                    id="password"
                    type={isPasswordVisible ? 'text' : 'password'}
                    placeholder="Enter your password"
                    className="h-11 bg-[#F4F4F0] border-[#E6E4DF] text-[#191918] placeholder:text-[#9C9A92] focus:border-[#191918] focus:bg-white focus-visible:ring-0 focus-visible:ring-offset-0 pr-10 rounded-xl text-sm px-4"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    disabled={isAnyLoading}
                  />
                  <button
                    type="button"
                    onClick={() => setIsPasswordVisible(!isPasswordVisible)}
                    className="absolute right-3 top-3 text-[#9C9A92] hover:text-[#191918] transition-colors"
                    tabIndex={-1}
                    disabled={isAnyLoading}
                  >
                    {isPasswordVisible ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
                <div className="flex items-center justify-end mt-1.5">
                  <a
                    href="#forgot-password"
                    onClick={(e) => {
                      e.preventDefault();
                      toast.info('Password reset instructions will be sent to your email.');
                    }}
                    className="text-xs text-[#666560] hover:text-[#191918] transition-colors"
                  >
                    Forgot password?
                  </a>
                </div>
              </div>

              {/* Main Solid CTA Button */}
              <button
                type="submit"
                className="w-full h-11 bg-[#191918] hover:bg-[#333330] text-white font-medium rounded-xl transition-colors flex items-center justify-center gap-2 text-sm shadow-sm disabled:opacity-50 disabled:cursor-not-allowed mt-2"
                disabled={isAnyLoading}
              >
                {isLoading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin text-white" />
                    Signing in...
                  </>
                ) : (
                  'Sign in'
                )}
              </button>
            </form>

            {/* Switch to Register */}
            <div className="mt-5 text-center">
              <Link
                to="/register"
                className="text-xs text-[#666560] hover:text-[#191918] transition-colors inline-block"
              >
                Need a StudyAlone account?{' '}
                <span className="underline font-medium text-[#191918] underline-offset-4">
                  Register now
                </span>
              </Link>
            </div>
          </div>

          {/* Secondary Action Below Box */}
          <div className="mt-6">
            <button
              type="button"
              className="bg-[#ECEAE4] hover:bg-[#E2DFD7] text-[#191918] text-xs font-medium py-2.5 px-5 rounded-full transition-colors cursor-pointer border border-[#E0DDD5] flex items-center gap-2"
              onClick={async () => {
                try {
                  setIsLoading(true);
                  await loginAsGuest();
                  navigate('/dashboard');
                } catch {
                  // Handled
                } finally {
                  setIsLoading(false);
                }
              }}
              disabled={isAnyLoading}
            >
              Continue as Guest
            </button>
          </div>
        </div>

        {/* Right Column: Perfectly Aligned Video Showcase */}
        <div className="lg:col-span-6 hidden lg:flex justify-center items-center h-full">
          <AuthImageSlider />
        </div>
      </main>

      </div>

      {/* Section 2: Membership & Pricing Tiers */}
      <div id="pricing-section">
        <AuthPricingSection />
      </div>

      {/* Footer */}
      <footer className="w-full px-6 sm:px-12 py-6 text-center text-[11px] text-[#9C9A92] border-t border-[#E6E4DF] bg-white">
        By continuing, you agree to StudyAlone’s{' '}
        <Link to="/terms-of-service" className="underline hover:text-[#191918] transition-colors">
          Terms of Service
        </Link>{' '}
        and{' '}
        <Link to="/privacy-policy" className="underline hover:text-[#191918] transition-colors">
          Privacy Policy
        </Link>
        .
      </footer>
    </div>
  );
}
