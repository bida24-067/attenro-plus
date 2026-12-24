'use client';

import { useState } from 'react';
import {
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Megaphone,
  Pin,
  Send,
} from 'lucide-react';
import { SchoolShell, type SchoolNavItem } from '@/components/school/school-shell';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { INITIAL_NOTICES } from '@/lib/mock-data';
import { cn } from '@/lib/utils';

const STUDENT_NAV: SchoolNavItem[] = [
  { label: 'Notice Board & Check-In', href: '/student', icon: Megaphone, badge: '1 Live' },
  { label: 'Check-In Simulator', href: '/attendance', icon: ClipboardCheck },
];

const SUBJECT_RATES = [
  { code: 'MATH-0580', name: 'IGCSE Mathematics', teacher: 'Ms. K. Modise', rate: 98.4, sessions: '31 / 32' },
  { code: 'PHYS-0625', name: 'IGCSE Physics', teacher: 'Mr. R. Okafor', rate: 96.0, sessions: '24 / 25' },
  { code: 'CHEM-0620', name: 'IGCSE Chemistry', teacher: 'Dr. S. Moyo', rate: 95.5, sessions: '21 / 22' },
  { code: 'ENGL-0500', name: 'First Language English', teacher: 'Mrs. T. Khama', rate: 100.0, sessions: '28 / 28' },
];

export default function GisStudentPage() {
  const [codeInput, setCodeInput] = useState('');
  const [checkedIn, setCheckedIn] = useState(false);
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);

  const studentNotices = INITIAL_NOTICES.filter(
    (n) => n.audience === 'Form 4' || n.audience === 'All School' || n.audience === 'Clubs'
  );

  function handleCheckIn(e: React.FormEvent) {
    e.preventDefault();
    if (codeInput.trim() === '482915') {
      setCheckedIn(true);
      setFeedback({
        ok: true,
        text: 'Attendance recorded for Form 4A — IGCSE Mathematics (MATH-0580).',
      });
      setCodeInput('');
    } else {
      setFeedback({
        ok: false,
        text: 'Code did not match an open session. Enter 482915 to test live check-in.',
      });
    }
  }

  return (
    <SchoolShell
      schoolSlug="gis"
      roleLabel="Student Portal"
      userName="Kagiso Motsumi"
      userSubtitle="GIS-2026-0104 · Form 4A"
      navItems={STUDENT_NAV}
    >
      <div className="space-y-6">
        {/* Live Session Banner */}
        <div className="flex flex-col justify-between gap-4 rounded-2xl border border-[#FABC03] bg-[#FEF6D8] p-5 text-[#0F2557] sm:flex-row sm:items-center dark:bg-[#FABC03]/15 dark:text-[#F8FAFC]">
          <div className="flex items-start gap-3">
            <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#0F2557] text-[#FABC03]">
              <Clock className="h-4 w-4" />
            </span>
            <div>
              <p className="text-xs font-bold uppercase tracking-wider">
                Live Attendance Session Open · Period 2
              </p>
              <p className="mt-0.5 text-sm font-bold">
                Form 4A — IGCSE Mathematics (Block B · Room 204)
              </p>
              <p className="text-xs opacity-80">
                Enter the 6-digit code projected on the smartboard (demo code:{' '}
                <span className="font-mono font-bold">482915</span>)
              </p>
            </div>
          </div>

          {checkedIn && (
            <Badge variant="present" className="self-start sm:self-center">
              <CheckCircle2 className="h-3.5 w-3.5" />
              Checked In Today
            </Badge>
          )}
        </div>

        {/* 6-Digit Check-In + Subject Attendance */}
        <div className="grid gap-6 lg:grid-cols-12">
          <Card className="lg:col-span-5">
            <CardHeader>
              <CardTitle className="text-base">6-Digit Class Check-In</CardTitle>
              <CardDescription>
                Type the 6-digit code from your teacher’s smartboard.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleCheckIn} className="space-y-4">
                <Input
                  value={codeInput}
                  onChange={(e) => setCodeInput(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  placeholder="482915"
                  inputMode="numeric"
                  className="h-14 text-center font-mono text-2xl font-bold tracking-[0.35em]"
                />
                <Button
                  type="submit"
                  size="lg"
                  className="w-full bg-[#0F2557] text-white hover:bg-[#091738]"
                  disabled={codeInput.length !== 6}
                >
                  <Send className="h-4 w-4" />
                  Submit Attendance Code
                </Button>
                {feedback && (
                  <div
                    className={cn(
                      'rounded-lg border p-3 text-xs font-medium',
                      feedback.ok
                        ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                        : 'border-rose-200 bg-rose-50 text-rose-700'
                    )}
                  >
                    {feedback.text}
                  </div>
                )}
              </form>
            </CardContent>
          </Card>

          <Card className="lg:col-span-7">
            <CardHeader>
              <CardTitle className="text-base">My Subject Attendance (Term 2)</CardTitle>
              <CardDescription>Overall attendance rate: 97.5% across 4 subjects</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {SUBJECT_RATES.map((sub) => (
                <div key={sub.code} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <div>
                      <span className="font-mono font-bold text-[#0F2557] dark:text-[#FABC03]">
                        {sub.code}
                      </span>{' '}
                      <span className="font-semibold text-foreground">{sub.name}</span>
                      <span className="text-muted-foreground"> · {sub.teacher}</span>
                    </div>
                    <span className="font-mono font-bold tabular-nums">
                      {sub.rate.toFixed(1)}%{' '}
                      <span className="font-normal text-muted-foreground">({sub.sessions})</span>
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
                    <div
                      className="h-full rounded-full bg-[#0F2557] dark:bg-[#FABC03]"
                      style={{ width: `${sub.rate}%` }}
                    />
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>

        {/* Form-Filtered Notice Board */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Form 4 &amp; School Notice Board</CardTitle>
            <CardDescription>Filtered for Form 4, Clubs, and All-School updates</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {studentNotices.map((n) => (
              <div key={n.id} className="rounded-xl border border-border p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    {n.isPinned && <Pin className="h-3.5 w-3.5 text-[#0F2557] dark:text-[#FABC03]" />}
                    <h3 className="text-sm font-bold text-foreground">{n.title}</h3>
                  </div>
                  <Badge variant="outline">{n.audience}</Badge>
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">{n.body}</p>
                <p className="mt-2 text-[11px] text-muted-foreground">
                  {n.author} · {n.createdAt}
                </p>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </SchoolShell>
  );
}
