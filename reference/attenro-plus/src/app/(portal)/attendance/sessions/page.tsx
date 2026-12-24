'use client';

import { useState } from 'react';
import Link from 'next/link';
import { CalendarClock, Plus, ArrowUpRight } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { INITIAL_SESSIONS, type AttendanceSessionItem } from '@/lib/mock-data';

export default function SessionsPage() {
  const [sessions, setSessions] = useState<AttendanceSessionItem[]>(INITIAL_SESSIONS);
  const [filter, setFilter] = useState<'all' | 'scheduled' | 'adhoc'>('all');
  const [dialogOpen, setDialogOpen] = useState(false);

  const [newClassName, setNewClassName] = useState('');
  const [newType, setNewType] = useState<'scheduled' | 'adhoc'>('adhoc');
  const [newForm, setNewForm] = useState('Form 4');
  const [newReason, setNewReason] = useState('');

  const visible = sessions.filter((s) => filter === 'all' || s.type === filter);

  function toggleStatus(id: string) {
    setSessions((prev) =>
      prev.map((s) => (s.id === id ? { ...s, status: s.status === 'open' ? 'closed' : 'open' } : s))
    );
  }

  function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    const code = String(Math.floor(100000 + Math.random() * 900000));
    const created: AttendanceSessionItem = {
      id: `ses-${Date.now()}`,
      className: newClassName.trim() || 'Ad-hoc Session',
      subjectCode: newType === 'adhoc' ? 'ADHOC' : 'TIMETABLE',
      formLevel: newForm,
      teacher: 'Dr. M. Kgosi',
      room: 'Assigned Room',
      type: newType,
      reason: newReason.trim() || undefined,
      sixDigitCode: code,
      timeWindow: 'Now · +45 min CAT',
      status: 'open',
      presentCount: 0,
      totalCount: 25,
    };
    setSessions((prev) => [created, ...prev]);
    setNewClassName('');
    setNewReason('');
    setDialogOpen(false);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-foreground">
            Session Manager
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Launch timetable-linked or ad-hoc sessions (clubs, assemblies, mock exams).
          </p>
        </div>

        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4" />
              New Attendance Session
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Launch Attendance Session</DialogTitle>
              <DialogDescription>
                A unique 6-digit check-in code will be generated immediately.
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleCreate} className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="ses-name">Session / Class Name</Label>
                <Input
                  id="ses-name"
                  required
                  value={newClassName}
                  onChange={(e) => setNewClassName(e.target.value)}
                  placeholder="e.g. Form 4 Mock Exam Briefing"
                />
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label>Session Type</Label>
                  <Select value={newType} onValueChange={(v) => setNewType(v as 'scheduled' | 'adhoc')}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="scheduled">Timetable-Linked</SelectItem>
                      <SelectItem value="adhoc">Ad-hoc (Club / Exam)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label>Form Level</Label>
                  <Select value={newForm} onValueChange={setNewForm}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Form 1">Form 1</SelectItem>
                      <SelectItem value="Form 2">Form 2</SelectItem>
                      <SelectItem value="Form 3">Form 3</SelectItem>
                      <SelectItem value="Form 4">Form 4</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              {newType === 'adhoc' && (
                <div className="space-y-1.5">
                  <Label htmlFor="ses-reason">Reason (optional)</Label>
                  <Input
                    id="ses-reason"
                    value={newReason}
                    onChange={(e) => setNewReason(e.target.value)}
                    placeholder="e.g. After-school robotics rehearsal"
                  />
                </div>
              )}
              <Button type="submit" className="w-full">
                Generate 6-Digit Code &amp; Open
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Filter Pills */}
      <div className="flex flex-wrap gap-2">
        {(['all', 'scheduled', 'adhoc'] as const).map((tab) => (
          <Button
            key={tab}
            size="sm"
            variant={filter === tab ? 'navy' : 'outline'}
            onClick={() => setFilter(tab)}
          >
            {tab === 'all' ? 'All Sessions' : tab === 'scheduled' ? 'Timetable-Linked' : 'Ad-hoc'}
          </Button>
        ))}
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {visible.map((ses) => (
          <Card key={ses.id} className="transition-all hover:border-slate-300 dark:hover:border-slate-600">
            <CardContent className="p-5">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant={ses.type === 'adhoc' ? 'late' : 'excused'}>
                      {ses.type === 'adhoc' ? 'Ad-hoc' : 'Scheduled'}
                    </Badge>
                    <Badge variant={ses.status === 'open' ? 'present' : 'outline'}>
                      {ses.status === 'open' ? 'Open' : 'Closed'}
                    </Badge>
                  </div>
                  <h2 className="mt-2.5 text-base font-bold text-foreground">{ses.className}</h2>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    {ses.teacher} · {ses.room} · {ses.formLevel}
                  </p>
                  {ses.reason && (
                    <p className="mt-1 text-xs italic text-muted-foreground">Note: {ses.reason}</p>
                  )}
                </div>
                <CalendarClock className="h-5 w-5 shrink-0 text-muted-foreground" />
              </div>

              <div className="mt-4 flex items-center justify-between rounded-xl border border-border bg-muted/40 px-4 py-3">
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                    6-Digit Code
                  </p>
                  <p className="font-mono text-xl font-bold tracking-[0.22em] text-foreground tabular-nums">
                    {ses.sixDigitCode}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-[11px] text-muted-foreground">{ses.timeWindow}</p>
                  <p className="font-mono text-sm font-bold text-foreground tabular-nums">
                    {ses.presentCount} / {ses.totalCount}
                  </p>
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between gap-2">
                <Button size="sm" variant="outline" onClick={() => toggleStatus(ses.id)}>
                  {ses.status === 'open' ? 'Close Session' : 'Reopen'}
                </Button>
                <Button size="sm" variant="ghost" asChild>
                  <Link href="/attendance">
                    Open Roster
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </Link>
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
