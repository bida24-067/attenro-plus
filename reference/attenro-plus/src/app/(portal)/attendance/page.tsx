'use client';

import { useState } from 'react';
import {
  CheckCircle2,
  Copy,
  Maximize2,
  RefreshCw,
  Send,
  Smartphone,
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  INITIAL_ROSTER,
  type AttendanceStatus,
  type StudentRosterRow,
} from '@/lib/mock-data';
import { cn } from '@/lib/utils';

const STATUS_OPTIONS: AttendanceStatus[] = ['present', 'late', 'absent', 'excused'];

function generateCode(): string {
  return String(Math.floor(100000 + Math.random() * 900000));
}

export default function AttendancePage() {
  const [roster, setRoster] = useState<StudentRosterRow[]>(INITIAL_ROSTER);
  const [activeCode, setActiveCode] = useState('482915');
  const [sessionOpen, setSessionOpen] = useState(true);
  const [copied, setCopied] = useState(false);
  const [smartboardOpen, setSmartboardOpen] = useState(false);

  // Student check-in preview state
  const [studentInputCode, setStudentInputCode] = useState('');
  const [studentFeedback, setStudentFeedback] = useState<{
    tone: 'ok' | 'err';
    msg: string;
  } | null>(null);

  const counts = roster.reduce(
    (acc, row) => {
      acc[row.status] += 1;
      return acc;
    },
    { present: 0, late: 0, absent: 0, excused: 0 }
  );

  function updateStatus(id: string, nextStatus: AttendanceStatus) {
    setRoster((prev) =>
      prev.map((row) =>
        row.id === id
          ? {
              ...row,
              status: nextStatus,
              checkInMethod: 'manual',
              checkedInAt:
                nextStatus === 'present' || nextStatus === 'late' ? '08:19' : null,
            }
          : row
      )
    );
  }

  function handleCopy() {
    navigator.clipboard?.writeText(activeCode).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  }

  function handleStudentCheckIn(e: React.FormEvent) {
    e.preventDefault();
    if (!sessionOpen) {
      setStudentFeedback({ tone: 'err', msg: 'This attendance session is currently closed.' });
      return;
    }
    if (studentInputCode.trim() === activeCode) {
      // Demo: mark first absent student present
      const target = roster.find((r) => r.status === 'absent');
      if (target) {
        setRoster((prev) =>
          prev.map((r) =>
            r.id === target.id
              ? { ...r, status: 'present', checkInMethod: 'code', checkedInAt: '08:19' }
              : r
          )
        );
        setStudentFeedback({
          tone: 'ok',
          msg: `Checked in ${target.name} (${target.studentCode}) via 6-digit code.`,
        });
      } else {
        setStudentFeedback({
          tone: 'ok',
          msg: 'Code accepted! Every student on this roster is already recorded.',
        });
      }
      setStudentInputCode('');
    } else {
      setStudentFeedback({
        tone: 'err',
        msg: 'Code does not match the active session. Try the live code shown on the teacher panel.',
      });
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-foreground">
            Live Roster &amp; 6-Digit Check-In
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Form 4A — IGCSE Mathematics (<span className="font-mono">MATH-0580</span>) · Block B Room 204
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" onClick={() => setSmartboardOpen(true)}>
            <Maximize2 className="h-4 w-4" />
            Project on Smartboard
          </Button>
          <Button
            variant={sessionOpen ? 'navy' : 'default'}
            onClick={() => setSessionOpen((prev) => !prev)}
          >
            {sessionOpen ? 'Close Session' : 'Reopen Session'}
          </Button>
        </div>
      </div>

      <Tabs defaultValue="teacher">
        <TabsList>
          <TabsTrigger value="teacher">Teacher Roster Panel</TabsTrigger>
          <TabsTrigger value="student">
            <Smartphone className="mr-1.5 h-3.5 w-3.5" />
            Student Check-In View
          </TabsTrigger>
        </TabsList>

        <TabsContent value="teacher" className="space-y-6">
          {/* Active 6-digit code banner */}
          <div className="grid gap-4 lg:grid-cols-12">
            <Card className="border-slate-800 bg-[#1E293B] text-white lg:col-span-5">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-300">
                    Active 6-Digit Code
                  </span>
                  <span
                    className={cn(
                      'inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-semibold',
                      sessionOpen
                        ? 'bg-emerald-500/20 text-emerald-300'
                        : 'bg-slate-600/50 text-slate-300'
                    )}
                  >
                    <span
                      className={cn(
                        'h-1.5 w-1.5 rounded-full',
                        sessionOpen ? 'bg-emerald-400' : 'bg-slate-400'
                      )}
                    />
                    {sessionOpen ? 'Open' : 'Closed'}
                  </span>
                </div>

                <div className="mt-4 rounded-xl border border-[#E22D35]/50 bg-[#0F172A] py-5 text-center">
                  <p className="font-mono text-4xl font-bold tracking-[0.26em] text-white tabular-nums sm:text-5xl">
                    {activeCode}
                  </p>
                </div>

                <div className="mt-4 flex flex-wrap gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    className="border-slate-600 bg-transparent text-white hover:bg-white/10 hover:text-white"
                    onClick={handleCopy}
                  >
                    <Copy className="h-3.5 w-3.5" />
                    {copied ? 'Copied!' : 'Copy'}
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    className="border-slate-600 bg-transparent text-white hover:bg-white/10 hover:text-white"
                    onClick={() => setActiveCode(generateCode())}
                  >
                    <RefreshCw className="h-3.5 w-3.5" />
                    Rotate Code
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Quick-Tap Summary KPIs */}
            <div className="grid grid-cols-2 gap-4 lg:col-span-7 sm:grid-cols-4 lg:grid-cols-2">
              <Card>
                <CardContent className="p-5">
                  <p className="text-xs font-semibold text-muted-foreground">Present</p>
                  <p className="mt-1 font-mono text-3xl font-bold text-emerald-600 tabular-nums">
                    {counts.present}
                  </p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-5">
                  <p className="text-xs font-semibold text-muted-foreground">Late</p>
                  <p className="mt-1 font-mono text-3xl font-bold text-amber-600 tabular-nums">
                    {counts.late}
                  </p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-5">
                  <p className="text-xs font-semibold text-muted-foreground">Absent (SES eligible)</p>
                  <p className="mt-1 font-mono text-3xl font-bold text-[#E22D35] tabular-nums">
                    {counts.absent}
                  </p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-5">
                  <p className="text-xs font-semibold text-muted-foreground">Excused</p>
                  <p className="mt-1 font-mono text-3xl font-bold text-sky-600 tabular-nums">
                    {counts.excused}
                  </p>
                </CardContent>
              </Card>
            </div>
          </div>

          {/* Quick-Tap Manual Roster Table */}
          <Card>
            <CardHeader className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <CardTitle className="text-base">Quick-Tap Manual Roster</CardTitle>
                <CardDescription>
                  Click P / L / A / E on any learner to override or manually log status.
                </CardDescription>
              </div>
              <Badge variant="outline" className="font-mono">
                {roster.length} learners
              </Badge>
            </CardHeader>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Learner</TableHead>
                    <TableHead>Admission ID</TableHead>
                    <TableHead>Method</TableHead>
                    <TableHead>Term Rate</TableHead>
                    <TableHead className="text-right">Status (Quick-Tap)</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {roster.map((row) => (
                    <TableRow key={row.id}>
                      <TableCell>
                        <p className="font-semibold text-foreground">{row.name}</p>
                        <p className="text-xs text-muted-foreground">{row.parentEmail}</p>
                      </TableCell>
                      <TableCell className="font-mono text-xs text-muted-foreground">
                        {row.studentCode}
                      </TableCell>
                      <TableCell className="text-xs text-muted-foreground">
                        {row.checkInMethod ? (
                          <span>
                            {row.checkInMethod === 'code' ? 'Code' : 'Manual'}
                            {row.checkedInAt ? ` · ${row.checkedInAt}` : ''}
                          </span>
                        ) : (
                          '—'
                        )}
                      </TableCell>
                      <TableCell className="font-mono text-xs font-semibold tabular-nums">
                        {row.termRate.toFixed(1)}%
                      </TableCell>
                      <TableCell>
                        <div className="flex justify-end gap-1">
                          {STATUS_OPTIONS.map((opt) => {
                            const selected = row.status === opt;
                            const label = opt[0].toUpperCase();
                            return (
                              <button
                                key={opt}
                                type="button"
                                title={`Mark ${opt}`}
                                onClick={() => updateStatus(row.id, opt)}
                                className={cn(
                                  'h-8 w-8 rounded-lg border text-xs font-bold transition-all cursor-pointer',
                                  selected && opt === 'present' && 'border-emerald-600 bg-emerald-600 text-white',
                                  selected && opt === 'late' && 'border-amber-500 bg-amber-500 text-white',
                                  selected && opt === 'absent' && 'border-[#E22D35] bg-[#E22D35] text-white',
                                  selected && opt === 'excused' && 'border-sky-600 bg-sky-600 text-white',
                                  !selected && 'border-border bg-card text-muted-foreground hover:bg-accent hover:text-foreground'
                                )}
                              >
                                {label}
                              </button>
                            );
                          })}
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Student Mobile Check-In Preview */}
        <TabsContent value="student">
          <Card className="mx-auto max-w-md border-border">
            <CardHeader className="text-center">
              <CardTitle className="text-lg">Student Self Check-In</CardTitle>
              <CardDescription>
                Enter the 6-digit code projected on your classroom smartboard.
                <br />
                <span className="text-xs">
                  (Current live demo code:{' '}
                  <span className="font-mono font-bold text-foreground">{activeCode}</span>)
                </span>
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleStudentCheckIn} className="space-y-4">
                <Input
                  value={studentInputCode}
                  onChange={(e) => setStudentInputCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  placeholder="000000"
                  inputMode="numeric"
                  className="h-14 text-center font-mono text-2xl font-bold tracking-[0.35em]"
                />
                <Button type="submit" size="lg" className="w-full" disabled={studentInputCode.length !== 6}>
                  <Send className="h-4 w-4" />
                  Submit Check-In
                </Button>
                {studentFeedback && (
                  <div
                    className={cn(
                      'flex items-start gap-2 rounded-lg border p-3 text-xs font-medium',
                      studentFeedback.tone === 'ok'
                        ? 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950/50 dark:text-emerald-300'
                        : 'border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-900 dark:bg-rose-950/50 dark:text-rose-300'
                    )}
                  >
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                    <span>{studentFeedback.msg}</span>
                  </div>
                )}
              </form>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Fullscreen Smartboard Modal */}
      <Dialog open={smartboardOpen} onOpenChange={setSmartboardOpen}>
        <DialogContent className="max-w-2xl border-slate-700 bg-[#1E293B] text-white">
          <DialogHeader>
            <DialogTitle className="text-center text-white text-xl">
              Form 4A — IGCSE Mathematics
            </DialogTitle>
            <DialogDescription className="text-center text-slate-300">
              Open your Attenro+ student portal and enter the code below
            </DialogDescription>
          </DialogHeader>
          <div className="my-4 rounded-2xl border-2 border-[#E22D35] bg-[#0F172A] py-10 text-center">
            <p className="font-mono text-6xl font-extrabold tracking-[0.26em] text-white tabular-nums sm:text-7xl">
              {activeCode}
            </p>
          </div>
          <p className="text-center font-mono text-sm text-slate-300">
            {counts.present + counts.late} / {roster.length} learners checked in · Africa/Gaborone
          </p>
        </DialogContent>
      </Dialog>
    </div>
  );
}
