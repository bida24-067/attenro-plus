'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { KeyRound, Loader2 } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { GisCrest } from '@/components/brand/gis-crest';
import { authClient } from '@/lib/auth-client';
import { ROLE_ROUTES } from '@/lib/school-branding';

export default function ResetPasswordPage() {
  const router = useRouter();
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (newPassword.length < 8) {
      setError('New password must be at least 8 characters.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setLoading(true);
    try {
      const res = await authClient.changePassword({
        currentPassword,
        newPassword,
        revokeOtherSessions: true,
      });
      if (res.error) {
        setError(res.error.message || 'Could not update password.');
        return;
      }
      const session = await authClient.getSession();
      const role = ((session.data?.user as { role?: string })?.role) || 'student';
      router.push(ROLE_ROUTES[role] || '/student');
    } catch {
      setError('Unable to update password right now.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <Card className="border-border bg-card shadow-lg">
      <CardHeader className="text-center">
        <div className="mx-auto mb-2 flex justify-center">
          <GisCrest size="md" />
        </div>
        <CardTitle className="text-xl font-bold">Set Your New Password</CardTitle>
        <CardDescription>
          First-time login requires updating your temporary school password.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700">
              {error}
            </div>
          )}
          <div className="space-y-1.5">
            <Label htmlFor="cur-pw">Temporary Password</Label>
            <Input
              id="cur-pw"
              type="password"
              required
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="new-pw">New Password</Label>
            <Input
              id="new-pw"
              type="password"
              required
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="conf-pw">Confirm New Password</Label>
            <Input
              id="conf-pw"
              type="password"
              required
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
            />
          </div>
          <Button
            type="submit"
            size="lg"
            className="w-full bg-[#0F2557] text-white hover:bg-[#091738]"
            disabled={loading}
          >
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <KeyRound className="h-4 w-4" />}
            Update Password &amp; Continue
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
