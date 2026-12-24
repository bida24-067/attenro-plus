import { NextResponse } from 'next/server';
import { hashPassword } from 'better-auth/crypto';
import { getSession } from '@/lib/auth-guard';
import { generateFourDigitPin } from '@/lib/crypto';
import { getD1Database, getMemoryStore, hashPin, type ProfileRow } from '@/lib/store';

interface CsvImportRow {
  student_code: string;
  full_name: string;
  form_level: string;
  parent_name?: string;
  parent_email?: string;
  class_codes?: string;
}

const VALID_FORMS = ['Form 1', 'Form 2', 'Form 3', 'Form 4'];

export async function GET() {
  try {
    const auth = await getSession();
    if (!auth || (auth.role !== 'admin' && auth.role !== 'head_teacher')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }

    const store = getMemoryStore();
    const db = await getD1Database();

    if (db) {
      try {
        const [usersRes, classesRes, enrollmentsRes, recordsRes] = await Promise.all([
          db.prepare('SELECT id, role, name AS full_name, email, username AS student_code, created_at FROM user').all(),
          db.prepare('SELECT id FROM classes').all(),
          db
            .prepare(
              `SELECT ce.student_id, c.form_level
               FROM class_enrollments ce
               JOIN classes c ON c.id = ce.class_id`
            )
            .all(),
          db
            .prepare(
              `SELECT ar.id, ar.status, ar.excuse_note, ar.recorded_at, u.name AS student_name,
                      COALESCE(u.username, u.email) AS student_code, c.form_level, c.name AS class_name
               FROM attendance_records ar
               JOIN user u ON u.id = ar.student_id
               JOIN attendance_sessions s ON s.id = ar.session_id
               JOIN classes c ON c.id = s.class_id
               ORDER BY ar.recorded_at DESC`
            )
            .all(),
        ]);

        const users = (usersRes.results || []) as Array<{
          id: string;
          role: string;
          full_name: string;
          email: string;
          student_code: string | null;
          created_at: number | string;
        }>;
        const students = users.filter((u) => u.role === 'student');
        const enrollments = (enrollmentsRes.results || []) as Array<{
          student_id: string;
          form_level: string;
        }>;
        const records = (recordsRes.results || []) as Array<{
          id: string;
          status: string;
          excuse_note: string | null;
          student_name: string;
          student_code: string;
          form_level: string;
          class_name: string;
          recorded_at: string;
        }>;

        const formBreakdown = VALID_FORMS.map((form) => {
          const formStudentSet = new Set(
            enrollments.filter((e) => e.form_level === form).map((e) => e.student_id)
          );
          const formRecs = records.filter((r) => r.form_level === form);
          const attended = formRecs.filter(
            (r) => r.status === 'present' || r.status === 'late' || r.status === 'excused'
          ).length;
          return {
            formLevel: form,
            studentCount: formStudentSet.size,
            attendanceRate: formRecs.length > 0 ? Math.round((attended / formRecs.length) * 100) : 100,
          };
        });

        return NextResponse.json({
          stats: {
            totalStudents: students.length,
            totalTeachers: users.filter((u) => u.role === 'teacher').length,
            totalClasses: (classesRes.results || []).length,
            pendingExcuses: records.filter((r) => r.excuse_note && r.status !== 'excused').length,
          },
          formBreakdown,
          students,
          excuseRequests: records.filter((r) => Boolean(r.excuse_note)),
        });
      } catch (err) {
        console.error('D1 GET /api/admin/import error:', err);
      }
    }

    const students = store.profiles.filter((p) => p.role === 'student');
    const sessionMap = new Map(store.attendance_sessions.map((s) => [s.id, s]));
    const classMap = new Map(store.classes.map((c) => [c.id, c]));
    const profileMap = new Map(store.profiles.map((p) => [p.id, p]));

    const enrichedRecords = store.attendance_records.map((r) => {
      const student = profileMap.get(r.student_id);
      const sess = sessionMap.get(r.session_id);
      const cls = sess ? classMap.get(sess.class_id) : undefined;
      return {
        ...r,
        student_name: student?.full_name || 'Student',
        student_code: student?.student_code || '',
        form_level: student?.form_level || '',
        class_name: cls?.name || 'Class',
      };
    });

    const formBreakdown = VALID_FORMS.map((form) => {
      const count = students.filter((s) => s.form_level === form).length;
      const formRecs = enrichedRecords.filter((r) => r.form_level === form);
      const attended = formRecs.filter(
        (r) => r.status === 'present' || r.status === 'late' || r.status === 'excused'
      ).length;
      return {
        formLevel: form,
        studentCount: count,
        attendanceRate: formRecs.length > 0 ? Math.round((attended / formRecs.length) * 100) : 100,
      };
    });

    return NextResponse.json({
      stats: {
        totalStudents: students.length,
        totalTeachers: store.profiles.filter((p) => p.role === 'teacher').length,
        totalClasses: store.classes.length,
        pendingExcuses: enrichedRecords.filter((r) => r.excuse_note && r.status !== 'excused').length,
      },
      formBreakdown,
      students: students.map(({ pin_hash: _omit, ...rest }) => rest),
      excuseRequests: enrichedRecords.filter((r) => Boolean(r.excuse_note)),
    });
  } catch (error) {
    console.error('GET /api/admin/import error:', error);
    return NextResponse.json({ error: 'Failed to load admin overview' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const auth = await getSession();
    if (!auth || auth.role !== 'admin') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }

    const body = (await request.json()) as { rows?: CsvImportRow[] };
    const rows = body.rows || [];
    if (rows.length === 0) {
      return NextResponse.json({ error: 'No CSV rows provided.' }, { status: 400 });
    }

    const invalidRow = rows.find(
      (r) => !r.student_code?.trim() || !r.full_name?.trim() || !VALID_FORMS.includes(r.form_level?.trim())
    );
    if (invalidRow) {
      return NextResponse.json(
        {
          error: `Invalid row for "${invalidRow.student_code || 'unknown'}". Form level must be Form 1, Form 2, Form 3, or Form 4.`,
        },
        { status: 400 }
      );
    }

    const generatedPins: Array<{
      student_code: string;
      full_name: string;
      form_level: string;
      pin: string;
      parent_email?: string;
    }> = [];

    const store = getMemoryStore();
    const db = await getD1Database();
    const nowMs = Date.now();
    const nowIso = new Date(nowMs).toISOString();

    // Chunk into batches of 10 rows (strictly below D1's 100 bound-parameter limit per batch)
    for (let i = 0; i < rows.length; i += 10) {
      const chunk = rows.slice(i, i + 10);
      const batchStatements = [];

      for (const row of chunk) {
        const pin = generateFourDigitPin();
        const studentCode = row.student_code.trim().toUpperCase();
        const fullName = row.full_name.trim();
        const formLevel = row.form_level.trim();
        const studentId = `stu-${studentCode.toLowerCase().replace(/[^a-z0-9]/g, '-')}`;
        const studentEmail = `${studentCode.toLowerCase()}@gaboroneintl.bw`;

        generatedPins.push({
          student_code: studentCode,
          full_name: fullName,
          form_level: formLevel,
          pin,
          parent_email: row.parent_email?.trim(),
        });

        if (db) {
          const betterAuthHash = await hashPassword(pin);
          const accountId = `acc-${studentId}`;

          batchStatements.push(
            db
              .prepare(
                `INSERT INTO user (id, name, email, email_verified, role, username, display_username, email_status, must_change_password, banned, created_at, updated_at)
                 VALUES (?, ?, ?, 1, 'student', ?, ?, 'valid', 1, 0, ?, ?)
                 ON CONFLICT(id) DO UPDATE SET name = excluded.name, username = excluded.username, display_username = excluded.display_username, updated_at = excluded.updated_at`
              )
              .bind(studentId, fullName, studentEmail, studentCode, studentCode, nowMs, nowMs)
          );

          batchStatements.push(
            db
              .prepare(
                `INSERT INTO account (id, account_id, provider_id, user_id, password, created_at, updated_at)
                 VALUES (?, ?, 'credential', ?, ?, ?, ?)
                 ON CONFLICT(id) DO UPDATE SET password = excluded.password, updated_at = excluded.updated_at`
              )
              .bind(accountId, studentId, studentId, betterAuthHash, nowMs, nowMs)
          );

          if (row.parent_email?.trim() && row.parent_name?.trim()) {
            const parentEmail = row.parent_email.trim().toLowerCase();
            const parentId = `parent-${parentEmail.replace(/[^a-z0-9]/g, '-')}`;
            const linkId = `gs-${parentId}-${studentId}`;
            batchStatements.push(
              db
                .prepare(
                  `INSERT OR IGNORE INTO user (id, name, email, email_verified, role, email_status, must_change_password, banned, created_at, updated_at)
                   VALUES (?, ?, ?, 1, 'parent', 'valid', 0, 0, ?, ?)`
                )
                .bind(parentId, row.parent_name.trim(), parentEmail, nowMs, nowMs)
            );
            batchStatements.push(
              db
                .prepare(
                  `INSERT OR IGNORE INTO guardian_students (id, parent_id, student_id, relationship, is_primary, created_at)
                   SELECT ?, p.id, ?, 'guardian', 1, ? FROM user p WHERE LOWER(p.email) = ?`
                )
                .bind(linkId, studentId, nowMs, parentEmail)
            );
          }

          if (row.class_codes?.trim()) {
            const codes = row.class_codes.split(/[;|]/).map((c) => c.trim().toUpperCase()).filter(Boolean);
            for (const cCode of codes) {
              batchStatements.push(
                db
                  .prepare(
                    `INSERT OR IGNORE INTO class_enrollments (class_id, student_id)
                     SELECT c.id, ? FROM classes c WHERE UPPER(c.subject_code) = ?`
                  )
                  .bind(studentId, cCode)
              );
            }
          }
        } else {
          const pinHash = await hashPin(pin);
          const existing = store.profiles.find((p) => p.student_code === studentCode);
          if (existing) {
            existing.full_name = fullName;
            existing.form_level = formLevel;
            existing.pin_hash = pinHash;
          } else {
            store.profiles.push({
              id: studentId,
              role: 'student',
              full_name: fullName,
              email: studentEmail,
              student_code: studentCode,
              form_level: formLevel,
              pin_hash: pinHash,
              password_hash: null,
              must_change_password: true,
              created_at: nowIso,
            });
          }

          if (row.parent_email?.trim() && row.parent_name?.trim()) {
            const parentEmail = row.parent_email.trim().toLowerCase();
            let parent = store.profiles.find((p) => p.email?.toLowerCase() === parentEmail);
            if (!parent) {
              parent = {
                id: `parent-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
                role: 'parent',
                full_name: row.parent_name.trim(),
                email: parentEmail,
                student_code: null,
                form_level: null,
                pin_hash: null,
                password_hash: null,
                must_change_password: false,
                created_at: nowIso,
              };
              store.profiles.push(parent!);
            }
            if (
              !store.parent_student_links.some(
                (l) => l.parent_id === parent!.id && l.student_id === studentId
              )
            ) {
              store.parent_student_links.push({ parent_id: parent.id, student_id: studentId });
            }
          }

          if (row.class_codes?.trim()) {
            const codes = row.class_codes.split(/[;|]/).map((c) => c.trim().toUpperCase()).filter(Boolean);
            for (const cCode of codes) {
              const cls = store.classes.find((c) => c.subject_code.toUpperCase() === cCode);
              if (
                cls &&
                !store.class_enrollments.some(
                  (e) => e.class_id === cls.id && e.student_id === studentId
                )
              ) {
                store.class_enrollments.push({ class_id: cls.id, student_id: studentId });
              }
            }
          }
        }
      }

      if (db && batchStatements.length > 0) {
        try {
          for (let b = 0; b < batchStatements.length; b += 10) {
            await db.batch(batchStatements.slice(b, b + 10));
          }
        } catch (err) {
          console.error('D1 batch import error:', err);
        }
      }
    }

    return NextResponse.json({
      success: true,
      importedCount: generatedPins.length,
      pinSheet: generatedPins,
    });
  } catch (error) {
    console.error('POST /api/admin/import error:', error);
    return NextResponse.json({ error: 'CSV import failed' }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  try {
    const auth = await getSession();
    if (!auth || auth.role !== 'admin') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }

    const body = (await request.json()) as {
      recordId?: string;
      status?: 'excused' | 'absent';
    };

    if (!body.recordId || (body.status !== 'excused' && body.status !== 'absent')) {
      return NextResponse.json({ error: 'Invalid record update' }, { status: 400 });
    }

    const db = await getD1Database();
    if (db) {
      try {
        await db
          .prepare('UPDATE attendance_records SET status = ? WHERE id = ?')
          .bind(body.status, body.recordId)
          .run();
        return NextResponse.json({ success: true });
      } catch (err) {
        console.error('D1 PATCH excuse error:', err);
      }
    }

    const store = getMemoryStore();
    const record = store.attendance_records.find((r) => r.id === body.recordId);
    if (!record) {
      return NextResponse.json({ error: 'Record not found' }, { status: 404 });
    }
    record.status = body.status;

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('PATCH /api/admin/import error:', error);
    return NextResponse.json({ error: 'Failed to update excuse status' }, { status: 500 });
  }
}
