import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  X,
  Lock,
  Mail,
  User,
  ArrowRight,
  Eye,
  EyeOff,
  Loader2,
} from 'lucide-react';
import { useAuthStore } from '../../store/authStore';
import { API_BASE } from '../../services/api';
import { dismissGoogleOneTap } from '../../utils/googleAuth';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  message?: string;
  onSuccess?: () => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  onClose,
  message,
  onSuccess,
}) => {
  const { login, register, googleLogin, resetPassword, isLoading, isAuthenticated } = useAuthStore();
  const [mode, setMode] = useState<'login' | 'register' | 'forgot'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const [isFormSubmitting, setIsFormSubmitting] = useState(false);
  const [googleClientId, setGoogleClientId] = useState<string>(
    () => (import.meta as any).env?.VITE_GOOGLE_CLIENT_ID || ''
  );

  const emailInputRef = useRef<HTMLInputElement>(null);
  const googleBtnContainerRef = useRef<HTMLDivElement>(null);
  const isGisInitializedRef = useRef(false);
  const isSubmittingRef = useRef(false);

  // Fetch Google Client ID from backend if not already set via Vite env
  useEffect(() => {
    if (!googleClientId) {
      fetch(`${API_BASE}/auth/google/config`)
        .then((res) => res.json())
        .then((data) => {
          if (data?.clientId) {
            setGoogleClientId(data.clientId);
          }
        })
        .catch(() => {});
    }
  }, [googleClientId]);

  // Immediately dismiss One Tap and close modal if user becomes authenticated
  useEffect(() => {
    if (isAuthenticated) {
      dismissGoogleOneTap();
      if (isOpen) {
        handleModalClose();
      }
    }
  }, [isAuthenticated, isOpen]);

  // Handle Google ID Token Credential Response
  const handleGoogleCredentialResponse = useCallback(
    async (response: any) => {
      if (isSubmittingRef.current || isGoogleLoading) return;

      const idToken = response?.credential;
      if (!idToken) {
        setError('Google sign-in was cancelled or failed to provide credential token.');
        return;
      }

      // Immediately cancel and dismiss Google One Tap prompt from screen
      dismissGoogleOneTap();
      isSubmittingRef.current = true;
      setIsGoogleLoading(true);
      setError(null);

      const timeoutId = setTimeout(() => {
        if (isSubmittingRef.current) {
          setIsGoogleLoading(false);
          isSubmittingRef.current = false;
          setError('Google authentication timed out. Please try again.');
        }
      }, 15000);

      try {
        await googleLogin(idToken);
        clearTimeout(timeoutId);
        setIsGoogleLoading(false);
        isSubmittingRef.current = false;
        // Enforce cleanup again after state commit
        dismissGoogleOneTap();
        onSuccess?.();
        handleModalClose();
      } catch (err: any) {
        clearTimeout(timeoutId);
        setIsGoogleLoading(false);
        isSubmittingRef.current = false;
        setError(err.message || 'Google authentication failed. Please try again.');
      }
    },
    [googleLogin, onSuccess]
  );

  // Initialize Google Identity Services (GIS) and render official button
  useEffect(() => {
    if (!isOpen || !googleClientId || isAuthenticated) {
      dismissGoogleOneTap();
      return;
    }

    let checkInterval: any = null;

    const renderGisBtn = () => {
      const google = (window as any).google;
      if (!google?.accounts?.id || !googleBtnContainerRef.current) return false;

      const containerWidth = googleBtnContainerRef.current.clientWidth || 280;
      const btnWidth = Math.min(380, Math.max(200, Math.floor(containerWidth)));

      googleBtnContainerRef.current.innerHTML = '';
      google.accounts.id.renderButton(googleBtnContainerRef.current, {
        type: 'standard',
        theme: 'outline',
        size: 'large',
        text: mode === 'register' ? 'signup_with' : 'continue_with',
        shape: 'pill',
        logo_alignment: 'left',
        width: btnWidth,
      });
      return true;
    };

    const setupGoogleGIS = () => {
      const google = (window as any).google;
      if (!google?.accounts?.id) return false;

      // Never initialize One Tap prompt if user is already authenticated
      if (useAuthStore.getState().isAuthenticated) {
        dismissGoogleOneTap();
        return true;
      }

      try {
        google.accounts.id.initialize({
          client_id: googleClientId,
          callback: handleGoogleCredentialResponse,
          auto_select: false,
          cancel_on_tap_outside: true,
        });
        isGisInitializedRef.current = true;
        renderGisBtn();

        // Never display the floating One Tap banner if already authenticated
        if (!useAuthStore.getState().isAuthenticated) {
          google.accounts.id.prompt((notification: any) => {
            if (useAuthStore.getState().isAuthenticated) {
              dismissGoogleOneTap();
            }
          });
        }

        return true;
      } catch (err) {
        console.warn('[GIS] Setup warning:', err);
        return false;
      }
    };

    if (!setupGoogleGIS()) {
      checkInterval = setInterval(() => {
        if (setupGoogleGIS()) {
          clearInterval(checkInterval);
        }
      }, 200);
    }

    const handleResize = () => {
      if (isGisInitializedRef.current) {
        renderGisBtn();
      }
    };
    window.addEventListener('resize', handleResize);

    return () => {
      if (checkInterval) clearInterval(checkInterval);
      window.removeEventListener('resize', handleResize);
      dismissGoogleOneTap();
    };
  }, [isOpen, googleClientId, mode, isAuthenticated, handleGoogleCredentialResponse]);

  if (!isOpen) return null;

  const handleModalClose = () => {
    dismissGoogleOneTap();
    setError(null);
    setSuccessMsg(null);
    setPassword('');
    setConfirmPassword('');
    setIsGoogleLoading(false);
    setIsFormSubmitting(false);
    isSubmittingRef.current = false;
    onClose();
  };

  const switchMode = (newMode: 'login' | 'register' | 'forgot') => {
    setMode(newMode);
    setError(null);
    setSuccessMsg(null);
    setPassword('');
    setConfirmPassword('');
    setIsFormSubmitting(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmittingRef.current || isFormSubmitting || isGoogleLoading) return;

    setError(null);
    setSuccessMsg(null);

    const cleanEmail = email.trim();
    if (!cleanEmail) {
      setError('Please enter a valid email address.');
      emailInputRef.current?.focus();
      return;
    }

    isSubmittingRef.current = true;
    setIsFormSubmitting(true);

    try {
      if (mode === 'login') {
        if (!password) {
          setError('Please enter your password.');
          return;
        }
        await login(cleanEmail, password);
        onSuccess?.();
        handleModalClose();
      } else if (mode === 'register') {
        const cleanName = name.trim();
        if (!cleanName) {
          setError('Please enter your full name.');
          return;
        }
        if (!password || password.length < 6) {
          setError('Password must be at least 6 characters long.');
          return;
        }
        await register(cleanName, cleanEmail, password);
        onSuccess?.();
        handleModalClose();
      } else if (mode === 'forgot') {
        if (!password || password.length < 6) {
          setError('New password must be at least 6 characters long.');
          return;
        }
        if (confirmPassword && password !== confirmPassword) {
          setError('New password and confirmation password do not match.');
          return;
        }
        await resetPassword(cleanEmail, password);
        setSuccessMsg('Password has been reset successfully! Logging you in...');
        setTimeout(() => {
          onSuccess?.();
          handleModalClose();
        }, 900);
      }
    } catch (err: any) {
      setError(err.message || 'Authentication failed. Please check your credentials.');
    } finally {
      isSubmittingRef.current = false;
      setIsFormSubmitting(false);
    }
  };

  const displayMessage =
    mode === 'forgot'
      ? 'Enter your account email and choose a new password (min. 6 characters).'
      : message || 'Please sign in to access your portfolio and dashboard.';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-slate-900/40 dark:bg-black/70 backdrop-blur-md animate-in fade-in overflow-x-hidden">
      {/* Modal Container */}
      <div className="w-full max-w-[420px] sm:max-w-[460px] max-h-[92dvh] overflow-y-auto overflow-x-hidden no-scrollbar scrollbar-none bg-white/95 dark:bg-slate-900/95 backdrop-blur-3xl rounded-2xl sm:rounded-[32px] p-3.5 sm:p-6 sm:p-7 border border-white/90 dark:border-white/10 shadow-[0_24px_64px_-12px_rgba(0,0,0,0.18),0_12px_28px_-8px_rgba(120,90,50,0.08)] space-y-3 sm:space-y-4 text-slate-800 dark:text-slate-100 transition-all select-none box-border">
        {/* Header */}
        <div className="flex items-center justify-between gap-2 min-w-0">
          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0 flex-1">
            {/* 4-point golden sparkle emblem */}
            <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl sm:rounded-2xl bg-gradient-to-tr from-[#fffbeb] via-[#fef3c7] to-[#fde68a] dark:from-amber-950/60 dark:to-amber-900/40 border border-[#fde68a]/70 dark:border-amber-700/50 shadow-[0_4px_14px_rgba(245,158,11,0.2)] flex items-center justify-center flex-shrink-0">
              <svg className="w-5 h-5 sm:w-6 sm:h-6" viewBox="0 0 24 24" fill="none">
                <defs>
                  <linearGradient id="starEmblemGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#f59e0b" />
                    <stop offset="50%" stopColor="#f97316" />
                    <stop offset="100%" stopColor="#d97706" />
                  </linearGradient>
                </defs>
                <path
                  d="M12 2C12 7.5 7.5 12 2 12C7.5 12 12 16.5 12 22C12 16.5 16.5 12 22 12C16.5 12 12 7.5 12 2Z"
                  fill="url(#starEmblemGrad)"
                />
              </svg>
            </div>
            <div className="text-left min-w-0 flex-1">
              <h3 className="font-black text-sm sm:text-base md:text-[17px] text-slate-900 dark:text-white tracking-tight leading-tight truncate">
                {mode === 'login'
                  ? 'Sign In to FolioVerse'
                  : mode === 'register'
                  ? 'Create Account'
                  : 'Reset Password'}
              </h3>
              <p className="text-[11px] sm:text-xs text-slate-500 dark:text-slate-400 font-normal leading-tight mt-0.5 line-clamp-2 break-words">
                {mode === 'forgot'
                  ? 'Set a new password to recover and access your portfolios'
                  : 'Save your 3D portfolios & sync to your computer'}
              </p>
            </div>
          </div>

          {/* Clean Circular Close Button */}
          <button
            type="button"
            onClick={handleModalClose}
            className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-slate-100/80 hover:bg-slate-200/80 dark:bg-slate-800 dark:hover:bg-slate-700 border border-slate-200/60 dark:border-slate-700 flex items-center justify-center text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white transition cursor-pointer flex-shrink-0"
            aria-label="Close modal"
          >
            <X className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
          </button>
        </div>

        {/* Warm Peach/Amber Alert Banner */}
        <div className="p-2.5 sm:p-3.5 px-3 sm:px-4 rounded-2xl bg-gradient-to-r from-[#fef3e2] via-[#fff7ed] to-[#fef3e2] dark:from-amber-950/40 dark:via-orange-950/30 dark:to-amber-950/40 border border-[#fed7aa]/70 dark:border-amber-800/40 text-slate-700 dark:text-amber-200 text-[11px] sm:text-xs font-medium flex items-center gap-2.5 sm:gap-3 shadow-xs min-w-0">
          <svg className="w-4 h-4 flex-shrink-0" viewBox="0 0 24 24" fill="none">
            <path
              d="M12 2C12 7.5 7.5 12 2 12C7.5 12 12 16.5 12 22C12 16.5 16.5 12 22 12C16.5 12 12 7.5 12 2Z"
              fill="#f59e0b"
            />
          </svg>
          <span className="leading-snug break-words min-w-0 flex-1">{displayMessage}</span>
        </div>

        {/* Error / Success Feedback */}
        {error && (
          <div className="p-2.5 sm:p-3 rounded-2xl bg-rose-500/10 border border-rose-500/20 text-rose-600 dark:text-rose-400 text-xs font-medium text-left break-words">
            {error}
          </div>
        )}

        {successMsg && (
          <div className="p-2.5 sm:p-3 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-700 dark:text-emerald-400 text-xs font-medium text-left break-words">
            {successMsg}
          </div>
        )}

        {/* Google Identity Services (GIS) Sign-In Button */}
        {mode !== 'forgot' && (
          <>
            <div className="relative w-full min-h-[44px] flex items-center justify-center overflow-hidden">
              <div
                ref={googleBtnContainerRef}
                data-gis-button="true"
                className={`w-full max-w-full flex items-center justify-center transition-opacity duration-200 overflow-hidden [&>div]:max-w-full [&_iframe]:!max-w-full [&_iframe]:!rounded-full ${
                  isGoogleLoading ? 'opacity-0 pointer-events-none' : 'opacity-100'
                }`}
              />

              {isGoogleLoading && (
                <div className="absolute inset-0 w-full py-2.5 px-4 rounded-full bg-white dark:bg-slate-800 border border-slate-200/90 dark:border-slate-700 text-slate-800 dark:text-slate-200 font-semibold text-xs sm:text-[13px] flex items-center justify-center gap-2 shadow-xs z-10 animate-in fade-in duration-150">
                  <Loader2 className="w-4 h-4 animate-spin text-amber-500 flex-shrink-0" />
                  <span>Verifying Google account...</span>
                </div>
              )}
            </div>

            {/* Inset Divider */}
            <div className="flex items-center my-2.5 sm:my-3.5">
              <div className="flex-1 border-t border-slate-200 dark:border-slate-800" />
              <span className="px-3 text-[10px] sm:text-[11px] font-semibold text-slate-400 dark:text-slate-500 tracking-wider uppercase">
                OR EMAIL
              </span>
              <div className="flex-1 border-t border-slate-200 dark:border-slate-800" />
            </div>
          </>
        )}

        {/* Credentials Form */}
        <form onSubmit={handleSubmit} className="space-y-3">
          {mode === 'register' && (
            <div className="space-y-1 sm:space-y-1.5 min-w-0">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block text-left">
                Your Full Name
              </label>
              <div className="relative flex items-center min-w-0">
                <User className="w-4 h-4 text-slate-400 absolute left-3.5 sm:left-4 pointer-events-none" />
                <input
                  type="text"
                  required
                  placeholder="Alex Vance"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full min-w-0 pl-10 sm:pl-11 pr-4 py-2 sm:py-2.5 sm:py-3 rounded-full bg-slate-100/75 dark:bg-slate-800/80 border border-slate-200/90 dark:border-slate-700 text-xs sm:text-[13px] text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-400 focus:bg-white dark:focus:bg-slate-900 transition"
                />
              </div>
            </div>
          )}

          {/* Email Address */}
          <div className="space-y-1 sm:space-y-1.5 min-w-0">
            <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block text-left">
              Email Address
            </label>
            <div className="relative flex items-center min-w-0">
              <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 sm:left-4 pointer-events-none" />
              <input
                ref={emailInputRef}
                type="email"
                required
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full min-w-0 pl-10 sm:pl-11 pr-4 py-2 sm:py-2.5 sm:py-3 rounded-full bg-slate-100/75 dark:bg-slate-800/80 border border-slate-200/90 dark:border-slate-700 text-xs sm:text-[13px] text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-400 focus:bg-white dark:focus:bg-slate-900 transition"
              />
            </div>
          </div>

          {/* Password (for Login and Register) */}
          {mode !== 'forgot' && (
            <div className="space-y-1 sm:space-y-1.5 min-w-0">
              <div className="flex justify-between items-center text-xs">
                <label className="font-bold text-slate-700 dark:text-slate-300">Password</label>
                {mode === 'login' && (
                  <button
                    type="button"
                    onClick={() => switchMode('forgot')}
                    className="text-amber-600 dark:text-amber-400 font-semibold hover:underline text-[11px] cursor-pointer"
                  >
                    Forgot?
                  </button>
                )}
              </div>
              <div className="relative flex items-center min-w-0">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 sm:left-4 pointer-events-none" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full min-w-0 pl-10 sm:pl-11 pr-10 sm:pr-11 py-2 sm:py-2.5 sm:py-3 rounded-full bg-slate-100/75 dark:bg-slate-800/80 border border-slate-200/90 dark:border-slate-700 text-xs sm:text-[13px] text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-400 focus:bg-white dark:focus:bg-slate-900 transition"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 sm:right-4 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 transition cursor-pointer p-0.5"
                  title={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
          )}

          {/* New Password & Confirm Password (for Forgot / Reset Mode) */}
          {mode === 'forgot' && (
            <>
              <div className="space-y-1 sm:space-y-1.5 min-w-0">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block text-left">
                  New Password
                </label>
                <div className="relative flex items-center min-w-0">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 sm:left-4 pointer-events-none" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    placeholder="At least 6 characters"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full min-w-0 pl-10 sm:pl-11 pr-10 sm:pr-11 py-2 sm:py-2.5 sm:py-3 rounded-full bg-slate-100/75 dark:bg-slate-800/80 border border-slate-200/90 dark:border-slate-700 text-xs sm:text-[13px] text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-400 focus:bg-white dark:focus:bg-slate-900 transition"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3.5 sm:right-4 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 transition cursor-pointer p-0.5"
                    title={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div className="space-y-1 sm:space-y-1.5 min-w-0">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block text-left">
                  Confirm New Password
                </label>
                <div className="relative flex items-center min-w-0">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 sm:left-4 pointer-events-none" />
                  <input
                    type={showConfirmPassword ? 'text' : 'password'}
                    required
                    placeholder="Repeat new password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="w-full min-w-0 pl-10 sm:pl-11 pr-10 sm:pr-11 py-2 sm:py-2.5 sm:py-3 rounded-full bg-slate-100/75 dark:bg-slate-800/80 border border-slate-200/90 dark:border-slate-700 text-xs sm:text-[13px] text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-400 focus:bg-white dark:focus:bg-slate-900 transition"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute right-3.5 sm:right-4 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 transition cursor-pointer p-0.5"
                    title={showConfirmPassword ? 'Hide password' : 'Show password'}
                  >
                    {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
            </>
          )}

          {/* Submit Button */}
          <button
            type="submit"
            disabled={isFormSubmitting || isGoogleLoading}
            className="w-full min-h-[44px] py-2.5 sm:py-3.5 rounded-full bg-[#1c1f24] hover:bg-black text-white font-bold text-xs sm:text-[13px] shadow-md hover:shadow-lg transition-all duration-200 hover:scale-[1.01] active:scale-[0.99] disabled:opacity-50 cursor-pointer flex items-center justify-center gap-2 group mt-2"
          >
            <span>
              {isFormSubmitting
                ? 'Processing...'
                : mode === 'login'
                ? 'Sign In'
                : mode === 'register'
                ? 'Create Account'
                : 'Reset Password & Sign In'}
            </span>
            <ArrowRight className="w-4 h-4 text-white/90 group-hover:translate-x-0.5 transition-transform" />
          </button>
        </form>

        {/* Footer Link */}
        <div className="text-center pt-1 text-xs text-slate-500 dark:text-slate-400">
          {mode === 'login' ? (
            <span className="flex items-center justify-center gap-1.5 font-medium">
              <span>Don't have an account?</span>
              <button
                type="button"
                onClick={() => switchMode('register')}
                className="text-amber-600 dark:text-amber-400 font-bold hover:underline inline-flex items-center gap-0.5 cursor-pointer"
              >
                <span>Sign up</span>
                <ArrowRight className="w-3 h-3 inline" />
              </button>
            </span>
          ) : mode === 'register' ? (
            <span className="flex items-center justify-center gap-1.5 font-medium">
              <span>Already have an account?</span>
              <button
                type="button"
                onClick={() => switchMode('login')}
                className="text-amber-600 dark:text-amber-400 font-bold hover:underline inline-flex items-center gap-0.5 cursor-pointer"
              >
                <span>Sign in</span>
                <ArrowRight className="w-3 h-3 inline" />
              </button>
            </span>
          ) : (
            <button
              type="button"
              onClick={() => switchMode('login')}
              className="text-amber-600 dark:text-amber-400 font-bold hover:underline inline-flex items-center gap-1 cursor-pointer"
            >
              <span>Back to Sign in</span>
              <ArrowRight className="w-3 h-3 inline" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default AuthModal;
