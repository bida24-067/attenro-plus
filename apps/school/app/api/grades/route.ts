import { NextResponse } from 'next/server';
import { getSession } from '@/lib/auth-guard';
import { getD1Database, getMemoryStore, type GradeEntryRow } from '@/lib/store';

export const runtime = 'edge';

function computeLetterGrade(score: number, maxScore: number): string {
  if (maxScore <= 0) return 'N/A';
  const pct = (score / maxScore) * 100;
  if (pct >= 90) return 'A*';
  if (pct >= 80) return 'A';
  if (pct >= 70) return 'B';
  if (pct >= 60) return 'C';
  if (pct >= 50) return 'D';
  return 'F';
}

export async function GET(request: Request) {
  try {
    const auth = await getSession();
    if (!auth) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const classId = searchParams.get('classId');
    const studentId = searchParams.get('studentId');

    const db = await getD1Database();
    if (db) {
      try {
        let gradesQuery = `
          SELECT g.*, c.name AS class_name, c.subject_code, c.form_level,
                 u.name AS student_name, COALESCE(u.username, u.email) AS student_code
          FROM grade_entries g
          JOIN classes c ON c.id = g.class_id
          JOIN user u ON u.id = g.student_id
        `;
        const binds: unknown[] = [];
        const where: string[] = [];

        if (auth.role === 'teacher') {
          where.push('c.teacher_id = ?');
          binds.push(auth.userId);
        } else if (auth.role === 'student') {
          where.push('g.student_id = ? AND g.published = 1');
          binds.push(auth.userId);
        } else if (auth.role === 'parent') {
          where.push('g.published = 1 AND g.student_id IN (SELECT student_id FROM guardian_students WHERE parent_id = ?)');
          binds.push(auth.userId);
        }

        if (classId) {
          where.push('g.class_id = ?');
          binds.push(classId);
        }
        if (studentId) {
          where.push('g.student_id = ?');
          binds.push(studentId);
        }

        if (where.length > 0) {
          gradesQuery += ` WHERE ${where.join(' AND ')}`;
        }
        gradesQuery += ' ORDER BY g.recorded_at DESC';

        const isStaff =
          auth.role === 'teacher' || auth.role === 'admin' || auth.role === 'head_teacher';
        const gradesStmt = binds.length > 0 ? db.prepare(gradesQuery).bind(...binds) : db.prepare(gradesQuery);

        const [gradesRes, clsRes, allEnrRes, allStuRes] = await Promise.all([
          gradesStmt.all(),
          isStaff
            ? auth.role === 'teacher'
              ? db.prepare('SELECT * FROM classes WHERE teacher_id = ? ORDER BY form_level, name').bind(auth.userId).all()
              : db.prepare('SELECT * FROM classes ORDER BY form_level, name').all()
            : Promise.resolve({ results: [] }),
          isStaff
            ? db
                .prepare(
                  `SELECT ce.class_id, u.id, u.name AS full_name, COALESCE(u.username, u.email) AS student_code
                   FROM class_enrollments ce
                   JOIN user u ON u.id = ce.student_id
                   ORDER BY u.name`
                )
                .all()
            : Promise.resolve({ results: [] }),
          isStaff
            ? db
                .prepare("SELECT id, name AS full_name, COALESCE(username, email) AS student_code FROM user WHERE role = 'student' ORDER BY name")
                .all()
            : Promise.resolve({ results: [] }),
        ]);

        const myClasses = (clsRes.results || []) as Array<{
          id: string;
          name: string;
          subject_code: string;
          form_level: string;
        }>;
        const enrolledRows = (allEnrRes.results || []) as Array<{
          class_id: string;
          id: string;
          full_name: string;
          student_code: string | null;
        }>;
        const fallbackStudents = (allStuRes.results || []) as Array<{
          id: string;
          full_name: string;
          student_code: string | null;
        }>;

        const enrolledByClass = new Map<string, Array<{ id: string; full_name: string; student_code: string | null }>>();
        for (const r of enrolledRows) {
          const list = enrolledByClass.get(r.class_id) || [];
          list.push({ id: r.id, full_name: r.full_name, student_code: r.student_code });
          enrolledByClass.set(r.class_id, list);
        }

        const enrollments = myClasses.map((cls) => {
          const enrolled = enrolledByClass.get(cls.id) || [];
          return {
            classId: cls.id,
            students: enrolled.length > 0 ? enrolled : fallbackStudents,
          };
        });

        const grades = ((gradesRes.results || []) as Array<Record<string, unknown>>).map((g) => ({
          ...g,
          published: Boolean(g.published),
        }));

        return NextResponse.json({
          grades,
          classes: isStaff ? myClasses : [],
          enrollments: isStaff ? enrollments : [],
        });
      } catch {
        // Fallback below
      }
    }

    const store = getMemoryStore();
    const classMap = new Map(store.classes.map((c) => [c.id, c]));
    const profileMap = new Map(store.profiles.map((p) => [p.id, p]));
    let entries = store.grade_entries;

    if (auth.role === 'teacher') {
      const myClassIds = new Set(
        store.classes.filter((c) => c.teacher_id === auth.userId).map((c) => c.id)
      );
      entries = entries.filter((g) => myClassIds.has(g.class_id));
      if (classId) entries = entries.filter((g) => g.class_id === classId);
    } else if (auth.role === 'student') {
      entries = entries.filter((g) => g.student_id === auth.userId && g.published);
    } else if (auth.role === 'parent') {
      const linkedIds = new Set(
        store.parent_student_links
          .filter((l) => l.parent_id === auth.userId)
          .map((l) => l.student_id)
      );
      entries = entries.filter((g) => linkedIds.has(g.student_id) && g.published);
      if (studentId) entries = entries.filter((g) => g.student_id === studentId);
    }

    const enriched = entries
      .map((g) => {
        const cls = classMap.get(g.class_id);
        const student = profileMap.get(g.student_id);
        return {
          ...g,
          class_name: cls?.name || 'Class',
          subject_code: cls?.subject_code || '',
          form_level: cls?.form_level || '',
          student_name: student?.full_name || 'Student',
          student_code: student?.student_code || '',
        };
      })
      .sort((a, b) => (a.recorded_at < b.recorded_at ? 1 : -1));

    const myClasses =
      auth.role === 'teacher'
        ? store.classes.filter((c) => c.teacher_id === auth.userId)
        : auth.role === 'admin'
          ? store.classes
          : [];

    const enrollments = myClasses.map((cls) => {
      const studentIds = store.class_enrollments
        .filter((e) => e.class_id === cls.id)
        .map((e) => e.student_id);
      const students = store.profiles
        .filter((p) => studentIds.includes(p.id))
        .map((p) => ({
          id: p.id,
          full_name: p.full_name,
          student_code: p.student_code,
          form_level: p.form_level,
        }));
      return { classId: cls.id, students };
    });

    return NextResponse.json({
      grades: enriched,
      classes: myClasses,
      enrollments,
    });
  } catch (error) {
    console.error('GET /api/grades error:', error);
    return NextResponse.json({ error: 'Failed to load grades' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const auth = await getSession();
    if (!auth || auth.role !== 'teacher') {
      return NextResponse.json({ error: 'Forbidden: only teachers may enter marks.' }, { status: 403 });
    }

    const body = (await request.json()) as {
      classId?: string;
      studentId?: string;
      title?: string;
      category?: string;
      score?: number;
      maxScore?: number;
      comment?: string;
      published?: boolean;
    };

    if (
      !body.classId ||
      !body.studentId ||
      !body.title?.trim() ||
      typeof body.score !== 'number' ||
      typeof body.maxScore !== 'number' ||
      body.maxScore <= 0
    ) {
      return NextResponse.json(
        { error: 'Class, student, title, score, and positive maxScore are required.' },
        { status: 400 }
      );
    }

    const entry: GradeEntryRow = {
      id: `grd_${crypto.randomUUID().slice(0, 8)}`,
      class_id: body.classId,
      student_id: body.studentId,
      teacher_id: auth.userId,
      title: body.title.trim(),
      category: body.category || 'assignment',
      score: body.score,
      max_score: body.maxScore,
      letter_grade: computeLetterGrade(body.score, body.maxScore),
      comment: body.comment?.trim() || null,
      published: Boolean(body.published),
      recorded_at: new Date().toISOString(),
    };

    const db = await getD1Database();
    if (db) {
      const cls = (await db
        .prepare('SELECT id, teacher_id FROM classes WHERE id = ?')
        .bind(entry.class_id)
        .first()) as { id: string; teacher_id: string | null } | null;

      if (!cls || cls.teacher_id !== auth.userId) {
        return NextResponse.json(
          { error: 'Forbidden: you can only enter marks for your own classes.' },
          { status: 403 }
        );
      }

      await db
        .prepare(
          `INSERT INTO grade_entries (id, class_id, student_id, teacher_id, title, category, score, max_score, letter_grade, comment, published, recorded_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
        )
        .bind(
          entry.id,
          entry.class_id,
          entry.student_id,
          entry.teacher_id,
          entry.title,
          entry.category,
          entry.score,
          entry.max_score,
          entry.letter_grade,
          entry.comment,
          entry.published ? 1 : 0,
          entry.recorded_at
        )
        .run();

      // Audit if teacher is entering/editing marks for their own linked child
      const ownChild = await db
        .prepare('SELECT id FROM guardian_students WHERE parent_id = ? AND student_id = ?')
        .bind(auth.userId, entry.student_id)
        .first();

      if (ownChild) {
        await db
          .prepare(
            `INSERT INTO audit_logs (id, actor_id, action, target_type, target_id, metadata, created_at)
             VALUES (?, ?, 'teacher_own_child_grade_edit', 'grade_entry', ?, ?, unixepoch())`
          )
          .bind(
            `aud_${crypto.randomUUID().slice(0, 12)}`,
            auth.userId,
            entry.id,
            JSON.stringify({
              classId: entry.class_id,
              studentId: entry.student_id,
              title: entry.title,
            })
          )
          .run();
      }

      return NextResponse.json({ success: true, grade: entry });
    }

    const store = getMemoryStore();
    store.grade_entries.push(entry);
    return NextResponse.json({ success: true, grade: entry });
  } catch (error) {
    console.error('POST /api/grades error:', error);
    return NextResponse.json({ error: 'Failed to save grade' }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  try {
    const auth = await getSession();
    if (!auth || auth.role !== 'teacher') {
      return NextResponse.json({ error: 'Forbidden: only teachers may publish marks.' }, { status: 403 });
    }

    const body = (await request.json()) as {
      gradeId?: string;
      classId?: string;
      published?: boolean;
    };

    if (typeof body.published !== 'boolean' || (!body.gradeId && !body.classId)) {
      return NextResponse.json(
        { error: 'published boolean and either gradeId or classId are required.' },
        { status: 400 }
      );
    }

    const pubVal = body.published ? 1 : 0;
    const db = await getD1Database();
    if (db) {
      if (body.classId) {
        const res = (await db
          .prepare('UPDATE grade_entries SET published = ? WHERE class_id = ? AND published != ?')
          .bind(pubVal, body.classId, pubVal)
          .run()) as { meta?: { changes?: number } } | undefined;
        const changes = res?.meta?.changes || 0;
        return NextResponse.json({ success: true, updatedCount: changes });
      }
      await db
        .prepare('UPDATE grade_entries SET published = ? WHERE id = ?')
        .bind(pubVal, body.gradeId)
        .run();
      return NextResponse.json({ success: true });
    }

    const store = getMemoryStore();
    if (body.classId) {
      let updatedCount = 0;
      for (const g of store.grade_entries) {
        if (g.class_id === body.classId && g.published !== body.published) {
          g.published = body.published;
          updatedCount += 1;
        }
      }
      return NextResponse.json({ success: true, updatedCount });
    }

    const entry = store.grade_entries.find((g) => g.id === body.gradeId);
    if (!entry) {
      return NextResponse.json({ error: 'Grade entry not found.' }, { status: 404 });
    }

    entry.published = body.published;
    return NextResponse.json({ success: true, grade: entry });
  } catch (error) {
    console.error('PATCH /api/grades error:', error);
    return NextResponse.json({ error: 'Failed to update grade' }, { status: 500 });
  }
}
