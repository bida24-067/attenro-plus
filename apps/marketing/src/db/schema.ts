import { sqliteTable, text, integer, index } from 'drizzle-orm/sqlite-core';

// ---------------------------------------------------------------------------
// Better Auth Core Tables (SQLite / Cloudflare D1)
// ---------------------------------------------------------------------------
export const user = sqliteTable(
  'user',
  {
    id: text('id').primaryKey(),
    name: text('name').notNull(),
    email: text('email').notNull().unique(),
    emailVerified: integer('email_verified', { mode: 'boolean' }).notNull().default(false),
    image: text('image'),
    role: text('role', { enum: ['admin', 'coordinator', 'teacher', 'student', 'parent'] })
      .notNull()
      .default('student'),
    username: text('username').unique(),
    displayUsername: text('display_username'),
    studentCode: text('student_code').unique(),
    formLevel: text('form_level'),
    mustChangePassword: integer('must_change_password', { mode: 'boolean' })
      .notNull()
      .default(false),
    emailStatus: text('email_status', { enum: ['valid', 'bounced', 'unverified'] })
      .notNull()
      .default('valid'),
    banned: integer('banned', { mode: 'boolean' }).default(false),
    banReason: text('ban_reason'),
    banExpires: integer('ban_expires', { mode: 'timestamp' }),
    createdAt: integer('created_at', { mode: 'timestamp' }).notNull(),
    updatedAt: integer('updated_at', { mode: 'timestamp' }).notNull(),
  },
  (table) => [
    index('user_email_idx').on(table.email),
    index('user_username_idx').on(table.username),
    index('user_role_idx').on(table.role),
  ]
);

export const session = sqliteTable(
  'session',
  {
    id: text('id').primaryKey(),
    expiresAt: integer('expires_at', { mode: 'timestamp' }).notNull(),
    token: text('token').notNull().unique(),
    createdAt: integer('created_at', { mode: 'timestamp' }).notNull(),
    updatedAt: integer('updated_at', { mode: 'timestamp' }).notNull(),
    ipAddress: text('ip_address'),
    userAgent: text('user_agent'),
    userId: text('user_id')
      .notNull()
      .references(() => user.id, { onDelete: 'cascade' }),
    impersonatedBy: text('impersonated_by'),
  },
  (table) => [
    index('session_token_idx').on(table.token),
    index('session_user_id_idx').on(table.userId),
  ]
);

export const account = sqliteTable('account', {
  id: text('id').primaryKey(),
  accountId: text('account_id').notNull(),
  providerId: text('provider_id').notNull(),
  userId: text('user_id')
    .notNull()
    .references(() => user.id, { onDelete: 'cascade' }),
  accessToken: text('access_token'),
  refreshToken: text('refresh_token'),
  idToken: text('id_token'),
  accessTokenExpiresAt: integer('access_token_expires_at', { mode: 'timestamp' }),
  refreshTokenExpiresAt: integer('refresh_token_expires_at', { mode: 'timestamp' }),
  scope: text('scope'),
  password: text('password'),
  createdAt: integer('created_at', { mode: 'timestamp' }).notNull(),
  updatedAt: integer('updated_at', { mode: 'timestamp' }).notNull(),
});

export const verification = sqliteTable('verification', {
  id: text('id').primaryKey(),
  identifier: text('identifier').notNull(),
  value: text('value').notNull(),
  expiresAt: integer('expires_at', { mode: 'timestamp' }).notNull(),
  createdAt: integer('created_at', { mode: 'timestamp' }),
  updatedAt: integer('updated_at', { mode: 'timestamp' }),
});

// ---------------------------------------------------------------------------
// School Operations, Attendance & Notices Tables
// ---------------------------------------------------------------------------
export const schoolSettings = sqliteTable('school_settings', {
  id: text('id').primaryKey(),
  schoolName: text('school_name').notNull(),
  schoolSlug: text('school_slug').notNull().unique(),
  primaryColor: text('primary_color').notNull().default('#E22D35'),
  slateColor: text('slate_color').notNull().default('#1E293B'),
  timezone: text('timezone').notNull().default('Africa/Gaborone'),
  curriculumFramework: text('curriculum_framework').notNull().default('cambridge_igcse'),
  absenceAlertsEnabled: integer('absence_alerts_enabled', { mode: 'boolean' })
    .notNull()
    .default(true),
  lateAlertThresholdMinutes: integer('late_alert_threshold_minutes').notNull().default(15),
  sesReplyTo: text('ses_reply_to'),
  updatedAt: integer('updated_at', { mode: 'timestamp' }).notNull(),
});

export const guardianStudents = sqliteTable(
  'guardian_students',
  {
    id: text('id').primaryKey(),
    parentId: text('parent_id')
      .notNull()
      .references(() => user.id, { onDelete: 'cascade' }),
    studentId: text('student_id')
      .notNull()
      .references(() => user.id, { onDelete: 'cascade' }),
    relationship: text('relationship').notNull().default('guardian'),
    isPrimary: integer('is_primary', { mode: 'boolean' }).notNull().default(false),
    createdAt: integer('created_at', { mode: 'timestamp' }).notNull(),
  },
  (table) => [
    index('guardian_students_parent_idx').on(table.parentId),
    index('guardian_students_student_idx').on(table.studentId),
  ]
);

export const classes = sqliteTable(
  'classes',
  {
    id: text('id').primaryKey(),
    name: text('name').notNull(),
    subjectCode: text('subject_code').notNull(),
    formLevel: text('form_level').notNull(), // Form 1 .. Form 4
    room: text('room'),
    framework: text('framework').notNull().default('IGCSE'),
    teacherId: text('teacher_id').references(() => user.id, { onDelete: 'set null' }),
    createdAt: integer('created_at', { mode: 'timestamp' }).notNull(),
  },
  (table) => [index('classes_form_idx').on(table.formLevel)]
);

export const classEnrollments = sqliteTable(
  'class_enrollments',
  {
    id: text('id').primaryKey(),
    classId: text('class_id')
      .notNull()
      .references(() => classes.id, { onDelete: 'cascade' }),
    studentId: text('student_id')
      .notNull()
      .references(() => user.id, { onDelete: 'cascade' }),
  },
  (table) => [
    index('enrollment_class_idx').on(table.classId),
    index('enrollment_student_idx').on(table.studentId),
  ]
);

export const timetableSlots = sqliteTable('timetable_slots', {
  id: text('id').primaryKey(),
  classId: text('class_id')
    .notNull()
    .references(() => classes.id, { onDelete: 'cascade' }),
  dayOfWeek: integer('day_of_week').notNull(), // 1=Mon..5=Fri
  periodNumber: integer('period_number').notNull(),
  startTime: text('start_time').notNull(), // HH:mm (Africa/Gaborone)
  endTime: text('end_time').notNull(),
});

export const attendanceSessions = sqliteTable(
  'attendance_sessions',
  {
    id: text('id').primaryKey(),
    classId: text('class_id')
      .notNull()
      .references(() => classes.id, { onDelete: 'cascade' }),
    timetableSlotId: text('timetable_slot_id').references(() => timetableSlots.id, {
      onDelete: 'set null',
    }),
    sessionType: text('session_type', { enum: ['scheduled', 'adhoc'] })
      .notNull()
      .default('scheduled'),
    adhocReason: text('adhoc_reason'),
    sixDigitCode: text('six_digit_code').notNull(),
    expiresAt: integer('expires_at', { mode: 'timestamp' }).notNull(),
    status: text('status', { enum: ['open', 'closed'] })
      .notNull()
      .default('open'),
    createdBy: text('created_by').references(() => user.id, { onDelete: 'set null' }),
    createdAt: integer('created_at', { mode: 'timestamp' }).notNull(),
  },
  (table) => [
    index('sessions_code_status_idx').on(table.sixDigitCode, table.status),
    index('sessions_class_idx').on(table.classId),
  ]
);

export const attendanceRecords = sqliteTable(
  'attendance_records',
  {
    id: text('id').primaryKey(),
    sessionId: text('session_id')
      .notNull()
      .references(() => attendanceSessions.id, { onDelete: 'cascade' }),
    studentId: text('student_id')
      .notNull()
      .references(() => user.id, { onDelete: 'cascade' }),
    status: text('status', { enum: ['present', 'absent', 'late', 'excused'] })
      .notNull()
      .default('absent'),
    checkInMethod: text('check_in_method', { enum: ['code', 'manual'] }),
    excuseNote: text('excuse_note'),
    recordedAt: integer('recorded_at', { mode: 'timestamp' }).notNull(),
  },
  (table) => [
    index('records_session_idx').on(table.sessionId),
    index('records_student_idx').on(table.studentId),
  ]
);

export const notices = sqliteTable(
  'notices',
  {
    id: text('id').primaryKey(),
    authorId: text('author_id').references(() => user.id, { onDelete: 'set null' }),
    title: text('title').notNull(),
    body: text('body').notNull(),
    audienceTag: text('audience_tag').notNull().default('all'),
    isPinned: integer('is_pinned', { mode: 'boolean' }).notNull().default(false),
    createdAt: integer('created_at', { mode: 'timestamp' }).notNull(),
  },
  (table) => [index('notices_audience_idx').on(table.audienceTag, table.isPinned)]
);

export const auditLogs = sqliteTable('audit_logs', {
  id: text('id').primaryKey(),
  actorId: text('actor_id')
    .notNull()
    .references(() => user.id, { onDelete: 'cascade' }),
  action: text('action').notNull(),
  targetType: text('target_type').notNull(),
  targetId: text('target_id').notNull(),
  metadata: text('metadata'),
  ipAddress: text('ip_address'),
  createdAt: integer('created_at', { mode: 'timestamp' }).notNull(),
});
