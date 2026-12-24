'use client';

import { useState } from 'react';
import {
  BookOpen,
  CheckCircle,
  LayoutDashboard,
  Megaphone,
  Plus,
  Printer,
  Settings,
  ShieldCheck,
  Upload,
  Users,
  XCircle,
} from 'lucide-react';
import { SchoolShell, type SchoolNavItem } from '@/components/school/school-shell';
import { KpiCard } from '@/components/portal/kpi-card';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { INITIAL_NOTICES, type NoticeItem } from '@/lib/mock-data';

const ADMIN_NAV: SchoolNavItem[] = [
  { label: 'Admin Overview', href: '/admin', icon: LayoutDashboard },
  { label: 'Form 1–4 Classes', href: '/classes', icon: BookOpen },
  { label: 'Users & Roles', href: '/users', icon: Users },
  { label: 'Notice Board', href: '/notices', icon: Megaphone },
  { label: 'School Settings', href: '/settings', icon: Settings },
];

interface ExcuseItem {
  id: string;
  studentName: string;
  studentCode: string;
  formLevel: string;
  className: string;
  note: string;
  status: 'pending' | 'approved' | 'rejected';
}

const INITIAL_EXCUSES: ExcuseItem[] = [
  {
    id: 'ex-1',
    studentName: 'Pula Sebego',
    studentCode: 'GIS-2026-0155',
    formLevel: 'Form 4',
    className: 'MATH-0580 · Period 2',
    note: 'Dental appointment at Gaborone Private Hospital; medical slip attached.',
    status: 'pending',
  },
  {
    id: 'ex-2',
    studentName: 'Lesedi Phiri',
    studentCode: 'GIS-2026-0219',
    formLevel: 'Form 4',
    className: 'PHYS-0625 · Period 1',
    note: 'Family travel delay on A1 highway; arrived at 08:25 CAT.',
    status: 'pending',
  },
];

const SAMPLE_PIN_SHEET = [
  { code: 'GIS-2026-0401', name: 'Kagiso Mothusi', form: 'Form 1', pin: '4821', parent: 'mothusi@example.bw' },
  { code: 'GIS-2026-0402', name: 'Boipelo Gaotingwe', form: 'Form 2', pin: '7394', parent: 'gaotingwe@example.bw' },
  { code: 'GIS-2026-0403', name: 'Otsile Sebina', form: 'Form 4', pin: '1950', parent: 'sebina@example.bw' },
];

export default function GisAdminPage() {
  const [excuses, setExcuses] = useState<ExcuseItem[]>(INITIAL_EXCUSES);
  const [notices, setNotices] = useState<NoticeItem[]>(INITIAL_NOTICES.slice(0, 3));
  const [pinSheet, setPinSheet] = useState(SAMPLE_PIN_SHEET);
  const [csvNotice, setCsvNotice] = useState<string | null>(null);

  const [noticeOpen, setNoticeOpen] = useState(false);
  const [noticeTitle, setNoticeTitle] = useState('');
  const [noticeBody, setNoticeBody] = useState('');

  const pendingCount = excuses.filter((e) => e.status === 'pending').length;

  function handleExcuseDecision(id: string, decision: 'approved' | 'rejected') {
    setExcuses((prev) => prev.map((e) => (e.id === id ? { ...e, status: decision } : e)));
  }

  function handleCsvFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setCsvNotice(`Parsed ${file.name} — 3 new GIS learners provisioned with 4-digit PINs.`);
    setPinSheet((prev) => [...prev]);
  }

  function handlePostNotice(e: React.FormEvent) {
    e.preventDefault();
    const created: NoticeItem = {
      id: `n-${Date.now()}`,
      title: noticeTitle.trim(),
      body: noticeBody.trim(),
      author: 'Dr. M. Kgosi',
      authorRole: 'Admin',
      audience: 'All School',
      isPinned: true,
      createdAt: 'Just now',
      sesSent: true,
    };
    setNotices((prev) => [created, ...prev]);
    setNoticeTitle('');
    setNoticeBody('');
    setNoticeOpen(false);
  }

  return (
    <SchoolShell
      schoolSlug="gis"
      roleLabel="Admin Portal"
      userName="Dr. M. Kgosi"
      userSubtitle="Principal's Office"
      navItems={ADMIN_NAV}
    >
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight text-foreground">
              GIS Administration Console
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Manage Form 1–4 rosters, parent excuse approvals, CSV PIN provisioning, and school notices.
            </p>
          </div>
          <Dialog open={noticeOpen} onOpenChange={setNoticeOpen}>
            <DialogTrigger asChild>
              <Button className="bg-[#0F2557] text-white hover:bg-[#091738]">
                <Plus className="h-4 w-4" />
                Post Pinned Notice
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Post School-Wide Notice</DialogTitle>
                <DialogDescription>
                  Pinned notices appear at the top of Teacher, Student, and Parent portals.
                </DialogDescription>
              </DialogHeader>
              <form onSubmit={handlePostNotice} className="space-y-4">
                <div className="space-y-1.5">
                  <Label htmlFor="adm-n-title">Headline</Label>
                  <Input
                    id="adm-n-title"
                    required
                    value={noticeTitle}
                    onChange={(e) => setNoticeTitle(e.target.value)}
                    placeholder="e.g. Form 4 IGCSE Mock Results Review"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="adm-n-body">Message</Label>
                  <Textarea
                    id="adm-n-body"
                    required
                    value={noticeBody}
                    onChange={(e) => setNoticeBody(e.target.value)}
                    placeholder="Write notice details..."
                  />
                </div>
                <Button type="submit" className="w-full bg-[#0F2557] text-white hover:bg-[#091738]">
                  Publish Pinned Notice
                </Button>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        {/* KPIs */}
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <KpiCard title="Enrolled Learners" value="642" delta="Form 1–4" icon={Users} />
          <KpiCard title="Teaching Staff" value="48" delta="Active" deltaTone="positive" icon={ShieldCheck} />
          <KpiCard title="Form 1–4 Classes" value="34" delta="IGCSE & Found." icon={BookOpen} />
          <KpiCard
            title="Pending Excuses"
            value={String(pendingCount)}
            delta={pendingCount > 0 ? 'Needs review' : 'All clear'}
            deltaTone={pendingCount > 0 ? 'negative' : 'positive'}
            icon={CheckCircle}
          />
        </div>

        {/* Excuse Approvals + Form Breakdown */}
        <div className="grid gap-6 lg:grid-cols-12">
          <Card className="lg:col-span-7">
            <CardHeader>
              <CardTitle className="text-base">Parent Excuse Approval Queue</CardTitle>
              <CardDescription>
                Review digital absence notes submitted by GIS parents and guardians.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {excuses.map((item) => (
                <div
                  key={item.id}
                  className="flex flex-col justify-between gap-3 rounded-xl border border-border p-4 sm:flex-row sm:items-center"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-semibold text-foreground">{item.studentName}</p>
                      <span className="font-mono text-xs text-muted-foreground">
                        {item.studentCode}
                      </span>
                      <Badge variant="outline">{item.formLevel}</Badge>
                    </div>
                    <p className="mt-1 text-xs font-medium text-muted-foreground">
                      {item.className}
                    </p>
                    <p className="mt-1.5 text-xs text-foreground">{item.note}</p>
                  </div>

                  <div className="flex shrink-0 items-center gap-2">
                    {item.status === 'pending' ? (
                      <>
                        <Button
                          size="sm"
                          variant="outline"
                          className="border-emerald-600 text-emerald-700 hover:bg-emerald-50"
                          onClick={() => handleExcuseDecision(item.id, 'approved')}
                        >
                          <CheckCircle className="h-3.5 w-3.5" />
                          Approve
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          className="border-rose-300 text-rose-700 hover:bg-rose-50"
                          onClick={() => handleExcuseDecision(item.id, 'rejected')}
                        >
                          <XCircle className="h-3.5 w-3.5" />
                          Reject
                        </Button>
                      </>
                    ) : (
                      <Badge variant={item.status === 'approved' ? 'present' : 'absent'} className="capitalize">
                        {item.status}
                      </Badge>
                    )}
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card className="lg:col-span-5">
            <CardHeader>
              <CardTitle className="text-base">Form 1–4 Attendance Health</CardTitle>
              <CardDescription>Live term-to-date rates across GIS High School</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {[
                { form: 'Form 1 (Foundation)', rate: 97.4, learners: 168 },
                { form: 'Form 2 (Foundation)', rate: 96.1, learners: 162 },
                { form: 'Form 3 (IGCSE Yr 1)', rate: 94.8, learners: 158 },
                { form: 'Form 4 (IGCSE Yr 2)', rate: 96.8, learners: 154 },
              ].map((row) => (
                <div key={row.form} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-foreground">
                      {row.form}{' '}
                      <span className="font-normal text-muted-foreground">({row.learners})</span>
                    </span>
                    <span className="font-mono font-bold tabular-nums">{row.rate}%</span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
                    <div
                      className="h-full rounded-full bg-[#0F2557] dark:bg-[#FABC03]"
                      style={{ width: `${row.rate}%` }}
                    />
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>

        {/* CSV Roster Importer & PIN Sheet Printer */}
        <Card>
          <CardHeader className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div>
              <CardTitle className="text-base">CSV Roster Importer &amp; Student PIN Sheet</CardTitle>
              <CardDescription>
                Bulk-provision GIS Admission IDs, 4-digit PINs, and linked parent emails.
              </CardDescription>
            </div>
            <div className="flex flex-wrap gap-2">
              <label className="inline-flex h-9 cursor-pointer items-center gap-2 rounded-lg border border-border bg-card px-3 text-xs font-semibold hover:bg-accent">
                <Upload className="h-3.5 w-3.5" />
                Upload CSV
                <input type="file" accept=".csv" className="hidden" onChange={handleCsvFile} />
              </label>
              <Button size="sm" variant="outline" onClick={() => window.print()}>
                <Printer className="h-3.5 w-3.5" />
                Print PIN Sheet
              </Button>
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            {csvNotice && (
              <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-medium text-emerald-700">
                {csvNotice}
              </div>
            )}
            <div className="overflow-x-auto rounded-xl border border-border">
              <table className="w-full text-sm">
                <thead className="border-b border-border bg-muted/40 text-[11px] uppercase tracking-wider text-muted-foreground">
                  <tr>
                    <th className="px-4 py-2.5 text-left">Admission ID</th>
                    <th className="px-4 py-2.5 text-left">Student Name</th>
                    <th className="px-4 py-2.5 text-left">Form</th>
                    <th className="px-4 py-2.5 text-left">4-Digit PIN</th>
                    <th className="px-4 py-2.5 text-left">Parent Email</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {pinSheet.map((row) => (
                    <tr key={row.code}>
                      <td className="px-4 py-2.5 font-mono text-xs font-semibold">{row.code}</td>
                      <td className="px-4 py-2.5 font-medium">{row.name}</td>
                      <td className="px-4 py-2.5 text-xs">{row.form}</td>
                      <td className="px-4 py-2.5 font-mono text-xs font-bold tracking-[0.2em]">
                        {row.pin}
                      </td>
                      <td className="px-4 py-2.5 text-xs text-muted-foreground">{row.parent}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>

        {/* Pinned Notices */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Recent GIS Announcements</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-3 md:grid-cols-3">
            {notices.map((n) => (
              <div key={n.id} className="rounded-xl border border-border p-4">
                <Badge variant="outline" className="mb-2">{n.audience}</Badge>
                <p className="text-sm font-bold text-foreground">{n.title}</p>
                <p className="mt-1.5 line-clamp-3 text-xs text-muted-foreground">{n.body}</p>
                <p className="mt-2 text-[11px] text-muted-foreground">{n.createdAt}</p>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </SchoolShell>
  );
}
