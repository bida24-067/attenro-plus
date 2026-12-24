'use client';

import * as React from 'react';
import { Eye, Megaphone, ShieldAlert, Users, Plus, X } from 'lucide-react';
import { PortalShell } from '@/components/portal-shell';
import { NoticeBoard, type NoticeItem } from '@/components/notice-board';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { useToast } from '@/components/ui/use-toast';

interface AuditLogRow {
  id: string;
  actor_name: string | null;
  action: string;
  target_type: string;
  target_id: string;
  metadata: string | null;
  created_at: number | string;
}

interface FormStat {
  formLevel: string;
  studentCount: number;
  attendanceRate: number;
}

export default function HeadTeacherPortalPage() {
  const { toast } = useToast();
  const [stats, setStats] = React.useState({
    totalStudents: 0,
    totalTeachers: 0,
    totalClasses: 0,
    pendingExcuses: 0,
  });
  const [formBreakdown, setFormBreakdown] = React.useState<FormStat[]>([]);
  const [notices, setNotices] = React.useState<NoticeItem[]>([]);
  const [auditLogs, setAuditLogs] = React.useState<AuditLogRow[]>([]);
  const [showNoticeModal, setShowNoticeModal] = React.useState(false);
  const [noticeTitle, setNoticeTitle] = React.useState('');
  const [noticeBody, setNoticeBody] = React.useState('');
  const [posting, setPosting] = React.useState(false);

  const loadData = React.useCallback(async () => {
    const [admRes, notRes, audRes] = await Promise.all([
      fetch('/api/admin/import'),
      fetch('/api/notices'),
      fetch('/api/head-teacher/audit-logs'),
    ]);
    if (admRes.ok) {
      const data = await admRes.json();
      if (data.stats) setStats(data.stats);
      if (data.formBreakdown) setFormBreakdown(data.formBreakdown);
    }
    if (notRes.ok) {
      const data = await notRes.json();
      setNotices(data.notices || []);
    }
    if (audRes.ok) {
      const data = await audRes.json();
      setAuditLogs(data.logs || []);
    }
  }, []);

  React.useEffect(() => {
    void loadData();
  }, [loadData]);

  const handlePostNotice = async (e: React.FormEvent) => {
    e.preventDefault();
    setPosting(true);
    try {
      const res = await fetch('/api/notices', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: noticeTitle,
          body: noticeBody,
          audience_tag: 'all',
          is_pinned: true,
        }),
      });
      if (!res.ok) {
        toast({ title: 'Failed to post notice', variant: 'destructive' });
        return;
      }
      toast({ title: 'Notice published' });
      setNoticeTitle('');
      setNoticeBody('');
      setShowNoticeModal(false);
      await loadData();
    } finally {
      setPosting(false);
    }
  };

  return (
    <PortalShell
      role="head_teacher"
      userName="Head Teacher"
      userMeta="Read-Only Oversight & Notices"
      navItems={[
        { label: 'Overview', href: '/head-teacher', icon: <Eye className="h-4 w-4" /> },
      ]}
    >
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-textPrimary">Head Teacher Overview</h1>
          <p className="text-xs text-textMuted">
            Read-only visibility into attendance, marks, excuse notes, and audit logs.
          </p>
        </div>
        <Button onClick={() => setShowNoticeModal(true)}>
          <Plus className="h-4 w-4" />
          Post Notice
        </Button>
      </div>

      <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card className="border-borderSubtle bg-white p-4">
          <div className="flex items-center justify-between text-xs font-semibold text-textMuted">
            <span>Total Students</span>
            <Users className="h-4 w-4 text-gisNavy" />
          </div>
          <p className="mt-2 font-mono text-2xl font-bold">{stats.totalStudents}</p>
        </Card>
        <Card className="border-borderSubtle bg-white p-4">
          <div className="flex items-center justify-between text-xs font-semibold text-textMuted">
            <span>Teachers</span>
            <Eye className="h-4 w-4 text-gisNavy" />
          </div>
          <p className="mt-2 font-mono text-2xl font-bold">{stats.totalTeachers}</p>
        </Card>
        <Card className="border-borderSubtle bg-white p-4">
          <div className="flex items-center justify-between text-xs font-semibold text-textMuted">
            <span>Active Classes</span>
            <Megaphone className="h-4 w-4 text-gisNavy" />
          </div>
          <p className="mt-2 font-mono text-2xl font-bold">{stats.totalClasses}</p>
        </Card>
        <Card className="border-borderSubtle bg-white p-4">
          <div className="flex items-center justify-between text-xs font-semibold text-textMuted">
            <span>Pending Excuses</span>
            <ShieldAlert className="h-4 w-4 text-statusLate" />
          </div>
          <p className="mt-2 font-mono text-2xl font-bold">{stats.pendingExcuses}</p>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-7">
          <Card className="border-borderSubtle bg-white p-5">
            <h2 className="mb-3 text-sm font-bold text-textPrimary">
              Attendance by Form / Year
            </h2>
            {formBreakdown.length === 0 ? (
              <p className="text-xs text-textMuted">No form attendance records yet.</p>
            ) : (
              <div className="space-y-2">
                {formBreakdown.map((f) => (
                  <div
                    key={f.formLevel}
                    className="flex items-center justify-between rounded border border-borderSubtle px-3 py-2 text-xs"
                  >
                    <span className="font-semibold">{f.formLevel}</span>
                    <span className="font-mono">{f.attendanceRate}% ({f.studentCount} learners)</span>
                  </div>
                ))}
              </div>
            )}
          </Card>

          <Card className="border-borderSubtle bg-white p-5">
            <h2 className="mb-3 flex items-center gap-2 text-sm font-bold text-textPrimary">
              <ShieldAlert className="h-4 w-4 text-statusAbsent" />
              Audit Log (Including Teacher Own-Child Mark Edits)
            </h2>
            {auditLogs.length === 0 ? (
              <p className="text-xs text-textMuted">No audit events recorded yet.</p>
            ) : (
              <div className="divide-y divide-borderSubtle">
                {auditLogs.map((log) => (
                  <div key={log.id} className="py-2.5 text-xs">
                    <div className="flex items-center justify-between font-semibold">
                      <span
                        className={
                          log.action === 'teacher_own_child_grade_edit'
                            ? 'text-statusAbsent'
                            : 'text-textPrimary'
                        }
                      >
                        {log.action}
                      </span>
                      <span className="font-mono text-[11px] text-textMuted">
                        {log.actor_name || 'System'}
                      </span>
                    </div>
                    {log.metadata && (
                      <p className="mt-0.5 font-mono text-[11px] text-textMuted">
                        {log.metadata}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>

        <div className="lg:col-span-5">
          <NoticeBoard notices={notices} />
        </div>
      </div>

      {showNoticeModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <Card className="w-full max-w-md bg-white p-6">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-base font-bold">Post School Notice</h3>
              <button type="button" onClick={() => setShowNoticeModal(false)}>
                <X className="h-4 w-4" />
              </button>
            </div>
            <form onSubmit={handlePostNotice} className="space-y-3">
              <Input
                value={noticeTitle}
                onChange={(e) => setNoticeTitle(e.target.value)}
                placeholder="Notice title"
                required
              />
              <textarea
                value={noticeBody}
                onChange={(e) => setNoticeBody(e.target.value)}
                placeholder="Message..."
                className="w-full rounded-md border border-borderSubtle p-2.5 text-sm"
                rows={4}
                required
              />
              <Button type="submit" disabled={posting} className="w-full">
                {posting ? 'Publishing...' : 'Publish Notice'}
              </Button>
            </form>
          </Card>
        </div>
      )}
    </PortalShell>
  );
}
