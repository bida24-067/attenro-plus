export type AttendanceStatus = 'present' | 'late' | 'absent' | 'excused';
export type UserRole = 'admin' | 'coordinator' | 'teacher' | 'student' | 'parent';

export interface SchoolOption {
  slug: string;
  name: string;
  campus: string;
  framework: string;
  forms: string;
  studentsCount: number;
}

export const SCHOOL_OPTIONS: SchoolOption[] = [
  {
    slug: 'gis',
    name: 'Gaborone International School',
    campus: 'Block 8, Gaborone',
    framework: 'Cambridge IGCSE',
    forms: 'Form 1 – Form 4',
    studentsCount: 642,
  },
  {
    slug: 'maruapula',
    name: 'Maru-a-Pula School (Demo)',
    campus: 'Broadhurst, Gaborone',
    framework: 'IGCSE / A-Level',
    forms: 'Form 1 – Form 4',
    studentsCount: 785,
  },
  {
    slug: 'default',
    name: 'Attenro+ Demo Academy',
    campus: 'CBD, Gaborone',
    framework: 'Multi-Framework',
    forms: 'Form 1 – Form 4',
    studentsCount: 418,
  },
];

export interface StudentRosterRow {
  id: string;
  studentCode: string;
  name: string;
  formLevel: string;
  status: AttendanceStatus;
  checkInMethod: 'code' | 'manual' | null;
  checkedInAt: string | null;
  termRate: number;
  parentEmail: string;
}

export const INITIAL_ROSTER: StudentRosterRow[] = [
  { id: 's1', studentCode: 'GIS-2026-0104', name: 'Kagiso Motsumi', formLevel: 'Form 4', status: 'present', checkInMethod: 'code', checkedInAt: '08:02', termRate: 98.4, parentEmail: 't.motsumi@example.bw' },
  { id: 's2', studentCode: 'GIS-2026-0118', name: 'Neo Kgosi', formLevel: 'Form 4', status: 'present', checkInMethod: 'code', checkedInAt: '08:03', termRate: 96.1, parentEmail: 'm.kgosi@example.bw' },
  { id: 's3', studentCode: 'GIS-2026-0129', name: 'Thabo Molefe', formLevel: 'Form 4', status: 'late', checkInMethod: 'manual', checkedInAt: '08:14', termRate: 91.5, parentEmail: 'k.molefe@example.bw' },
  { id: 's4', studentCode: 'GIS-2026-0142', name: 'Amantle Sechele', formLevel: 'Form 4', status: 'present', checkInMethod: 'code', checkedInAt: '08:01', termRate: 99.2, parentEmail: 'l.sechele@example.bw' },
  { id: 's5', studentCode: 'GIS-2026-0155', name: 'Pula Sebego', formLevel: 'Form 4', status: 'absent', checkInMethod: null, checkedInAt: null, termRate: 84.0, parentEmail: 'r.sebego@example.bw' },
  { id: 's6', studentCode: 'GIS-2026-0167', name: 'Boitumelo Ndlovu', formLevel: 'Form 4', status: 'excused', checkInMethod: 'manual', checkedInAt: null, termRate: 94.8, parentEmail: 's.ndlovu@example.bw' },
  { id: 's7', studentCode: 'GIS-2026-0181', name: 'Oatile Ramokhua', formLevel: 'Form 4', status: 'present', checkInMethod: 'code', checkedInAt: '08:04', termRate: 95.3, parentEmail: 'n.ramokhua@example.bw' },
  { id: 's8', studentCode: 'GIS-2026-0194', name: 'Lorato Tau', formLevel: 'Form 4', status: 'present', checkInMethod: 'code', checkedInAt: '08:02', termRate: 97.6, parentEmail: 'd.tau@example.bw' },
  { id: 's9', studentCode: 'GIS-2026-0208', name: 'Tshepo Banda', formLevel: 'Form 4', status: 'present', checkInMethod: 'code', checkedInAt: '08:05', termRate: 93.2, parentEmail: 'p.banda@example.bw' },
  { id: 's10', studentCode: 'GIS-2026-0219', name: 'Lesedi Phiri', formLevel: 'Form 4', status: 'absent', checkInMethod: null, checkedInAt: null, termRate: 87.9, parentEmail: 'g.phiri@example.bw' },
];

export interface AttendanceSessionItem {
  id: string;
  className: string;
  subjectCode: string;
  formLevel: string;
  teacher: string;
  room: string;
  type: 'scheduled' | 'adhoc';
  reason?: string;
  sixDigitCode: string;
  timeWindow: string;
  status: 'open' | 'closed';
  presentCount: number;
  totalCount: number;
}

export const INITIAL_SESSIONS: AttendanceSessionItem[] = [
  {
    id: 'ses-1',
    className: 'Form 4A — IGCSE Mathematics',
    subjectCode: 'MATH-0580',
    formLevel: 'Form 4',
    teacher: 'Ms. K. Modise',
    room: 'Block B · 204',
    type: 'scheduled',
    sixDigitCode: '482915',
    timeWindow: '08:00 – 08:45 CAT',
    status: 'open',
    presentCount: 24,
    totalCount: 26,
  },
  {
    id: 'ses-2',
    className: 'Form 3B — IGCSE Biology',
    subjectCode: 'BIOL-0610',
    formLevel: 'Form 3',
    teacher: 'Mr. D. Patel',
    room: 'Science Lab 2',
    type: 'scheduled',
    sixDigitCode: '719304',
    timeWindow: '08:00 – 08:45 CAT',
    status: 'open',
    presentCount: 21,
    totalCount: 24,
  },
  {
    id: 'ses-3',
    className: 'Form 2A — Debate Club',
    subjectCode: 'CLUB-DEB',
    formLevel: 'Form 2',
    teacher: 'Mrs. T. Khama',
    room: 'Auditorium',
    type: 'adhoc',
    reason: 'Inter-school prep session',
    sixDigitCode: '305842',
    timeWindow: '14:30 – 15:30 CAT',
    status: 'open',
    presentCount: 16,
    totalCount: 19,
  },
  {
    id: 'ses-4',
    className: 'Form 1C — English Language',
    subjectCode: 'ENGL-0500',
    formLevel: 'Form 1',
    teacher: 'Mr. S. Ncube',
    room: 'Block A · 108',
    type: 'scheduled',
    sixDigitCode: '641209',
    timeWindow: '07:15 – 08:00 CAT',
    status: 'closed',
    presentCount: 28,
    totalCount: 28,
  },
];

export interface NoticeItem {
  id: string;
  title: string;
  body: string;
  author: string;
  authorRole: string;
  audience: string;
  isPinned: boolean;
  createdAt: string;
  sesSent?: boolean;
}

export const INITIAL_NOTICES: NoticeItem[] = [
  {
    id: 'n1',
    title: 'Mock IGCSE Examination Timetable Released',
    body: 'Form 4 mock examination dates run from 18 May to 2 June. Students must report to the Main Hall 15 minutes prior to every paper in full uniform with transparent stationery bags.',
    author: 'Dr. M. Kgosi',
    authorRole: 'Deputy Principal',
    audience: 'Form 4',
    isPinned: true,
    createdAt: '2 hours ago',
    sesSent: true,
  },
  {
    id: 'n2',
    title: 'Morning Gate Check-In Closes at 07:35 CAT',
    body: 'Parents are reminded that any student arriving after 07:35 CAT is logged as Late via Attenro+ and an automated Amazon SES alert is dispatched to primary guardians.',
    author: 'Administration Office',
    authorRole: 'School Admin',
    audience: 'Parents',
    isPinned: true,
    createdAt: 'Yesterday · 15:40',
    sesSent: true,
  },
  {
    id: 'n3',
    title: 'Robotics & Coding Club — Room Change',
    body: 'This Thursday’s meeting moves from Lab 1 to the Innovation Hub (Block C). Attendance will be taken using an ad-hoc 6-digit check-in code.',
    author: 'Mr. K. Masire',
    authorRole: 'Teacher',
    audience: 'Clubs',
    isPinned: false,
    createdAt: '2 days ago',
    sesSent: false,
  },
  {
    id: 'n4',
    title: 'Term 2 Sports Day Volunteer Sign-Up',
    body: 'Form 1–3 parents interested in supporting hydration stations or timekeeping on 14 June can reply via the parent portal notice thread.',
    author: 'Ms. L. Dube',
    authorRole: 'Head of PE',
    audience: 'All School',
    isPinned: false,
    createdAt: '4 days ago',
    sesSent: true,
  },
];

export interface ClassRosterRow {
  id: string;
  code: string;
  name: string;
  formLevel: 'Form 1' | 'Form 2' | 'Form 3' | 'Form 4';
  framework: 'IGCSE' | 'IB MYP' | 'Foundation';
  teacher: string;
  room: string;
  students: number;
  avgAttendance: number;
  schedule: string;
}

export const CLASSES_DATA: ClassRosterRow[] = [
  { id: 'c1', code: 'MATH-0580', name: 'Form 4A — IGCSE Mathematics', formLevel: 'Form 4', framework: 'IGCSE', teacher: 'Ms. K. Modise', room: 'Block B · 204', students: 26, avgAttendance: 96.4, schedule: 'Mon, Wed, Fri · P2' },
  { id: 'c2', code: 'PHYS-0625', name: 'Form 4B — IGCSE Physics', formLevel: 'Form 4', framework: 'IGCSE', teacher: 'Mr. R. Okafor', room: 'Physics Lab 1', students: 24, avgAttendance: 94.8, schedule: 'Tue, Thu · P3' },
  { id: 'c3', code: 'CHEM-0620', name: 'Form 4A — IGCSE Chemistry', formLevel: 'Form 4', framework: 'IGCSE', teacher: 'Dr. S. Moyo', room: 'Chem Lab 2', students: 25, avgAttendance: 95.1, schedule: 'Mon, Thu · P4' },
  { id: 'c4', code: 'BIOL-0610', name: 'Form 3B — IGCSE Biology', formLevel: 'Form 3', framework: 'IGCSE', teacher: 'Mr. D. Patel', room: 'Science Lab 2', students: 24, avgAttendance: 92.7, schedule: 'Tue, Fri · P2' },
  { id: 'c5', code: 'ENGL-0500', name: 'Form 3A — First Language English', formLevel: 'Form 3', framework: 'IGCSE', teacher: 'Mrs. T. Khama', room: 'Block A · 105', students: 28, avgAttendance: 97.2, schedule: 'Daily · P1' },
  { id: 'c6', code: 'HIST-0470', name: 'Form 2A — World History', formLevel: 'Form 2', framework: 'IB MYP', teacher: 'Mr. G. Letsholo', room: 'Block C · 301', students: 27, avgAttendance: 93.9, schedule: 'Mon, Wed · P5' },
  { id: 'c7', code: 'CSCI-0478', name: 'Form 2B — Computer Science', formLevel: 'Form 2', framework: 'IGCSE', teacher: 'Mr. K. Masire', room: 'ICT Hub 1', students: 22, avgAttendance: 98.1, schedule: 'Wed, Fri · P3' },
  { id: 'c8', code: 'MATH-F1', name: 'Form 1C — Foundation Maths', formLevel: 'Form 1', framework: 'Foundation', teacher: 'Ms. P. Seretse', room: 'Block A · 102', students: 28, avgAttendance: 96.8, schedule: 'Mon–Thu · P2' },
  { id: 'c9', code: 'ENGL-F1', name: 'Form 1C — English Language', formLevel: 'Form 1', framework: 'Foundation', teacher: 'Mr. S. Ncube', room: 'Block A · 108', students: 28, avgAttendance: 97.5, schedule: 'Daily · P1' },
  { id: 'c10', code: 'GEOG-0460', name: 'Form 3C — Geography', formLevel: 'Form 3', framework: 'IGCSE', teacher: 'Ms. N. Malinga', room: 'Block C · 202', students: 23, avgAttendance: 91.6, schedule: 'Tue, Thu · P4' },
];

export interface UserDirectoryRow {
  id: string;
  name: string;
  email: string;
  identifier: string;
  role: UserRole;
  formOrDept: string;
  status: 'active' | 'pending' | 'bounced';
  lastSeen: string;
}

export const INITIAL_USERS: UserDirectoryRow[] = [
  { id: 'u1', name: 'Dr. M. Kgosi', email: 'm.kgosi@gis.ac.bw', identifier: 'ADM-001', role: 'admin', formOrDept: 'Executive Leadership', status: 'active', lastSeen: 'Just now' },
  { id: 'u2', name: 'Ms. K. Modise', email: 'k.modise@gis.ac.bw', identifier: 'TCH-014', role: 'teacher', formOrDept: 'Mathematics', status: 'active', lastSeen: '5 min ago' },
  { id: 'u3', name: 'Mr. D. Patel', email: 'd.patel@gis.ac.bw', identifier: 'TCH-022', role: 'teacher', formOrDept: 'Sciences', status: 'active', lastSeen: '18 min ago' },
  { id: 'u4', name: 'Mrs. T. Khama', email: 't.khama@gis.ac.bw', identifier: 'CRD-003', role: 'coordinator', formOrDept: 'IGCSE Curriculum', status: 'active', lastSeen: '1 hr ago' },
  { id: 'u5', name: 'Kagiso Motsumi', email: 'gis-2026-0104@students.gis.ac.bw', identifier: 'GIS-2026-0104', role: 'student', formOrDept: 'Form 4A', status: 'active', lastSeen: '2 min ago' },
  { id: 'u6', name: 'Amantle Sechele', email: 'gis-2026-0142@students.gis.ac.bw', identifier: 'GIS-2026-0142', role: 'student', formOrDept: 'Form 4A', status: 'active', lastSeen: '4 min ago' },
  { id: 'u7', name: 'Thabo Molefe', email: 'gis-2026-0129@students.gis.ac.bw', identifier: 'GIS-2026-0129', role: 'student', formOrDept: 'Form 4A', status: 'active', lastSeen: '12 min ago' },
  { id: 'u8', name: 'Tebogo Motsumi', email: 't.motsumi@example.bw', identifier: 'PAR-409', role: 'parent', formOrDept: 'Linked: Kagiso (F4A)', status: 'active', lastSeen: 'Today · 07:52' },
  { id: 'u9', name: 'Rre Sebego', email: 'r.sebego@example.bw', identifier: 'PAR-512', role: 'parent', formOrDept: 'Linked: Pula (F4A)', status: 'bounced', lastSeen: '3 days ago' },
  { id: 'u10', name: 'Mma Sechele', email: 'l.sechele@example.bw', identifier: 'PAR-388', role: 'parent', formOrDept: 'Linked: Amantle (F4A)', status: 'pending', lastSeen: 'Invited' },
];

export const WEEKLY_ATTENDANCE_SERIES = [
  { day: 'Mon', present: 96.2, late: 2.1, absent: 1.7 },
  { day: 'Tue', present: 95.4, late: 2.8, absent: 1.8 },
  { day: 'Wed', present: 97.1, late: 1.6, absent: 1.3 },
  { day: 'Thu', present: 94.8, late: 3.1, absent: 2.1 },
  { day: 'Fri', present: 96.7, late: 1.9, absent: 1.4 },
];
