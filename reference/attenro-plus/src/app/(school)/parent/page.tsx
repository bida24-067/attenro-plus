'use client';

import { useState } from 'react';
import {
  CheckCircle2,
  ClipboardList,
  FileText,
  Megaphone,
  Paperclip,
  Users,
} from 'lucide-react';
import { SchoolShell, type SchoolNavItem } from '@/components/school/school-shell';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { INITIAL_NOTICES, type AttendanceStatus } from '@/lib/mock-data';
import { cn } from '@/lib/utils';

const PARENT_NAV: SchoolNavItem[] = [
  { label: 'Family Overview', href: '/parent', icon: Users },
  { label: 'School Notices', href: '/notices', icon: Megaphone },
];

interface ChildRecord {
  id: string;
  className: string;
  subjectCode: string;
  status: AttendanceStatus;
  dateLabel: string;
  excuseNote: string | null;
}

interface ChildProfile {
  id: string;
  fullName: string;
  studentCode: string;
  formLevel: string;
  attendanceRate: number;
  records: ChildRecord[];
}

const INITIAL_CHILDREN: ChildProfile[] = [
  {
    id: 'ch-1',
    fullName: 'Kagiso Motsumi',
    studentCode: 'GIS-2026-0104',
    formLevel: 'Form 4A',
    attendanceRate: 97.5,
    records: [
      { id: 'r1', className: 'IGCSE Mathematics', subjectCode: 'MATH-0580', status: 'present', dateLabel: 'Today · 08:02 CAT', excuseNote: null },
      { id: 'r2', className: 'IGCSE Physics', subjectCode: 'PHYS-0625', status: 'present', dateLabel: 'Yesterday · 09:46 CAT', excuseNote: null },
      { id: 'r3', className: 'IGCSE Chemistry', subjectCode: 'CHEM-0620', status: 'absent', dateLabel: '18 Dec · 10:35 CAT', excuseNote: null },
    ],
  },
  {
    id: 'ch-2',
    fullName: 'Oratile Motsumi',
    studentCode: 'GIS-2026-0312',
    formLevel: 'Form 2B',
    attendanceRate: 95.2,
    records: [
      { id: 'r4', className: 'Computer Science', subjectCode: 'CSCI-0478', status: 'present', dateLabel: 'Today · 08:01 CAT', excuseNote: null },
      { id: 'r5', className: 'World History', subjectCode: 'HIST-0470', status: 'late', dateLabel: 'Yesterday · 11:38 CAT', excuseNote: null },
    ],
  },
];

export default function GisParentPage() {
  const [children, setChildren] = useState<ChildProfile[]>(INITIAL_CHILDREN);
  const [selectedId, setSelectedId] = useState(INITIAL_CHILDREN[0].id);
  const [excuseTarget, setExcuseTarget] = useState<ChildRecord | null>(null);
  const [excuseNote, setExcuseNote] = useState('');
  const [attachmentName, setAttachmentName] = useState<string | null>(null);

  const selectedChild = children.find((c) => c.id === selectedId) || children[0];
  const parentNotices = INITIAL_NOTICES.filter(
    (n) => n.audience === 'Parents' || n.audience === 'All School'
  );

  function handleSubmitExcuse(e: React.FormEvent) {
    e.preventDefault();
    if (!excuseTarget) return;
    setChildren((prev) =>
      prev.map((child) =>
        child.id === selectedChild.id
          ? {
              ...child,
              records: child.records.map((rec) =>
                rec.id === excuseTarget.id
                  ? {
                      ...rec,
                      status: 'excused',
                      excuseNote: `${excuseNote.trim()}${attachmentName ? ` (Attached: ${attachmentName})` : ''}`,
                    }
                  : rec
              ),
            }
          : child
      )
    );
    setExcuseTarget(null);
    setExcuseNote('');
    setAttachmentName(null);
  }

  return (
    <SchoolShell
      schoolSlug="gis"
      roleLabel="Parent Portal"
      userName="Tebogo Motsumi"
      userSubtitle="Linked Guardian (2 Learners)"
      navItems={PARENT_NAV}
    >
      <div className="space-y-6">
        {/* Multi-Child Switcher */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight text-foreground">
              Family Attendance &amp; Notices
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Monitor live class attendance and submit digital excuse notes to GIS Administration.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {children.map((child) => {
              const active = child.id === selectedChild.id;
              return (
                <button
                  key={child.id}
                  type="button"
                  onClick={() => setSelectedId(child.id)}
                  className={cn(
                    'rounded-xl border px-3.5 py-2 text-left transition-all cursor-pointer',
                    active
                      ? 'border-[#0F2557] bg-[#0F2557] text-white shadow-xs'
                      : 'border-border bg-card text-foreground hover:bg-accent'
                  )}
                >
                  <p className="text-xs font-bold">{child.fullName}</p>
                  <p
                    className={cn(
                      'font-mono text-[10px]',
                      active ? 'text-[#FABC03]' : 'text-muted-foreground'
                    )}
                  >
                    {child.formLevel} · {child.studentCode}
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Child Summary + Records */}
        <div className="grid gap-6 lg:grid-cols-12">
          <Card className="lg:col-span-4">
            <CardHeader>
              <CardTitle className="text-base">{selectedChild.fullName}</CardTitle>
              <CardDescription>
                {selectedChild.formLevel} ·{' '}
                <span className="font-mono">{selectedChild.studentCode}</span>
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="rounded-xl border border-border bg-muted/40 p-4 text-center">
                <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Term Attendance Rate
                </p>
                <p className="mt-1 font-mono text-4xl font-extrabold text-[#0F2557] dark:text-[#FABC03] tabular-nums">
                  {selectedChild.attendanceRate.toFixed(1)}%
                </p>
              </div>
              <p className="text-xs text-muted-foreground">
                Amazon SES alerts are active for unexplained absences or arrivals after 07:35 CAT.
              </p>
            </CardContent>
          </Card>

          <Card className="lg:col-span-8">
            <CardHeader>
              <div className="flex items-center gap-2">
                <ClipboardList className="h-4 w-4 text-[#0F2557] dark:text-[#FABC03]" />
                <CardTitle className="text-base">Recent Attendance Records</CardTitle>
              </div>
              <CardDescription>
                Click &ldquo;Submit Excuse&rdquo; on any absence or late record to notify the school.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {selectedChild.records.map((rec) => (
                <div
                  key={rec.id}
                  className="flex flex-col justify-between gap-3 rounded-xl border border-border p-4 sm:flex-row sm:items-center"
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-bold text-[#0F2557] dark:text-[#FABC03]">
                        {rec.subjectCode}
                      </span>
                      <span className="text-sm font-bold text-foreground">{rec.className}</span>
                      <Badge variant={rec.status} className="capitalize">
                        {rec.status}
                      </Badge>
                    </div>
                    <p className="mt-1 text-xs text-muted-foreground">{rec.dateLabel}</p>
                    {rec.excuseNote && (
                      <p className="mt-1.5 inline-flex items-center gap-1 text-xs text-sky-700 dark:text-sky-300">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Excuse submitted: {rec.excuseNote}
                      </p>
                    )}
                  </div>

                  {(rec.status === 'absent' || rec.status === 'late') && !rec.excuseNote && (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => setExcuseTarget(rec)}
                    >
                      <FileText className="h-3.5 w-3.5" />
                      Submit Excuse
                    </Button>
                  )}
                </div>
              ))}
            </CardContent>
          </Card>
        </div>

        {/* Parent Notices */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">GIS Parent &amp; School Notices</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-3 md:grid-cols-2">
            {parentNotices.map((n) => (
              <div key={n.id} className="rounded-xl border border-border p-4">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-bold text-foreground">{n.title}</p>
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

      {/* Digital Excuse Modal */}
      <Dialog open={Boolean(excuseTarget)} onOpenChange={(o) => !o && setExcuseTarget(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Submit Digital Excuse Note</DialogTitle>
            <DialogDescription>
              {selectedChild.fullName} · {excuseTarget?.className} ({excuseTarget?.dateLabel})
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmitExcuse} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="excuse-note">Reason for Absence / Lateness</Label>
              <Textarea
                id="excuse-note"
                required
                value={excuseNote}
                onChange={(e) => setExcuseNote(e.target.value)}
                placeholder="e.g. Medical appointment at Gaborone Private Hospital..."
              />
            </div>
            <div>
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-border px-3 py-2 text-xs font-semibold hover:bg-accent">
                <Paperclip className="h-3.5 w-3.5" />
                {attachmentName ? attachmentName : 'Attach medical note / PDF (optional)'}
                <input
                  type="file"
                  className="hidden"
                  onChange={(e) => setAttachmentName(e.target.files?.[0]?.name || null)}
                />
              </label>
            </div>
            <Button type="submit" className="w-full bg-[#0F2557] text-white hover:bg-[#091738]">
              Send Excuse to GIS Admin
            </Button>
          </form>
        </DialogContent>
      </Dialog>
    </SchoolShell>
  );
}
