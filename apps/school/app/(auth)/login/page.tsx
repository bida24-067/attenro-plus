"use client";

import * as React from 'react';
import { Lock, Mail, ShieldCheck } from 'lucide-react';
import { authClient } from '@/lib/auth-client';
import { SchoolCrest } from '@/components/school-crest';
import { useSchoolBrand } from '@/components/school-provider';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { useToast } from '@/components/ui/use-toast';

const ROLE_ROUTES: Record<string, string> = {
  admin: '/admin',
  head_teacher: '/head-teacher',
  teacher: '/teacher',
  student: '/student',
  parent: '/parent',
};

type LoginTab = 'password' | 'parent_otp';

export default function AttenroLoginPage() {
  const { toast } = useToast();
  const brand = useSchoolBrand();

  const [tab, setTab] = React.useState<LoginTab>('password');
  const [identifier, setIdentifier] = React.useState('');
  const [password, setPassword] = React.useState('');
  const [needsTwoFactor, setNeedsTwoFactor] = React.useState(false);
  const [totpCode, setTotpCode] = React.useState('');

  // Parent Email OTP state
  const [parentEmail, setParentEmail] = React.useState('');
  const [otpSent, setOtpSent] = React.useState(false);
  const [otpCode, setOtpCode] = React.useState('');

  const [loading, setLoading] = React.useState(false);

  const redirectUser = (user?: { role?: string; mustChangePassword?: boolean }) => {
    if (user?.mustChangePassword) {
      window.location.href = '/reset-password';
      return;
    }
    const role = user?.role || 'student';
    window.location.href = ROLE_ROUTES[role] || '/student';
  };

  const handlePasswordLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = identifier.trim();
    if (!trimmed || !password) return;

    setLoading(true);
    try {
      const isEmail = trimmed.includes('@');
      const result = isEmail
        ? await authClient.signIn.email({
            email: trimmed.toLowerCase(),
            password,
          })
        : await authClient.signIn.username({
            username: trimmed,
            password,
          });

      if (result.error) {
        toast({
          title: 'Sign-in failed',
          description: result.error.message || 'Invalid credentials.',
          variant: 'destructive',
        });
        return;
      }

      if ((result.data as { twoFactorRedirect?: boolean } | null)?.twoFactorRedirect) {
        setNeedsTwoFactor(true);
        return;
      }

      redirectUser(
        result.data?.user as { role?: string; mustChangePassword?: boolean } | undefined
      );
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyTwoFactor = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await authClient.twoFactor.verifyTotp({
        code: totpCode.trim(),
      });
      if (res.error) {
        toast({
          title: '2FA verification failed',
          description: res.error.message || 'Invalid authenticator code.',
          variant: 'destructive',
        });
        return;
      }
      const session = await authClient.getSession();
      redirectUser(
        session.data?.user as { role?: string; mustChangePassword?: boolean } | undefined
      );
    } finally {
      setLoading(false);
    }
  };

  const handleSendParentOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    const email = parentEmail.trim().toLowerCase();
    if (!email) return;

    setLoading(true);
    try {
      const res = await authClient.emailOtp.sendVerificationOtp({
        email,
        type: 'sign-in',
      });
      if (res.error) {
        toast({
          title: 'Could not send code',
          description: res.error.message || 'Ensure your parent email is registered by the school.',
          variant: 'destructive',
        });
        return;
      }
      setOtpSent(true);
      toast({
        title: 'Verification code sent',
        description: `Check ${email} for your 6-digit sign-in code.`,
      });
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyParentOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await authClient.signIn.emailOtp({
        email: parentEmail.trim().toLowerCase(),
        otp: otpCode.trim(),
      });
      if (res.error) {
        toast({
          title: 'Invalid code',
          description: res.error.message || 'Code expired or incorrect.',
          variant: 'destructive',
        });
        return;
      }
      redirectUser(
        res.data?.user as { role?: string; mustChangePassword?: boolean } | undefined
      );
    } finally {
      setLoading(false);
    }
  };

  const handleSocialSignIn = async (provider: 'google' | 'microsoft') => {
    setLoading(true);
    try {
      await authClient.signIn.social({
        provider,
        callbackURL: '/',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-canvas p-4">
      <Card className="w-full max-w-md border-borderSubtle bg-white p-6 shadow-sm sm:p-8">
        <div className="mb-6 text-center">
          <div className="mx-auto mb-3 flex justify-center">
            <SchoolCrest size="md" subtitle={brand.formNames.join(' · ') || 'School Portal'} />
          </div>
          <h1 className="mt-1 text-2xl font-bold text-textPrimary">Portal Sign In</h1>
          <p className="mt-1 text-xs text-textMuted">
            Sign in with your school-invited account.
          </p>
        </div>

        {!needsTwoFactor && (
          <div className="mb-5 grid grid-cols-2 gap-1 rounded-lg border border-borderSubtle bg-canvas p-1">
            <button
              type="button"
              onClick={() => setTab('password')}
              className={`rounded-md py-1.5 text-xs font-semibold transition-colors ${
                tab === 'password'
                  ? 'bg-gisNavy text-white'
                  : 'text-textMuted hover:text-textPrimary'
              }`}
            >
              Staff / Student
            </button>
            <button
              type="button"
              onClick={() => setTab('parent_otp')}
              className={`rounded-md py-1.5 text-xs font-semibold transition-colors ${
                tab === 'parent_otp'
                  ? 'bg-gisNavy text-white'
                  : 'text-textMuted hover:text-textPrimary'
              }`}
            >
              Parent Email Code
            </button>
          </div>
        )}

        {needsTwoFactor ? (
          <form onSubmit={handleVerifyTwoFactor} className="space-y-4">
            <div className="flex items-center gap-2 rounded-md border border-borderSubtle bg-canvas p-3 text-xs text-textMuted">
              <ShieldCheck className="h-4 w-4 shrink-0 text-gisNavy" />
              <span>Two-factor authentication is required for your account.</span>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-textPrimary">
                6-Digit Authenticator Code
              </label>
              <Input
                type="text"
                inputMode="numeric"
                maxLength={6}
                value={totpCode}
                onChange={(e) => setTotpCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                placeholder="123456"
                className="font-mono tracking-[0.3em]"
                required
              />
            </div>
            <Button type="submit" disabled={loading} className="w-full">
              {loading ? 'Verifying...' : 'Verify & Continue'}
            </Button>
          </form>
        ) : tab === 'password' ? (
          <form onSubmit={handlePasswordLogin} className="space-y-4">
            <div>
              <label className="mb-1 block text-xs font-semibold text-textPrimary">
                Username or Email
              </label>
              <Input
                type="text"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder="e.g. name@school.edu or student ID"
                autoComplete="username"
                required
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-textPrimary">
                Password
              </label>
              <Input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                autoComplete="current-password"
                required
              />
            </div>
            <Button type="submit" disabled={loading} className="w-full">
              <Lock className="h-4 w-4" />
              {loading ? 'Signing in...' : 'Sign In'}
            </Button>

            <div className="relative py-2">
              <div className="absolute inset-0 flex items-center">
                <span className="w-full border-t border-borderSubtle" />
              </div>
              <div className="relative flex justify-center text-[10px] uppercase">
                <span className="bg-white px-2 text-textMuted">Or continue with</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={loading}
                onClick={() => handleSocialSignIn('google')}
              >
                Google
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={loading}
                onClick={() => handleSocialSignIn('microsoft')}
              >
                Microsoft
              </Button>
            </div>
          </form>
        ) : !otpSent ? (
          <form onSubmit={handleSendParentOtp} className="space-y-4">
            <div>
              <label className="mb-1 block text-xs font-semibold text-textPrimary">
                Parent / Guardian Email
              </label>
              <Input
                type="email"
                value={parentEmail}
                onChange={(e) => setParentEmail(e.target.value)}
                placeholder="parent@example.com"
                required
              />
            </div>
            <Button type="submit" disabled={loading} className="w-full">
              <Mail className="h-4 w-4" />
              {loading ? 'Sending code...' : 'Send 6-Digit Sign-In Code'}
            </Button>
          </form>
        ) : (
          <form onSubmit={handleVerifyParentOtp} className="space-y-4">
            <div>
              <label className="mb-1 block text-xs font-semibold text-textPrimary">
                6-Digit Email Code
              </label>
              <Input
                type="text"
                inputMode="numeric"
                maxLength={6}
                value={otpCode}
                onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                placeholder="123456"
                className="font-mono tracking-[0.3em]"
                required
              />
            </div>
            <Button type="submit" disabled={loading} className="w-full">
              {loading ? 'Signing in...' : 'Verify Code & Sign In'}
            </Button>
          </form>
        )}

        <p className="mt-6 border-t border-borderSubtle pt-4 text-center text-[11px] text-textMuted">
          Powered by <span className="font-semibold text-gisNavy">attenro+</span>
        </p>
      </Card>
    </div>
  );
}
