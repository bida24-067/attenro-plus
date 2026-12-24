"use client";

import * as React from 'react';
import { Lock } from 'lucide-react';
import { authClient } from '@/lib/auth-client';
import { GisCrest } from '@/components/gis-crest';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { useToast } from '@/components/ui/use-toast';

const ROLE_ROUTES: Record<string, string> = {
  admin: '/admin',
  teacher: '/teacher',
  student: '/student',
  parent: '/parent',
};

export default function AttenroLoginPage() {
  const { toast } = useToast();
  const [identifier, setIdentifier] = React.useState('');
  const [password, setPassword] = React.useState('');
  const [loading, setLoading] = React.useState(false);

  const handleLogin = async (e: React.FormEvent) => {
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

      const user = result.data?.user as { role?: string; mustChangePassword?: boolean } | undefined;
      if (user?.mustChangePassword) {
        window.location.href = '/reset-password';
        return;
      }
      const role = user?.role || 'student';
      window.location.href = ROLE_ROUTES[role] || '/student';
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-canvas p-4">
      <Card className="w-full max-w-md border-borderSubtle bg-white p-6 shadow-sm sm:p-8">
        <div className="mb-6 text-center">
          <div className="mx-auto mb-3 flex justify-center">
            <GisCrest size="md" />
          </div>
          <p className="text-xs font-bold uppercase tracking-widest text-gisNavy">
            Gaborone International School
          </p>
          <h1 className="mt-1 text-2xl font-bold text-textPrimary">Portal Sign In</h1>
          <p className="mt-1 text-xs text-textMuted">
            Enter your email or username and password to access your portal.
          </p>
        </div>

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="mb-1 block text-xs font-semibold text-textPrimary">
              Username or Email
            </label>
            <Input
              type="text"
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              placeholder="e.g. name@school.edu or GIS-2026-001"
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
            {loading ? 'Signing in...' : 'Sign In'}
          </Button>
        </form>

        <p className="mt-6 border-t border-borderSubtle pt-4 text-center text-[11px] text-textMuted">
          Powered by <span className="font-semibold text-gisNavy">Attenro</span>
        </p>
      </Card>
    </div>
  );
}
