'use client';

import { FlutedGlass } from "@/components/ui/FlutedGlass";
import React, { useState, FormEvent, useEffect } from 'react';
import Link from 'next/link';
import { LogoIcon } from "@/components/ui/Logo";
import { useRouter } from 'next/navigation';
import { motion } from 'motion/react';
import { Eye, EyeOff, ArrowRight, Loader2, AlertCircle, CheckCircle2, Mail, Lock } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { useAuthStore } from '@/features/auth/store/useAuthstore';
import { getAuthErrorMessage } from '@/features/auth/lib/errors';
import { validateEmail, validatePassword, validateConfirmPassword } from '@/features/auth/lib/validation';

export default function SignupPage() {
  const router = useRouter();

  const user = useAuthStore((state) => state.user);
  const login = useAuthStore((state) => state.login);

  useEffect(() => {
    if (user) {
      router.replace('/app/contracts/new');
    }
  }, [user, router]);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [emailConfirmation, setEmailConfirmation] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<{ email?: string; password?: string; confirmPassword?: string }>({});

  if (user) {
    return (
      <div className="auth-screen glass-surface min-h-screen flex items-center justify-center">
        <FlutedGlass />
        <Loader2 className="w-6 h-6 animate-spin text-[#54437d]" />
      </div>
    );
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError('');
    setFieldErrors({});

    const emailResult = validateEmail(email);
    const passwordResult = validatePassword(password);
    const confirmResult = validateConfirmPassword(password, confirmPassword);

    if (!emailResult.valid || !passwordResult.valid || !confirmResult.valid) {
      setFieldErrors({
        email: emailResult.valid ? undefined : emailResult.error,
        password: passwordResult.valid ? undefined : passwordResult.error,
        confirmPassword: confirmResult.valid ? undefined : confirmResult.error,
      });
      return;
    }

    setLoading(true);

    try {
      const supabase = await createClient();
      const { data, error: authError } = await supabase.auth.signUp({
        email: email.trim(),
        password,
      });

      if (authError) {
        setError(getAuthErrorMessage(authError));
        setLoading(false);
        return;
      }

      if (data.user && data.user.identities && data.user.identities.length === 0) {
        setError('An account with this email already exists. Try logging in instead.');
        setLoading(false);
        return;
      }

      if (!data.session) {
        setEmailConfirmation(true);
        setLoading(false);
        return;
      }

      if (data.user && data.session) {
        login(
          {
            id: data.user.id,
            email: data.user.email ?? '',
            name: data.user.user_metadata?.name || data.user.email?.split('@')[0] || 'User',
          },
          data.session.access_token
        );
      }

      router.push('/app/contracts/new');
    } catch {
      setError('Something went wrong. Please try again.');
      setLoading(false);
    }
  }

  const getPasswordStrength = (pwd: string) => {
    let score = 0;
    if (pwd.length >= 8) score++;
    if (/[A-Z]/.test(pwd)) score++;
    if (/[0-9]/.test(pwd)) score++;
    if (/[^A-Za-z0-9]/.test(pwd)) score++;

    if (score >= 3) return { level: 'strong', label: 'Strong', width: '100%', color: 'bg-emerald-500' };
    if (score >= 2) return { level: 'fair', label: 'Fair', width: '66%', color: 'bg-amber-500' };
    return { level: 'weak', label: 'Weak', width: '33%', color: 'bg-rose-500' };
  };

  const strength = getPasswordStrength(password);

  if (emailConfirmation) {
    return (
      <div className="auth-screen glass-surface min-h-screen text-[#484754] flex flex-col items-center justify-center relative px-4 py-8">
        <FlutedGlass />
        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
          className="auth-column w-full relative z-10"
        >
          <div className="auth-card text-center select-text">
            <div className="w-12 h-12 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center mx-auto mb-4">
              <CheckCircle2 className="w-6 h-6 text-emerald-700" />
            </div>
            <h1 className="text-xl font-semibold text-[#171721] tracking-tight mb-2">
              Verification Email Sent
            </h1>
            <p className="text-[#484754] text-xs leading-relaxed mb-2">
              We&apos;ve sent a verification link to
            </p>
            <p className="text-[#171721] font-mono text-xs mb-4 bg-[#fffefa] border border-[#d6d3db] rounded py-1.5 px-3 inline-block">
              {email}
            </p>
            <p className="text-[#625f70] text-[11px] leading-relaxed mb-5">
              Click the link in the email to activate your account. If you don&apos;t see it, check your spam folder.
            </p>
            <Link
              href="/login"
              className="inline-flex items-center justify-center gap-2 bg-[#16171b] hover:bg-[#393043] text-white font-medium py-2 px-4 rounded-md text-xs transition-colors shadow-sm"
            >
              <span>Return to Login</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="auth-screen glass-surface min-h-screen text-[#484754] flex flex-col items-center justify-center relative px-4 py-8 select-none">
      <FlutedGlass />
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
        className="auth-column w-full relative z-10"
      >
        {/* Logo */}
        <Link href="/" className="auth-brand brand-block">
          <LogoIcon size={27} />
          <span className="font-semibold tracking-tight">LegalGPT</span>
        </Link>

        {/* Card */}
        <div className="auth-card select-text">
          {/* Header */}
          <div className="text-center mb-6">
            <h1 className="text-xl font-semibold text-[#171721] tracking-tight mb-1">
              Create Workspace Account
            </h1>
            <p className="text-[#625f70] text-xs">
              Start reviewing contracts with AI-assisted tools
            </p>
          </div>

          {/* Error banner */}
          {error && (
            <motion.div
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex items-start gap-2 bg-rose-500/10 border border-rose-500/20 text-rose-700 rounded-md px-3 py-2.5 mb-4 text-xs font-mono"
            >
              <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
              <span>{error}</span>
            </motion.div>
          )}

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            {/* Email field */}
            <div className="flex flex-col gap-1.5">
              <label htmlFor="signup-email" className="text-[10px] font-bold uppercase tracking-wider text-[#534d5f]">
                Email Address
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#625f70] pointer-events-none" />
                <input
                  id="signup-email"
                  type="email"
                  autoComplete="email"
                  placeholder="counsel@firm.com"
                  value={email}
                  onChange={(e) => { setEmail(e.target.value); setFieldErrors(prev => ({ ...prev, email: undefined })); }}
                  className={`w-full bg-[#fffefa] border ${fieldErrors.email ? 'border-rose-500/50' : 'border-[#c4c1ca]'} rounded-md pl-9 pr-3 py-2 text-[#171721] text-xs placeholder-[#625f70] focus:outline-none focus:border-[#54437d] focus:ring-1 focus:ring-[#54437d] transition-colors`}
                />
              </div>
              {fieldErrors.email && (
                <span className="text-rose-700 text-[10px] font-mono mt-0.5">{fieldErrors.email}</span>
              )}
            </div>

            {/* Password field */}
            <div className="flex flex-col gap-1.5">
              <label htmlFor="signup-password" className="text-[10px] font-bold uppercase tracking-wider text-[#534d5f]">
                Password
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#625f70] pointer-events-none" />
                <input
                  id="signup-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  placeholder="Create a strong password"
                  value={password}
                  onChange={(e) => { setPassword(e.target.value); setFieldErrors(prev => ({ ...prev, password: undefined })); }}
                  className={`w-full bg-[#fffefa] border ${fieldErrors.password ? 'border-rose-500/50' : 'border-[#c4c1ca]'} rounded-md pl-9 pr-10 py-2 text-[#171721] text-xs placeholder-[#625f70] focus:outline-none focus:border-[#54437d] focus:ring-1 focus:ring-[#54437d] transition-colors`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-[#625f70] hover:text-[#484754] transition-colors rounded cursor-pointer"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                </button>
              </div>
              {fieldErrors.password && (
                <span className="text-rose-700 text-[10px] font-mono mt-0.5">{fieldErrors.password}</span>
              )}
              {/* Password strength meter */}
              {password && (
                <div className="flex items-center gap-2 mt-1">
                  <div className="flex-1 h-1 bg-[#141923] rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${strength.color}`}
                      style={{ width: strength.width }}
                    />
                  </div>
                  <span className={`text-[10px] font-mono ${
                    strength.level === 'strong' ? 'text-emerald-700' :
                    strength.level === 'fair' ? 'text-amber-700' : 'text-rose-700'
                  }`}>
                    {strength.label}
                  </span>
                </div>
              )}
            </div>

            {/* Confirm password field */}
            <div className="flex flex-col gap-1.5">
              <label htmlFor="signup-confirm-password" className="text-[10px] font-bold uppercase tracking-wider text-[#534d5f]">
                Confirm Password
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#625f70] pointer-events-none" />
                <input
                  id="signup-confirm-password"
                  type={showConfirmPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  placeholder="Re-enter password"
                  value={confirmPassword}
                  onChange={(e) => { setConfirmPassword(e.target.value); setFieldErrors(prev => ({ ...prev, confirmPassword: undefined })); }}
                  className={`w-full bg-[#fffefa] border ${fieldErrors.confirmPassword ? 'border-rose-500/50' : 'border-[#c4c1ca]'} rounded-md pl-9 pr-10 py-2 text-[#171721] text-xs placeholder-[#625f70] focus:outline-none focus:border-[#54437d] focus:ring-1 focus:ring-[#54437d] transition-colors`}
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-[#625f70] hover:text-[#484754] transition-colors rounded cursor-pointer"
                  aria-label={showConfirmPassword ? 'Hide password' : 'Show password'}
                >
                  {showConfirmPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                </button>
              </div>
              {fieldErrors.confirmPassword && (
                <span className="text-rose-700 text-[10px] font-mono mt-0.5">{fieldErrors.confirmPassword}</span>
              )}
            </div>

            {/* Submit button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full flex items-center justify-center gap-2 bg-[#16171b] hover:bg-[#393043] disabled:opacity-40 disabled:cursor-not-allowed text-white font-medium py-2.5 rounded-md text-xs transition-colors shadow-sm mt-1 focus-ring cursor-pointer"
            >
              {loading ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>Creating Account…</span>
                </>
              ) : (
                <>
                  <span>Create Workspace Account</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </>
              )}
            </button>
          </form>
        </div>

        {/* Footer link */}
        <p className="text-center text-xs text-[#625f70] mt-5">
          Already have an account?{' '}
          <Link
            href="/login"
            className="text-[#54437d] font-medium hover:underline transition-colors"
          >
            Sign in
          </Link>
        </p>
      </motion.div>
    </div>
  );
}
