'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowRight, KeyRound, Loader2, Lock, Mail } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { GisCrest } from '@/components/brand/gis-crest';
import { AttenroLogo } from '@/components/brand/attenro-logo';
import { authClient } from '@/lib/auth-client';
import { getSchoolBranding, ROLE_ROUTES } from '@/lib/school-branding';

export default function LoginPage() {
  const router = useRouter();
  const school = getSchoolBranding('gis');

  const [mode, setMode] = useState<'credentials' | 'parent_otp'>('credentials');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);

  // Unified email / admission ID + password/PIN (mirroring attend/app/(auth)/login)
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');

  // Parent OTP
  const [parentEmail, setParentEmail] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [otpCode, setOtpCode] = useState('');

  function resetMessages() {
    setError(null);
    setInfo(null);
  }

  async function resolveSchoolRedirectIfNeeded(idValue: string): Promise<boolean> {
    try {
      const res = await fetch('/api/tenant/resolve', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ identifier: idValue }),
      });
      if (!res.ok) return false;
      const data = (await res.json()) as { schoolSlug: string; targetOrigin: string };
      const currentOrigin = window.location.origin;
      const isCentralApp = window.location.hostname.startsWith('app.');
      if (isCentralApp && data.targetOrigin !== currentOrigin) {
        window.location.href = `${data.targetOrigin}/login?identifier=${encodeURIComponent(idValue)}`;
        return true;
      }
    } catch {
      // continue on current host
    }
    return false;
  }

  async function handleCredentialsSignIn(e: React.FormEvent) {
    e.preventDefault();
    resetMessages();
    const trimmed = identifier.trim();
    if (!trimmed || !password) return;

    setLoading(true);
    try {
      const redirected = await resolveSchoolRedirectIfNeeded(trimmed);
      if (redirected) return;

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
        setError(result.error.message || 'Invalid credentials for Gaborone International School.');
        return;
      }

      const user = result.data?.user as { role?: string; mustChangePassword?: boolean } | undefined;
      if (user?.mustChangePassword) {
        router.push('/reset-password');
        return;
      }
      const role = user?.role || 'student';
      router.push(ROLE_ROUTES[role] || '/student');
    } catch {
      setError('Authentication endpoint unavailable. Use the quick role preview links below to inspect GIS.');
    } finally {
      setLoading(false);
    }
  }

  async function handleSendParentOtp(e: React.FormEvent) {
    e.preventDefault();
    resetMessages();
    setLoading(true);
    try {
      const res = await authClient.emailOtp.sendVerificationOtp({
        email: parentEmail.trim().toLowerCase(),
        type: 'sign-in',
      });
      if (res.error) {
        setError(res.error.message || 'Could not dispatch OTP via Amazon SES.');
        return;
      }
      setOtpSent(true);
      setInfo('A 6-digit verification code has been sent via Amazon SES.');
    } catch {
      setError('Unable to send code. Ensure AWS SES credentials and D1 bindings are configured.');
    } finally {
      setLoading(false);
    }
  }

  async function handleVerifyParentOtp(e: React.FormEvent) {
    e.preventDefault();
    resetMessages();
    setLoading(true);
    try {
      const res = await authClient.signIn.emailOtp({
        email: parentEmail.trim().toLowerCase(),
        otp: otpCode.trim(),
      });
      if (res.error) {
        setError(res.error.message || 'Invalid or expired verification code.');
        return;
      }
      router.push('/parent');
    } catch {
      setError('Verification failed. Please request a fresh code.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <Card className="border-border bg-card shadow-[0_18px_50px_-24px_rgba(15,37,87,0.22)]">
      <CardHeader className="pb-4 text-center">
        <div className="mx-auto mb-2 flex justify-center">
          <GisCrest size="md" />
        </div>
        <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#0F2557] dark:text-[#FABC03]">
          {school.name}
        </p>
        <CardTitle className="mt-1 text-2xl font-extrabold tracking-tight">Portal Sign In</CardTitle>
        <CardDescription>
          Enter your school email or Admission ID to open your designated portal.
        </CardDescription>
      </CardHeader>

      <CardContent>
        <Tabs
          value={mode}
          onValueChange={(v) => {
            setMode(v as 'credentials' | 'parent_otp');
            resetMessages();
          }}
        >
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="credentials">
              <Lock className="mr-1.5 h-3.5 w-3.5" />
              Email / ID Sign In
            </TabsTrigger>
            <TabsTrigger value="parent_otp">
              <Mail className="mr-1.5 h-3.5 w-3.5" />
              Parent OTP
            </TabsTrigger>
          </TabsList>

          {error && (
            <div className="mt-4 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700 dark:border-rose-900 dark:bg-rose-950/50 dark:text-rose-300">
              {error}
            </div>
          )}
          {info && (
            <div className="mt-4 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-medium text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950/50 dark:text-emerald-300">
              {info}
            </div>
          )}

          {/* Unified Staff / Student / Parent Password Sign-In */}
          <TabsContent value="credentials">
            <form onSubmit={handleCredentialsSignIn} className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="identifier">Email or Admission ID</Label>
                <Input
                  id="identifier"
                  required
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder="e.g. k.modise@gis.ac.bw or GIS-2026-0104"
                  autoComplete="username"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="password">Password or 4-Digit PIN</Label>
                <Input
                  id="password"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  autoComplete="current-password"
                />
              </div>
              <Button
                type="submit"
                size="lg"
                className="w-full bg-[#0F2557] text-white hover:bg-[#091738]"
                disabled={loading}
              >
                {loading && <Loader2 className="h-4 w-4 animate-spin" />}
                Sign In to GIS Portal
              </Button>
            </form>
          </TabsContent>

          {/* Passwordless Parent Email OTP */}
          <TabsContent value="parent_otp">
            {!otpSent ? (
              <form onSubmit={handleSendParentOtp} className="space-y-4">
                <div className="space-y-1.5">
                  <Label htmlFor="parent-email">Registered Guardian Email</Label>
                  <Input
                    id="parent-email"
                    type="email"
                    required
                    value={parentEmail}
                    onChange={(e) => setParentEmail(e.target.value)}
                    placeholder="guardian@example.bw"
                  />
                </div>
                <p className="text-xs text-muted-foreground">
                  Passwordless sign-in for GIS parents. We’ll email a 6-digit code via Amazon SES.
                </p>
                <Button
                  type="submit"
                  size="lg"
                  className="w-full bg-[#0F2557] text-white hover:bg-[#091738]"
                  disabled={loading}
                >
                  {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <KeyRound className="h-4 w-4" />}
                  Send 6-Digit Sign-In Code
                </Button>
              </form>
            ) : (
              <form onSubmit={handleVerifyParentOtp} className="space-y-4">
                <div className="space-y-1.5">
                  <Label htmlFor="otp-code">6-Digit Code</Label>
                  <Input
                    id="otp-code"
                    required
                    maxLength={6}
                    inputMode="numeric"
                    value={otpCode}
                    onChange={(e) => setOtpCode(e.target.value)}
                    placeholder="123456"
                    className="text-center font-mono text-lg tracking-[0.35em]"
                  />
                </div>
                <Button
                  type="submit"
                  size="lg"
                  className="w-full bg-[#0F2557] text-white hover:bg-[#091738]"
                  disabled={loading}
                >
                  {loading && <Loader2 className="h-4 w-4 animate-spin" />}
                  Verify &amp; Open Parent Portal
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="w-full"
                  onClick={() => {
                    setOtpSent(false);
                    setOtpCode('');
                    resetMessages();
                  }}
                >
                  Use a different email
                </Button>
              </form>
            )}
          </TabsContent>
        </Tabs>

        {/* Quick Role Preview Links for Testing */}
        <div className="mt-6 border-t border-border pt-4">
          <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
            Preview GIS Role Portals
          </p>
          <div className="grid grid-cols-2 gap-2">
            {[
              { label: 'Admin Portal', href: '/admin' },
              { label: 'Teacher Portal', href: '/teacher' },
              { label: 'Student Portal', href: '/student' },
              { label: 'Parent Portal', href: '/parent' },
            ].map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="flex items-center justify-between rounded-lg border border-border bg-muted/40 px-3 py-2 text-xs font-semibold text-foreground transition-colors hover:bg-accent"
              >
                {item.label}
                <ArrowRight className="h-3 w-3 text-muted-foreground" />
              </Link>
            ))}
          </div>
        </div>

        <div className="mt-4 flex items-center justify-between text-xs text-muted-foreground">
          <Link href="/" className="hover:text-foreground">
            ← attenro.com
          </Link>
          <AttenroLogo size="sm" className="origin-right scale-[0.55]" />
        </div>
      </CardContent>
    </Card>
  );
}
