'use client';

import * as React from 'react';
import {
  Bell,
  BookOpen,
  Calendar,
  CheckCircle2,
  Clock,
  FileText,
  GraduationCap,
  KeyRound,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { AttenroLogo } from '@/components/brand/attenro-logo';

type DemoRole = 'admin' | 'teacher' | 'student' | 'parent';
type AttendanceMark = 'present' | 'late' | 'absent' | 'excused';

interface DemoStudent {
  id: string;
  code: string;
  name: string;
  form: string;
  status: AttendanceMark;
  method: string;
}

const INITIAL_ROSTER: DemoStudent[] = [
  { id: '1', code: 'KHS-2026-0101', name: 'Kagiso Motsumi', form: 'Form 4', status: 'present', method: '6-digit code · 08:02' },
  { id: '2', code: 'KHS-2026-0102', name: 'Neo Kgosi', form: 'Form 4', status: 'present', method: '6-digit code · 08:03' },
  { id: '3', code: 'KHS-2026-0103', name: 'Thabo Molefe', form: 'Form 4', status: 'late', method: 'Manual · 08:14' },
  { id: '4', code: 'KHS-2026-0104', name: 'Amantle Sechele', form: 'Form 4', status: 'present', method: '6-digit code · 08:01' },
  { id: '5', code: 'KHS-2026-0105', name: 'Pula Sebego', form: 'Form 4', status: 'absent', method: 'Unmarked' },
  { id: '6', code: 'KHS-2026-0106', name: 'Boitumelo Ndlovu', form: 'Form 4', status: 'excused', method: 'Excuse approved' },
];

const DEMO_GRADES = [
  { student: 'Kagiso Motsumi', code: 'KHS-2026-0101', assessment: 'IGCSE Math Quiz 3', score: '44 / 50', grade: 'A' },
  { student: 'Neo Kgosi', code: 'KHS-2026-0102', assessment: 'IGCSE Math Quiz 3', score: '41 / 50', grade: 'A' },
  { student: 'Thabo Molefe', code: 'KHS-2026-0103', assessment: 'IGCSE Math Quiz 3', score: '35 / 50', grade: 'B' },
  { student: 'Pula Sebego', code: 'KHS-2026-0105', assessment: 'IGCSE Math Quiz 3', score: '29 / 50', grade: 'C' },
];

const DEMO_NOTICES = [
  {
    id: 'n1',
    title: 'Form 4 Mock Exam Timetable Published',
    audience: 'Form 4 & Parents',
    date: 'Today · 07:45 CAT',
    body: 'Mock exams begin Monday 2 February. Please ensure learners arrive by 07:30.',
  },
  {
    id: 'n2',
    title: 'Afternoon Athletics Practice Moved to 15:30',
    audience: 'All Forms',
    date: 'Yesterday · 14:10 CAT',
    body: 'Track sessions will start 30 minutes later due to high midday temperatures.',
  },
];

const STATUS_BADGE: Record<AttendanceMark, string> = {
  present: 'bg-[#DCFCE7] text-[#16A34A]',
  late: 'bg-[#FEF3C7] text-[#D97706]',
  absent: 'bg-[#FEE2E2] text-[#DC2626]',
  excused: 'bg-[#DBEAFE] text-[#2563EB]',
};

const ROLE_SUBTITLE: Record<DemoRole, string> = {
  admin: 'Admin Office',
  teacher: 'Teacher Portal',
  student: 'Student Portal',
  parent: 'Parent Portal',
};

function KalahariCrest() {
  return (
    <svg
      width="40"
      height="40"
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="Kalahari High School Crest"
      className="shrink-0"
    >
      <path
        d="M10 8H54V31C54 45.5 43.5 54.5 32 59C20.5 54.5 10 45.5 10 31V8Z"
        fill="#14532D"
        stroke="#F59E0B"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      <path
        d="M14 11.5H50V30.5C50 42.6 41.4 50.3 32 54.4C22.6 50.3 14 42.6 14 30.5V11.5Z"
        stroke="#F59E0B"
        strokeWidth="1.25"
        strokeLinejoin="round"
      />
      <text
        x="32"
        y="37"
        textAnchor="middle"
        fill="#FFFFFF"
        fontSize="16"
        fontWeight="700"
        fontFamily="system-ui, sans-serif"
      >
        KHS
      </text>
    </svg>
  );
}

export function SchoolDemoPortal() {
  const [role, setRole] = React.useState<DemoRole>('teacher');
  const [roster, setRoster] = React.useState<DemoStudent[]>(INITIAL_ROSTER);
  const [checkInCode, setCheckInCode] = React.useState('');
  const [checkedInMsg, setCheckedInMsg] = React.useState<string | null>(null);
  const [excuseNote, setExcuseNote] = React.useState('');
  const [excuseSubmitted, setExcuseSubmitted] = React.useState(false);

  const presentCount = roster.filter((s) => s.status === 'present').length;
  const lateCount = roster.filter((s) => s.status === 'late').length;
  const absentCount = roster.filter((s) => s.status === 'absent').length;
  const attendancePct = Math.round(((presentCount + lateCount) / roster.length) * 100);

  const updateMark = (id: string, status: AttendanceMark) => {
    setRoster((prev) =>
      prev.map((s) =>
        s.id === id ? { ...s, status, method: 'Marked manually just now' } : s
      )
    );
  };

  const handleStudentCheckIn = (e: React.FormEvent) => {
    e.preventDefault();
    if (checkInCode.trim() === '482915') {
      updateMark('5', 'present');
      setCheckedInMsg('Checked in to Form 4A — IGCSE Mathematics!');
      setCheckInCode('');
    } else {
      setCheckedInMsg('Invalid code. Try 482915 for this sample session.');
    }
  };

  return (
    <div className="min-h-screen bg-[#FBFBFB] text-[#0F172A]">
      {/* Exact apps/school top navigation bar */}
      <header className="sticky top-0 z-30 border-b border-[#E2E8F0] bg-white">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <KalahariCrest />
            <div className="leading-tight">
              <div className="text-xs font-bold uppercase tracking-wide text-[#14532D] sm:text-sm">
                Kalahari High School
              </div>
              <div className="text-[11px] font-medium text-[#475569]">
                {ROLE_SUBTITLE[role]}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <span className="hidden rounded-md border border-[#F59E0B]/40 bg-[#FEF3C7] px-2.5 py-1 text-xs font-semibold text-[#92400E] sm:inline-flex">
              Demo school, sample data
            </span>
            <div className="flex rounded-lg border border-[#E2E8F0] bg-[#FBFBFB] p-1">
              {(['admin', 'teacher', 'student', 'parent'] as const).map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setRole(r)}
                  className={`rounded-md px-2.5 py-1 text-xs font-semibold capitalize transition-colors ${
                    role === r
                      ? 'bg-[#14532D] text-white'
                      : 'text-[#475569] hover:text-[#0F172A]'
                  }`}
                >
                  {r}
                </button>
              ))}
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6 sm:py-8">
        <div className="flex items-center justify-between rounded-lg border border-[#E2E8F0] bg-white px-4 py-2.5 text-xs text-[#475569]">
          <span>
            <strong className="text-[#0F172A]">Demo school, sample data</strong> — no login
            required. Static browser preview; reload resets changes.
          </span>
          <span className="hidden font-mono text-[11px] text-[#475569] md:inline">
            kalahari.attenro.com · Africa/Gaborone
          </span>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-lg border border-[#E2E8F0] bg-white p-4 shadow-2xs">
            <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-[#475569]">
              <span>Attendance Today</span>
              <Users className="h-4 w-4 text-[#14532D]" />
            </div>
            <p className="mt-2 font-mono text-2xl font-bold text-[#0F172A]">{attendancePct}%</p>
            <p className="mt-1 text-xs text-[#475569]">Form 4A · {roster.length} learners</p>
          </div>
          <div className="rounded-lg border border-[#E2E8F0] bg-white p-4 shadow-2xs">
            <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-[#475569]">
              <span>Present</span>
              <CheckCircle2 className="h-4 w-4 text-[#16A34A]" />
            </div>
            <p className="mt-2 font-mono text-2xl font-bold text-[#16A34A]">{presentCount}</p>
            <p className="mt-1 text-xs text-[#475569]">Checked in on time</p>
          </div>
          <div className="rounded-lg border border-[#E2E8F0] bg-white p-4 shadow-2xs">
            <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-[#475569]">
              <span>Late</span>
              <Clock className="h-4 w-4 text-[#D97706]" />
            </div>
            <p className="mt-2 font-mono text-2xl font-bold text-[#D97706]">{lateCount}</p>
            <p className="mt-1 text-xs text-[#475569]">Arrived after 08:05</p>
          </div>
          <div className="rounded-lg border border-[#E2E8F0] bg-white p-4 shadow-2xs">
            <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-[#475569]">
              <span>Unexcused Absent</span>
              <ShieldCheck className="h-4 w-4 text-[#DC2626]" />
            </div>
            <p className="mt-2 font-mono text-2xl font-bold text-[#DC2626]">{absentCount}</p>
            <p className="mt-1 text-xs text-[#475569]">Flagged for follow-up</p>
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-8">
            {role === 'teacher' && (
              <section className="rounded-lg border border-[#E2E8F0] bg-white shadow-2xs">
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-t-lg border-b border-[#E2E8F0] bg-[#14532D] px-5 py-3.5 text-white">
                  <div>
                    <h2 className="text-sm font-bold">
                      Tap-to-Mark Register — Form 4A (IGCSE Mathematics)
                    </h2>
                    <p className="text-xs text-emerald-100">
                      Period 2 · 08:00 – 08:45 · Room B204
                    </p>
                  </div>
                  <div className="rounded border border-[#F59E0B]/60 bg-black/20 px-3 py-1 font-mono text-sm font-bold tracking-[0.2em] text-[#F59E0B]">
                    482915
                  </div>
                </div>

                <div className="divide-y divide-[#E2E8F0] px-5">
                  {roster.map((student) => (
                    <div
                      key={student.id}
                      className="flex flex-wrap items-center justify-between gap-3 py-3"
                    >
                      <div>
                        <p className="text-sm font-semibold text-[#0F172A]">{student.name}</p>
                        <p className="font-mono text-xs text-[#475569]">
                          {student.code} · {student.method}
                        </p>
                      </div>
                      <div className="flex flex-wrap items-center gap-1.5">
                        {(['present', 'late', 'absent', 'excused'] as const).map((mark) => (
                          <button
                            key={mark}
                            type="button"
                            onClick={() => updateMark(student.id, mark)}
                            className={`rounded-md border px-2.5 py-1 text-xs font-semibold capitalize transition-colors ${
                              student.status === mark
                                ? `${STATUS_BADGE[mark]} border-transparent`
                                : 'border-[#E2E8F0] bg-white text-[#475569] hover:bg-slate-50'
                            }`}
                          >
                            {mark}
                          </button>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {role === 'student' && (
              <section className="rounded-lg border border-[#E2E8F0] bg-white p-5 shadow-2xs">
                <div className="mb-3 flex items-center gap-2">
                  <KeyRound className="h-4 w-4 text-[#14532D]" />
                  <h2 className="text-sm font-bold text-[#0F172A]">
                    6-Digit Classroom Check-In (Sample Student: Pula Sebego)
                  </h2>
                </div>
                <p className="mb-4 text-xs text-[#475569]">
                  Enter the active session code (<span className="font-mono font-bold">482915</span>)
                  to mark yourself Present for Period 2.
                </p>
                <form onSubmit={handleStudentCheckIn} className="flex flex-wrap gap-2">
                  <input
                    type="text"
                    maxLength={6}
                    value={checkInCode}
                    onChange={(e) => setCheckInCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                    placeholder="482915"
                    className="w-40 rounded-md border border-[#E2E8F0] px-3 py-2 font-mono text-sm tracking-[0.25em]"
                  />
                  <button
                    type="submit"
                    className="rounded-md bg-[#14532D] px-4 py-2 text-xs font-semibold text-white hover:opacity-95"
                  >
                    Check In
                  </button>
                </form>
                {checkedInMsg && (
                  <p className="mt-3 text-xs font-semibold text-[#14532D]">{checkedInMsg}</p>
                )}
              </section>
            )}

            {role === 'parent' && (
              <section className="rounded-lg border border-[#E2E8F0] bg-white p-5 shadow-2xs">
                <div className="mb-4 flex items-center justify-between border-b border-[#E2E8F0] pb-3">
                  <div className="flex items-center gap-2">
                    <GraduationCap className="h-4 w-4 text-[#14532D]" />
                    <h2 className="text-sm font-bold text-[#0F172A]">
                      Linked Child — Pula Sebego (KHS-2026-0105 · Form 4)
                    </h2>
                  </div>
                  <span className="rounded-full bg-[#FEE2E2] px-2.5 py-0.5 text-xs font-semibold text-[#DC2626]">
                    Absent Today
                  </span>
                </div>

                {excuseSubmitted ? (
                  <div className="rounded-md border border-emerald-200 bg-[#DCFCE7] px-3.5 py-2.5 text-xs font-semibold text-[#16A34A]">
                    Sample excuse note recorded in this browser preview.
                  </div>
                ) : (
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      if (excuseNote.trim()) setExcuseSubmitted(true);
                    }}
                    className="space-y-3"
                  >
                    <label className="block text-xs font-semibold text-[#0F172A]">
                      Submit Excuse Note
                    </label>
                    <textarea
                      value={excuseNote}
                      onChange={(e) => setExcuseNote(e.target.value)}
                      placeholder="e.g. Dental appointment at 08:30, medical note attached."
                      className="w-full rounded-md border border-[#E2E8F0] bg-white p-2.5 text-sm"
                      rows={3}
                    />
                    <button
                      type="submit"
                      className="rounded-md bg-[#14532D] px-4 py-2 text-xs font-semibold text-white hover:opacity-95"
                    >
                      Submit Excuse Note
                    </button>
                  </form>
                )}
              </section>
            )}

            <section className="rounded-lg border border-[#E2E8F0] bg-white p-5 shadow-2xs">
              <div className="mb-3 flex items-center gap-2">
                <BookOpen className="h-4 w-4 text-[#14532D]" />
                <h2 className="text-sm font-bold text-[#0F172A]">Gradebook — IGCSE Mathematics</h2>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-[#E2E8F0] text-xs uppercase text-[#475569]">
                    <tr>
                      <th className="py-2">Student</th>
                      <th className="py-2">Assessment</th>
                      <th className="py-2">Score</th>
                      <th className="py-2">Grade</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E2E8F0]">
                    {DEMO_GRADES.map((g) => (
                      <tr key={g.code}>
                        <td className="py-2.5">
                          <div className="font-medium text-[#0F172A]">{g.student}</div>
                          <div className="font-mono text-[11px] text-[#475569]">{g.code}</div>
                        </td>
                        <td className="py-2.5 text-xs text-[#475569]">{g.assessment}</td>
                        <td className="py-2.5 font-mono text-xs">{g.score}</td>
                        <td className="py-2.5 font-bold text-[#14532D]">{g.grade}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          </div>

          <div className="space-y-6 lg:col-span-4">
            <section className="rounded-lg border border-[#E2E8F0] bg-white p-5 shadow-2xs">
              <div className="mb-3 flex items-center gap-2">
                <Bell className="h-4 w-4 text-[#14532D]" />
                <h2 className="text-sm font-bold text-[#0F172A]">Official Notice Board</h2>
              </div>
              <div className="space-y-3">
                {DEMO_NOTICES.map((n) => (
                  <div key={n.id} className="rounded-md border border-[#E2E8F0] bg-[#FBFBFB] p-3">
                    <div className="flex items-center justify-between text-[11px] text-[#475569]">
                      <span className="font-semibold text-[#14532D]">{n.audience}</span>
                      <span className="flex items-center gap-1">
                        <Calendar className="h-3 w-3" />
                        {n.date}
                      </span>
                    </div>
                    <p className="mt-1 text-xs font-bold text-[#0F172A]">{n.title}</p>
                    <p className="mt-1 text-xs leading-relaxed text-[#475569]">{n.body}</p>
                  </div>
                ))}
              </div>
            </section>

            {role === 'admin' && (
              <section className="rounded-lg border border-[#E2E8F0] bg-white p-5 shadow-2xs">
                <div className="mb-3 flex items-center justify-between border-b border-[#E2E8F0] pb-3">
                  <div className="flex items-center gap-2">
                    <FileText className="h-4 w-4 text-[#14532D]" />
                    <h2 className="text-sm font-bold text-[#0F172A]">
                      Admin Overview — Form Attendance &amp; Excuse Queue
                    </h2>
                  </div>
                  <span className="rounded bg-[#FBFBFB] px-2 py-0.5 text-[11px] font-medium text-[#475569]">
                    Teachers run live registers
                  </span>
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  {[
                    { form: 'Form 1', learners: 92, rate: '96.7%' },
                    { form: 'Form 2', learners: 88, rate: '94.3%' },
                    { form: 'Form 3', learners: 84, rate: '95.2%' },
                    { form: 'Form 4', learners: 78, rate: '92.3%' },
                  ].map((f) => (
                    <div
                      key={f.form}
                      className="flex items-center justify-between rounded-md border border-[#E2E8F0] bg-[#FBFBFB] px-3.5 py-2.5 text-xs"
                    >
                      <span className="font-bold text-[#0F172A]">{f.form}</span>
                      <span className="font-mono text-[#14532D]">
                        {f.rate} · {f.learners} learners
                      </span>
                    </div>
                  ))}
                </div>
              </section>
            )}
          </div>
        </div>

        <footer className="flex items-center justify-between border-t border-[#E2E8F0] pt-4 text-xs text-[#475569]">
          <span>Kalahari High School · Sample Portal</span>
          <span className="inline-flex items-center gap-1.5">
            Powered by <AttenroLogo size="sm" className="h-4 w-auto" />
          </span>
        </footer>
      </main>
    </div>
  );
}
