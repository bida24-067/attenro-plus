'use client';

import * as React from 'react';
import { Lock, ShieldCheck } from 'lucide-react';
import { authClient } from '@/lib/auth-client';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { useToast } from '@/components/ui/use-toast';

export default function SuperAdminLoginPage() {
  const { toast } = useToast();
  const [email, setEmail] = React.useState('');
  const [password, setPassword] = React.useState('');
  const [totpCode, setTotpCode] = React.useState('');
  const [needsTwoFactor, setNeedsTwoFactor] = React.useState(false);
  const [loading, setLoading] = React.useState(false);

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await authClient.signIn.email({
        email: email.trim().toLowerCase(),
        password,
      });

      if (res.error) {
        toast({
          title: 'Sign-in failed',
          description: res.error.message || 'Invalid credentials.',
          variant: 'destructive',
        });
        return;
      }

      if ((res.data as { twoFactorRedirect?: boolean } | null)?.twoFactorRedirect) {
        setNeedsTwoFactor(true);
        return;
      }

      window.location.href = '/super-admin';
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyTotp = async (e: React.FormEvent) => {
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
      window.location.href = '/super-admin';
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F8FAFC] p-4">
      <Card className="w-full max-w-md border-borderSubtle bg-white p-6 shadow-sm sm:p-8">
        <div className="mb-6 text-center">
          <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-lg bg-[#1E293B] text-white">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <p className="text-xs font-bold uppercase tracking-widest text-[#E22D35]">
            Attenro+ Control Plane
          </p>
          <h1 className="mt-1 text-2xl font-bold text-[#1E293B]">Super Admin Sign In</h1>
          <p className="mt-1 text-xs text-textMuted">
            Manage school profiles, branding, and initial administrator accounts.
          </p>
        </div>

        {!needsTwoFactor ? (
          <form onSubmit={handleSignIn} className="space-y-4">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-textPrimary">
                Super Admin Email
              </label>
              <Input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="owner@attenro.com"
                required
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-textPrimary">
                Password
              </label>
              <Input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                required
              />
            </div>
            <Button
              type="submit"
              disabled={loading}
              className="w-full bg-[#1E293B] text-white hover:bg-slate-800"
            >
              <Lock className="h-4 w-4" />
              {loading ? 'Signing in...' : 'Sign In'}
            </Button>
          </form>
        ) : (
          <form onSubmit={handleVerifyTotp} className="space-y-4">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-textPrimary">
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
            <Button
              type="submit"
              disabled={loading}
              className="w-full bg-[#1E293B] text-white hover:bg-slate-800"
            >
              {loading ? 'Verifying...' : 'Verify 2FA & Continue'}
            </Button>
          </form>
        )}
      </Card>
    </div>
  );
}
