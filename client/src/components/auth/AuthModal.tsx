import React, { useState, useRef } from 'react';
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
import { useAuthStore, DEFAULT_ADMIN_USER } from '../../store/authStore';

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
  const { login, register, googleLogin, resetPassword, isLoading } = useAuthStore();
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

  const emailInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  const handleModalClose = () => {
    setError(null);
    setSuccessMsg(null);
    setPassword('');
    setConfirmPassword('');
    onClose();
  };

  const switchMode = (newMode: 'login' | 'register' | 'forgot') => {
    setMode(newMode);
    setError(null);
    setSuccessMsg(null);
    setPassword('');
    setConfirmPassword('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);

    const cleanEmail = email.trim();
    if (!cleanEmail) {
      setError('Please enter a valid email address.');
      emailInputRef.current?.focus();
      return;
    }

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
    }
  };

  const handleGoogleAuth = async () => {
    setError(null);
    const cleanEmail = email.trim();

    if (!cleanEmail) {
      setError('Please enter your Google email in the field below to continue.');
      emailInputRef.current?.focus();
      return;
    }

    setIsGoogleLoading(true);
    try {
      const isAvinash = cleanEmail.toLowerCase() === 'avinashkurapati10@gmail.com';
      const resolvedName =
        name.trim() ||
        (isAvinash ? 'Avinash Kurapati' : cleanEmail.split('@')[0] || 'Google User');
      const resolvedAvatar = isAvinash
        ? DEFAULT_ADMIN_USER.avatarUrl
        : `https://api.dicebear.com/7.x/bottts/svg?seed=${encodeURIComponent(cleanEmail)}`;

      await googleLogin(cleanEmail, resolvedName, resolvedAvatar);
      setIsGoogleLoading(false);
      onSuccess?.();
      handleModalClose();
    } catch (err: any) {
      setIsGoogleLoading(false);
      setError(err.message || 'Google authentication failed. Please try again.');
    }
  };

  const displayMessage =
    mode === 'forgot'
      ? 'Enter your account email and choose a new password (min. 6 characters).'
      : message || 'Please sign in to upload your resume and generate your 3D portfolio.';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/25 dark:bg-black/60 backdrop-blur-md animate-in fade-in">
      {/* Modal Container matching exact reference image */}
      <div className="w-full max-w-[460px] bg-white/95 dark:bg-slate-900/95 backdrop-blur-3xl rounded-[32px] p-6 sm:p-7 border border-white/90 dark:border-white/10 shadow-[0_24px_64px_-12px_rgba(0,0,0,0.18),0_12px_28px_-8px_rgba(120,90,50,0.08)] space-y-4 text-slate-800 dark:text-slate-100 transition-all select-none">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            {/* 4-point golden sparkle emblem matching reference image */}
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-[#fffbeb] via-[#fef3c7] to-[#fde68a] dark:from-amber-950/60 dark:to-amber-900/40 border border-[#fde68a]/70 dark:border-amber-700/50 shadow-[0_4px_14px_rgba(245,158,11,0.2)] flex items-center justify-center flex-shrink-0">
              <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none">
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
            <div className="text-left">
              <h3 className="font-black text-base sm:text-[17px] text-slate-900 dark:text-white tracking-tight leading-tight">
                {mode === 'login'
                  ? 'Sign In to FolioVerse'
                  : mode === 'register'
                  ? 'Create Account'
                  : 'Reset Password'}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 font-normal leading-tight mt-0.5">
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
            className="w-9 h-9 rounded-full bg-slate-100/80 hover:bg-slate-200/80 dark:bg-slate-800 dark:hover:bg-slate-700 border border-slate-200/60 dark:border-slate-700 flex items-center justify-center text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white transition cursor-pointer flex-shrink-0"
            aria-label="Close modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Warm Peach/Amber Alert Banner with 4-point Star */}
        <div className="p-3.5 px-4 rounded-2xl bg-gradient-to-r from-[#fef3e2] via-[#fff7ed] to-[#fef3e2] dark:from-amber-950/40 dark:via-orange-950/30 dark:to-amber-950/40 border border-[#fed7aa]/70 dark:border-amber-800/40 text-slate-700 dark:text-amber-200 text-xs font-medium flex items-center gap-3 shadow-xs">
          <svg className="w-4 h-4 flex-shrink-0" viewBox="0 0 24 24" fill="none">
            <path
              d="M12 2C12 7.5 7.5 12 2 12C7.5 12 12 16.5 12 22C12 16.5 16.5 12 22 12C16.5 12 12 7.5 12 2Z"
              fill="#f59e0b"
            />
          </svg>
          <span className="leading-snug">{displayMessage}</span>
        </div>

        {/* Error / Success Feedback */}
        {error && (
          <div className="p-3 rounded-2xl bg-rose-500/10 border border-rose-500/20 text-rose-600 dark:text-rose-400 text-xs font-medium text-left">
            {error}
          </div>
        )}

        {successMsg && (
          <div className="p-3 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-700 dark:text-emerald-400 text-xs font-medium text-left">
            {successMsg}
          </div>
        )}

        {/* Continue with Google Button */}
        {mode !== 'forgot' && (
          <>
            <button
              type="button"
              disabled={isGoogleLoading || isLoading}
              onClick={handleGoogleAuth}
              className="w-full py-3 px-5 rounded-full bg-white/95 dark:bg-slate-800/90 hover:bg-white dark:hover:bg-slate-800 border border-slate-200/90 dark:border-slate-700 text-slate-800 dark:text-slate-200 font-semibold text-xs sm:text-[13px] flex items-center justify-between shadow-xs hover:shadow-sm transition cursor-pointer group disabled:opacity-60"
            >
              <div className="flex items-center gap-3">
                <svg className="w-4 h-4 flex-shrink-0" viewBox="0 0 24 24">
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
              </div>
              <span className="flex-1 text-center font-bold text-slate-800 dark:text-slate-200">
                {isGoogleLoading ? 'Connecting to Google...' : 'Continue with Google'}
              </span>
              {isGoogleLoading ? (
                <Loader2 className="w-4 h-4 animate-spin text-amber-500 flex-shrink-0" />
              ) : (
                <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-slate-700 dark:group-hover:text-slate-200 group-hover:translate-x-0.5 transition-all flex-shrink-0" />
              )}
            </button>

            {/* Inset Divider */}
            <div className="flex items-center my-3.5">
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
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block text-left">
                Your Full Name
              </label>
              <div className="relative flex items-center">
                <User className="w-4 h-4 text-slate-400 absolute left-4 pointer-events-none" />
                <input
                  type="text"
                  required
                  placeholder="Alex Vance"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full pl-11 pr-4 py-2.5 sm:py-3 rounded-full bg-slate-100/75 dark:bg-slate-800/80 border border-slate-200/90 dark:border-slate-700 text-xs sm:text-[13px] text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-400 focus:bg-white dark:focus:bg-slate-900 transition"
                />
              </div>
            </div>
          )}

          {/* Email Address */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block text-left">
              Email Address
            </label>
            <div className="relative flex items-center">
              <Mail className="w-4 h-4 text-slate-400 absolute left-4 pointer-events-none" />
              <input
                ref={emailInputRef}
                type="email"
                required
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full pl-11 pr-4 py-2.5 sm:py-3 rounded-full bg-slate-100/75 dark:bg-slate-800/80 border border-slate-200/90 dark:border-slate-700 text-xs sm:text-[13px] text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-400 focus:bg-white dark:focus:bg-slate-900 transition"
              />
            </div>
          </div>

          {/* Password (for Login and Register) */}
          {mode !== 'forgot' && (
            <div className="space-y-1.5">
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
              <div className="relative flex items-center">
                <Lock className="w-4 h-4 text-slate-400 absolute left-4 pointer-events-none" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-11 pr-11 py-2.5 sm:py-3 rounded-full bg-slate-100/75 dark:bg-slate-800/80 border border-slate-200/90 dark:border-slate-700 text-xs sm:text-[13px] text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-400 focus:bg-white dark:focus:bg-slate-900 transition"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 transition cursor-pointer p-0.5"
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
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block text-left">
                  New Password
                </label>
                <div className="relative flex items-center">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-4 pointer-events-none" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    placeholder="At least 6 characters"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full pl-11 pr-11 py-2.5 sm:py-3 rounded-full bg-slate-100/75 dark:bg-slate-800/80 border border-slate-200/90 dark:border-slate-700 text-xs sm:text-[13px] text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-400 focus:bg-white dark:focus:bg-slate-900 transition"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 transition cursor-pointer p-0.5"
                    title={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block text-left">
                  Confirm New Password
                </label>
                <div className="relative flex items-center">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-4 pointer-events-none" />
                  <input
                    type={showConfirmPassword ? 'text' : 'password'}
                    required
                    placeholder="Repeat new password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="w-full pl-11 pr-11 py-2.5 sm:py-3 rounded-full bg-slate-100/75 dark:bg-slate-800/80 border border-slate-200/90 dark:border-slate-700 text-xs sm:text-[13px] text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-400 focus:bg-white dark:focus:bg-slate-900 transition"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute right-4 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 transition cursor-pointer p-0.5"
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
            disabled={isLoading || isGoogleLoading}
            className="w-full py-3 sm:py-3.5 rounded-full bg-[#1c1f24] hover:bg-black text-white font-bold text-xs sm:text-[13px] shadow-md hover:shadow-lg transition-all duration-200 hover:scale-[1.01] active:scale-[0.99] disabled:opacity-50 cursor-pointer flex items-center justify-center gap-2 group mt-2"
          >
            <span>
              {isLoading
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
