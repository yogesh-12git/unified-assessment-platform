import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import {
  GraduationCap,
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  ShieldCheck,
  Briefcase,
  KeyRound,
} from 'lucide-react';

export const LoginPage: React.FC = () => {
  const { login, currentUser, isAuthenticated } = useAuth();
  const { addToast } = useData();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  // If already authenticated, redirect to the user's authorized role view
  useEffect(() => {
    if (isAuthenticated && currentUser) {
      if (currentUser.role === 'student') navigate('/student-dashboard', { replace: true });
      else if (currentUser.role === 'instructor') navigate('/instructor-dashboard', { replace: true });
      else if (currentUser.role === 'admin') navigate('/admin-dashboard', { replace: true });
    }
  }, [isAuthenticated, currentUser, navigate]);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!email.trim() || !password.trim()) {
      setError('Invalid email or password.');
      return;
    }

    setLoading(true);
    setTimeout(() => {
      const res = login(email, password, rememberMe);
      setLoading(false);

      if (res.success && res.user) {
        addToast('success', 'Welcome Back', 'Authentication successful.');
        if (res.user.role === 'student') {
          navigate('/student-dashboard');
        } else if (res.user.role === 'instructor') {
          navigate('/instructor-dashboard');
        } else if (res.user.role === 'admin') {
          navigate('/admin-dashboard');
        }
      } else {
        setError(res.error || 'Invalid email or password.');
      }
    }, 250);
  };

  const handleForgotPassword = () => {
    addToast(
      'info',
      'Password Reset Link',
      'A secure credential reset token has been dispatched to your university email address.'
    );
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col justify-center py-12 sm:px-6 lg:px-8 transition-colors">
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center">
        <div className="mx-auto w-14 h-14 rounded-2xl bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center text-white shadow-lg shadow-blue-600/25 mb-4">
          <GraduationCap className="w-8 h-8" />
        </div>
        <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
          Unified Assessment Platform
        </h2>
        <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
          Institutional Examination & Evaluation Portal
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md px-4">
        <div className="bg-white dark:bg-slate-900 py-8 px-6 sm:px-10 shadow-xl border border-slate-200/80 dark:border-slate-800 rounded-3xl">
          
          {/* Institutional Credentials Reference */}
          <div className="mb-6 p-4 bg-slate-50 dark:bg-slate-800/40 rounded-2xl border border-slate-200/80 dark:border-slate-700">
            <div className="flex items-center gap-1.5 mb-2.5">
              <KeyRound className="w-3.5 h-3.5 text-blue-600" />
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                Institutional Accounts Reference
              </span>
            </div>
            <div className="space-y-2 text-xs">
              <div className="p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800 flex items-center justify-between">
                <div>
                  <span className="font-bold text-blue-600 dark:text-blue-400 block text-[11px]">Student Account</span>
                  <span className="text-slate-700 dark:text-slate-200 font-mono text-[11px]">student@university.edu</span>
                </div>
                <span className="text-[11px] text-slate-500 font-mono">password123</span>
              </div>

              <div className="p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800 flex items-center justify-between">
                <div>
                  <span className="font-bold text-emerald-600 dark:text-emerald-400 block text-[11px]">Instructor Account</span>
                  <span className="text-slate-700 dark:text-slate-200 font-mono text-[11px]">instructor@university.edu</span>
                </div>
                <span className="text-[11px] text-slate-500 font-mono">password123</span>
              </div>

              <div className="p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800 flex items-center justify-between">
                <div>
                  <span className="font-bold text-indigo-600 dark:text-indigo-400 block text-[11px]">Administrator Account</span>
                  <span className="text-slate-700 dark:text-slate-200 font-mono text-[11px]">admin@university.edu</span>
                </div>
                <span className="text-[11px] text-slate-500 font-mono">password123</span>
              </div>
            </div>
            <p className="text-[10px] text-slate-400 mt-2 text-center">
              Please enter your institutional credentials below to sign in.
            </p>
          </div>

          {error && (
            <div
              id="login-error-alert"
              className="mb-4 p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-xs font-medium text-rose-700 dark:text-rose-300"
            >
              {error}
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label
                htmlFor="login-email"
                className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1.5"
              >
                University Email Address
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                  <Mail className="w-4 h-4" />
                </div>
                <input
                  id="login-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="student@university.edu"
                  className="w-full pl-10 pr-4 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm text-slate-900 dark:text-white placeholder-slate-400 focus:outline-hidden focus:ring-2 focus:ring-blue-500 transition-colors"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="login-password"
                className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1.5"
              >
                Password
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                  <Lock className="w-4 h-4" />
                </div>
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className="w-full pl-10 pr-10 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm text-slate-900 dark:text-white placeholder-slate-400 focus:outline-hidden focus:ring-2 focus:ring-blue-500 transition-colors"
                />
                <button
                  type="button"
                  id="toggle-password-visibility"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between pt-1">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  id="remember-me-checkbox"
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="w-4 h-4 rounded text-blue-600 focus:ring-blue-500 border-slate-300 dark:border-slate-700 dark:bg-slate-800"
                />
                <span className="text-xs text-slate-600 dark:text-slate-400 font-medium">
                  Remember me
                </span>
              </label>

              <button
                type="button"
                id="forgot-password-btn"
                onClick={handleForgotPassword}
                className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline cursor-pointer"
              >
                Forgot password?
              </button>
            </div>

            <button
              type="submit"
              id="login-submit-btn"
              disabled={loading}
              className="w-full flex items-center justify-center gap-2 py-3 px-4 bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm rounded-xl shadow-md shadow-blue-600/25 transition-all cursor-pointer disabled:opacity-50"
            >
              {loading ? (
                <span>Authenticating...</span>
              ) : (
                <>
                  <span>Sign In</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          <div className="mt-6 text-center text-xs text-slate-500 dark:text-slate-400">
            Don't have an institutional account?{' '}
            <Link
              to="/signup"
              className="font-bold text-blue-600 dark:text-blue-400 hover:underline"
            >
              Sign Up here
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
