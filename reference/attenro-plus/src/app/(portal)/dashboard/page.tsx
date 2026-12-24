import Link from 'next/link';
import {
  ArrowRight,
  CalendarClock,
  CheckCircle2,
  ClipboardCheck,
  MailCheck,
  Pin,
  TrendingUp,
  UserX,
} from 'lucide-react';
import { KpiCard } from '@/components/portal/kpi-card';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  INITIAL_NOTICES,
  INITIAL_SESSIONS,
  WEEKLY_ATTENDANCE_SERIES,
} from '@/lib/mock-data';
import { getGaboroneNow } from '@/lib/gaborone-time';

export const metadata = {
  title: 'Dashboard',
};

export default function DashboardPage() {
  const now = getGaboroneNow();
  const openSessions = INITIAL_SESSIONS.filter((s) => s.status === 'open');
  const pinnedNotices = INITIAL_NOTICES.filter((n) => n.isPinned);

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-foreground">
            Daily Attendance Overview
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {now.formattedDate} · Live snapshot in <span className="font-mono">Africa/Gaborone</span>
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" asChild>
            <Link href="/attendance/sessions">
              <CalendarClock className="h-4 w-4" />
              Manage Sessions
            </Link>
          </Button>
          <Button asChild>
            <Link href="/attendance">
              <ClipboardCheck className="h-4 w-4" />
              Launch 6-Digit Check-In
            </Link>
          </Button>
        </div>
      </div>

      {/* KPI Row */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          title="Present Rate Today"
          value="96.4%"
          delta="+1.2%"
          deltaTone="positive"
          description="619 of 642 enrolled learners"
          icon={CheckCircle2}
        />
        <KpiCard
          title="Open Check-In Codes"
          value={String(openSessions.length)}
          delta="Live now"
          deltaTone="neutral"
          description="Across Form 1 – Form 4 & clubs"
          icon={ClipboardCheck}
        />
        <KpiCard
          title="Unexplained Absences"
          value="11"
          delta="-3 vs yesterday"
          deltaTone="positive"
          description="Pending parent excuse notes"
          icon={UserX}
        />
        <KpiCard
          title="SES Parent Alerts Sent"
          value="19"
          delta="100% delivered"
          deltaTone="positive"
          description="Via Amazon SES (us-east-1)"
          icon={MailCheck}
        />
      </div>

      {/* Main Grid: Chart + Live Sessions */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Weekly Attendance Bar Chart */}
        <Card className="lg:col-span-7">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <div>
              <CardTitle className="text-base">Weekly Attendance Trend</CardTitle>
              <CardDescription>Present vs. Late &amp; Absent across Form 1–4</CardDescription>
            </div>
            <Badge variant="present">
              <TrendingUp className="h-3 w-3" />
              96.0% avg
            </Badge>
          </CardHeader>
          <CardContent className="pt-4">
            <div className="flex h-56 items-end justify-between gap-3 sm:gap-6 px-2">
              {WEEKLY_ATTENDANCE_SERIES.map((d) => (
                <div key={d.day} className="flex flex-1 flex-col items-center gap-2">
                  <span className="font-mono text-xs font-semibold text-foreground tabular-nums">
                    {d.present}%
                  </span>
                  <div className="flex h-40 w-full max-w-[52px] flex-col justify-end overflow-hidden rounded-lg bg-muted">
                    <div
                      className="w-full bg-[#E22D35] transition-all"
                      style={{ height: `${Math.max(4, d.absent * 3.5)}%` }}
                      title={`Absent: ${d.absent}%`}
                    />
                    <div
                      className="w-full bg-amber-400 transition-all"
                      style={{ height: `${Math.max(4, d.late * 3.5)}%` }}
                      title={`Late: ${d.late}%`}
                    />
                    <div
                      className="w-full bg-slate-navy dark:bg-slate-200 transition-all"
                      style={{ height: `${d.present * 0.78}%` }}
                      title={`Present: ${d.present}%`}
                    />
                  </div>
                  <span className="text-xs font-medium text-muted-foreground">{d.day}</span>
                </div>
              ))}
            </div>
            <div className="mt-5 flex flex-wrap items-center gap-5 border-t border-border pt-4 text-xs text-muted-foreground">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-xs bg-slate-navy dark:bg-slate-200" />
                Present
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-xs bg-amber-400" />
                Late
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-xs bg-[#E22D35]" />
                Absent
              </span>
            </div>
          </CardContent>
        </Card>

        {/* Live Check-In Sessions */}
        <Card className="lg:col-span-5">
          <CardHeader className="flex flex-row items-center justify-between pb-3">
            <div>
              <CardTitle className="text-base">Live Check-In Sessions</CardTitle>
              <CardDescription>Active 6-digit classroom codes</CardDescription>
            </div>
            <Link
              href="/attendance/sessions"
              className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
            >
              View all
              <ArrowRight className="h-3 w-3" />
            </Link>
          </CardHeader>
          <CardContent className="space-y-3">
            {openSessions.map((ses) => {
              const pct = Math.round((ses.presentCount / ses.totalCount) * 100);
              return (
                <div
                  key={ses.id}
                  className="rounded-xl border border-border bg-muted/30 p-3.5 transition-colors hover:bg-muted/60"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-foreground">
                        {ses.className}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {ses.teacher} · {ses.room}
                      </p>
                    </div>
                    <Badge variant={ses.type === 'adhoc' ? 'late' : 'present'}>
                      {ses.type === 'adhoc' ? 'Ad-hoc' : 'Scheduled'}
                    </Badge>
                  </div>
                  <div className="mt-3 flex items-center justify-between">
                    <span className="rounded-md border border-border bg-card px-2.5 py-1 font-mono text-sm font-bold tracking-[0.2em] text-foreground tabular-nums">
                      {ses.sixDigitCode}
                    </span>
                    <div className="text-right">
                      <p className="font-mono text-xs font-bold text-foreground tabular-nums">
                        {ses.presentCount} / {ses.totalCount}
                      </p>
                      <p className="text-[11px] text-muted-foreground">{pct}% checked in</p>
                    </div>
                  </div>
                </div>
              );
            })}
          </CardContent>
        </Card>
      </div>

      {/* Bottom Row: Pinned Notices & Form Breakdown */}
      <div className="grid gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-7">
          <CardHeader className="flex flex-row items-center justify-between pb-3">
            <div>
              <CardTitle className="text-base">Pinned School Notices</CardTitle>
              <CardDescription>Broadcast announcements visible to families</CardDescription>
            </div>
            <Link
              href="/notices"
              className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
            >
              Open board
              <ArrowRight className="h-3 w-3" />
            </Link>
          </CardHeader>
          <CardContent className="space-y-3">
            {pinnedNotices.map((notice) => (
              <div key={notice.id} className="rounded-xl border border-border p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Pin className="h-3.5 w-3.5 text-[#E22D35]" />
                    <h3 className="text-sm font-semibold text-foreground">{notice.title}</h3>
                  </div>
                  <Badge variant="red">{notice.audience}</Badge>
                </div>
                <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                  {notice.body}
                </p>
                <p className="mt-2 text-[11px] text-muted-foreground">
                  {notice.author} · {notice.createdAt}
                </p>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card className="lg:col-span-5">
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Attendance by Form Level</CardTitle>
            <CardDescription>Term-to-date average · Form 1 to Form 4</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {[
              { form: 'Form 1', rate: 97.4, learners: 168 },
              { form: 'Form 2', rate: 96.1, learners: 162 },
              { form: 'Form 3', rate: 94.8, learners: 158 },
              { form: 'Form 4', rate: 96.8, learners: 154 },
            ].map((item) => (
              <div key={item.form} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-foreground">
                    {item.form}{' '}
                    <span className="font-normal text-muted-foreground">({item.learners} learners)</span>
                  </span>
                  <span className="font-mono font-bold text-foreground tabular-nums">
                    {item.rate}%
                  </span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
                  <div
                    className="h-full rounded-full bg-[#E22D35]"
                    style={{ width: `${item.rate}%` }}
                  />
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
