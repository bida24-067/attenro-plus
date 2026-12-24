'use client';

import { useState } from 'react';
import {
  CalendarClock,
  CalendarDays,
  ClipboardCheck,
  Clock,
  LayoutDashboard,
  Maximize2,
  Megaphone,
  Plus,
  RefreshCw,
} from 'lucide-react';
import { SchoolShell, type SchoolNavItem } from '@/components/school/school-shell';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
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
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  INITIAL_NOTICES,
  INITIAL_ROSTER,
  type AttendanceStatus,
  type StudentRosterRow,
} from '@/lib/mock-data';
import { getGaboroneNow } from '@/lib/gaborone-time';
import { cn } from '@/lib/utils';

const TEACHER_NAV: SchoolNavItem[] = [
  { label: 'Teacher Cockpit', href: '/teacher', icon: LayoutDashboard },
  { label: 'Full Roster & Code', href: '/attendance', icon: ClipboardCheck },
  { label: 'Session Manager', href: '/attendance/sessions', icon: CalendarClock },
  { label: 'Notice Board', href: '/notices', icon: Megaphone },
];

const TODAY_SLOTS = [
  { id: 'sl1', period: 'P1', time: '07:15 – 08:00', className: 'Form 4B — IGCSE Mathematics', room: 'Block B · 204', current: false },
  { id: 'sl2', period: 'P2', time: '08:00 – 08:45', className: 'Form 4A — IGCSE Mathematics', room: 'Block B · 204', current: true },
  { id: 'sl3', period: 'P4', time: '09:45 – 10:30', className: 'Form 3A — Additional Maths', room: 'Block B · 202', current: false },
  { id: 'sl4', period: 'P6', time: '11:30 – 12:15', className: 'Form 2C — Foundation Maths', room: 'Block A · 106', current: false },
];

const STATUS_OPTIONS: AttendanceStatus[] = ['present', 'late', 'absent', 'excused'];

export default function GisTeacherPage() {
  const now = getGaboroneNow();
  const [activeClass, setActiveClass] = useState('Form 4A — IGCSE Mathematics');
  const [activeCode, setActiveCode] = useState('482915');
  const [roster, setRoster] = useState<StudentRosterRow[]>(INITIAL_ROSTER.slice(0, 7));
  const [smartboardOpen, setSmartboardOpen] = useState(false);
  const [adhocOpen, setAdhocOpen] = useState(false);
  const [adhocName, setAdhocName] = useState('');

  function launchSlotSession(className: string) {
    setActiveClass(className);
    setActiveCode(String(Math.floor(100000 + Math.random() * 900000)));
  }

  function updateStatus(id: string, status: AttendanceStatus) {
    setRoster((prev) =>
      prev.map((row) =>
        row.id === id
          ? {
              ...row,
              status,
              checkInMethod: 'manual',
              checkedInAt: status === 'present' || status === 'late' ? now.timeHHMM : null,
            }
          : row
      )
    );
  }

  function handleAdhocLaunch(e: React.FormEvent) {
    e.preventDefault();
    launchSlotSession(adhocName.trim() || 'Ad-hoc Maths Clinic');
    setAdhocName('');
    setAdhocOpen(false);
  }

  const presentCount = roster.filter((r) => r.status === 'present' || r.status === 'late').length;

  return (
    <SchoolShell
      schoolSlug="gis"
      roleLabel="Teacher Portal"
      userName="Ms. K. Modise"
      userSubtitle="Mathematics Department"
      navItems={TEACHER_NAV}
    >
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight text-foreground">
              Good morning, Ms. Modise
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              {now.formattedDate} · Timetable synced to <span className="font-mono">Africa/Gaborone</span>
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Dialog open={adhocOpen} onOpenChange={setAdhocOpen}>
              <DialogTrigger asChild>
                <Button variant="outline">
                  <Plus className="h-4 w-4" />
                  Ad-hoc Session
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Launch Ad-hoc Session</DialogTitle>
                  <DialogDescription>
                    For clubs, extra lessons, or mock exam briefings outside the regular timetable.
                  </DialogDescription>
                </DialogHeader>
                <form onSubmit={handleAdhocLaunch} className="space-y-4">
                  <div className="space-y-1.5">
                    <Label htmlFor="adhoc-title">Session Title</Label>
                    <Input
                      id="adhoc-title"
                      required
                      value={adhocName}
                      onChange={(e) => setAdhocName(e.target.value)}
                      placeholder="e.g. Form 4 IGCSE Revision Clinic"
                    />
                  </div>
                  <Button type="submit" className="w-full bg-[#0F2557] text-white hover:bg-[#091738]">
                    Generate 6-Digit Code
                  </Button>
                </form>
              </DialogContent>
            </Dialog>

            <Button
              className="bg-[#0F2557] text-white hover:bg-[#091738]"
              onClick={() => setSmartboardOpen(true)}
            >
              <Maximize2 className="h-4 w-4" />
              Project Smartboard Code
            </Button>
          </div>
        </div>

        {/* Today's Timetable Strip */}
        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center gap-2">
              <CalendarDays className="h-4 w-4 text-[#0F2557] dark:text-[#FABC03]" />
              <CardTitle className="text-base">Today’s Timetable ({now.dayName})</CardTitle>
            </div>
          </CardHeader>
          <CardContent className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {TODAY_SLOTS.map((slot) => (
              <div
                key={slot.id}
                className={cn(
                  'flex flex-col justify-between rounded-xl border p-3.5 transition-all',
                  slot.current
                    ? 'border-[#FABC03] bg-[#FEF6D8]/60 dark:border-[#FABC03]/60 dark:bg-[#FABC03]/10'
                    : 'border-border bg-card'
                )}
              >
                <div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-mono font-bold text-[#0F2557] dark:text-[#FABC03]">
                      {slot.period} · {slot.time}
                    </span>
                    {slot.current && (
                      <Badge className="bg-[#FABC03] text-[#0F2557] hover:bg-[#FABC03]">
                        Active Now
                      </Badge>
                    )}
                  </div>
                  <p className="mt-2 text-sm font-bold text-foreground">{slot.className}</p>
                  <p className="text-xs text-muted-foreground">{slot.room}</p>
                </div>
                <Button
                  size="sm"
                  variant={slot.current ? 'navy' : 'outline'}
                  className="mt-3 w-full"
                  onClick={() => launchSlotSession(slot.className)}
                >
                  <Clock className="h-3.5 w-3.5" />
                  Launch Check-In
                </Button>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Active Code + Quick-Tap Roster */}
        <div className="grid gap-6 lg:grid-cols-12">
          <Card className="border-[#0F2557] bg-[#0F2557] text-white lg:col-span-4">
            <CardContent className="flex h-full flex-col justify-between p-6">
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#FABC03]">
                    Live Check-In Code
                  </span>
                  <Badge className="bg-emerald-500/20 text-emerald-300 border-emerald-500/30">
                    Open
                  </Badge>
                </div>
                <p className="mt-2 text-base font-bold text-white">{activeClass}</p>
                <p className="text-xs text-slate-300">Expires in 15 min · {now.timeHHMM} CAT</p>
              </div>

              <div className="my-5 rounded-xl border-2 border-[#FABC03] bg-[#091738] py-5 text-center">
                <p className="font-mono text-4xl font-extrabold tracking-[0.26em] text-white tabular-nums">
                  {activeCode}
                </p>
              </div>

              <div className="space-y-3">
                <div className="flex items-center justify-between text-xs text-slate-200">
                  <span>Checked In</span>
                  <span className="font-mono font-bold">
                    {presentCount} / {roster.length}
                  </span>
                </div>
                <Button
                  size="sm"
                  variant="outline"
                  className="w-full border-white/25 bg-transparent text-white hover:bg-white/10 hover:text-white"
                  onClick={() => launchSlotSession(activeClass)}
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  Rotate 6-Digit Code
                </Button>
              </div>
            </CardContent>
          </Card>

          <Card className="lg:col-span-8">
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Quick-Tap Class Roster</CardTitle>
              <CardDescription>
                Tap P (Present), L (Late), A (Absent), or E (Excused) to update records.
              </CardDescription>
            </CardHeader>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Student</TableHead>
                    <TableHead>Admission ID</TableHead>
                    <TableHead>Method</TableHead>
                    <TableHead className="text-right">Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {roster.map((row) => (
                    <TableRow key={row.id}>
                      <TableCell className="font-semibold text-foreground">{row.name}</TableCell>
                      <TableCell className="font-mono text-xs text-muted-foreground">
                        {row.studentCode}
                      </TableCell>
                      <TableCell className="text-xs text-muted-foreground">
                        {row.checkInMethod ? `${row.checkInMethod} · ${row.checkedInAt || '—'}` : '—'}
                      </TableCell>
                      <TableCell>
                        <div className="flex justify-end gap-1">
                          {STATUS_OPTIONS.map((opt) => {
                            const selected = row.status === opt;
                            return (
                              <button
                                key={opt}
                                type="button"
                                onClick={() => updateStatus(row.id, opt)}
                                className={cn(
                                  'h-8 w-8 rounded-lg border text-xs font-bold transition-all cursor-pointer',
                                  selected && opt === 'present' && 'border-emerald-600 bg-emerald-600 text-white',
                                  selected && opt === 'late' && 'border-amber-500 bg-amber-500 text-white',
                                  selected && opt === 'absent' && 'border-rose-600 bg-rose-600 text-white',
                                  selected && opt === 'excused' && 'border-sky-600 bg-sky-600 text-white',
                                  !selected && 'border-border bg-card text-muted-foreground hover:bg-accent'
                                )}
                              >
                                {opt[0].toUpperCase()}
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
        </div>

        {/* Staff Notices */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">GIS Staff &amp; Form Notices</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-3 md:grid-cols-2">
            {INITIAL_NOTICES.slice(0, 2).map((n) => (
              <div key={n.id} className="rounded-xl border border-border p-4">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-bold text-foreground">{n.title}</p>
                  <Badge variant="outline">{n.audience}</Badge>
                </div>
                <p className="mt-1.5 text-xs text-muted-foreground">{n.body}</p>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      {/* Smartboard Modal */}
      <Dialog open={smartboardOpen} onOpenChange={setSmartboardOpen}>
        <DialogContent className="max-w-2xl border-[#FABC03]/60 bg-[#0F2557] text-white">
          <DialogHeader>
            <DialogTitle className="text-center text-xl text-white">{activeClass}</DialogTitle>
            <DialogDescription className="text-center text-slate-300">
              Gaborone International School · Enter this 6-digit code in your Student Portal
            </DialogDescription>
          </DialogHeader>
          <div className="my-4 rounded-2xl border-2 border-[#FABC03] bg-[#091738] py-10 text-center">
            <p className="font-mono text-6xl font-extrabold tracking-[0.26em] text-white tabular-nums sm:text-7xl">
              {activeCode}
            </p>
          </div>
          <p className="text-center font-mono text-sm text-[#FABC03]">
            {presentCount} / {roster.length} learners checked in · Africa/Gaborone
          </p>
        </DialogContent>
      </Dialog>
    </SchoolShell>
  );
}
