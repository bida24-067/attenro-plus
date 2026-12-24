import { NextResponse } from 'next/server';
import { getSession } from '@/lib/auth-guard';
import { getD1Database, getMemoryStore, type ResourceItemRow } from '@/lib/store';

export const runtime = 'edge';

export async function GET(request: Request) {
  try {
    const auth = await getSession();
    if (!auth) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const classId = searchParams.get('classId');

    const db = await getD1Database();
    if (db) {
      try {
        let availableClasses: Array<{ id: string; name: string; form_level: string }> = [];
        if (auth.role === 'teacher') {
          const res = await db
            .prepare('SELECT id, name, form_level FROM classes WHERE teacher_id = ? ORDER BY form_level, name')
            .bind(auth.userId)
            .all();
          availableClasses = (res.results || []) as Array<{ id: string; name: string; form_level: string }>;
        } else if (auth.role === 'student') {
          const res = await db
            .prepare(
              `SELECT c.id, c.name, c.form_level FROM class_enrollments ce
               JOIN classes c ON c.id = ce.class_id WHERE ce.student_id = ?`
            )
            .bind(auth.userId)
            .all();
          availableClasses = (res.results || []) as Array<{ id: string; name: string; form_level: string }>;
        } else {
          const res = await db.prepare('SELECT id, name, form_level FROM classes ORDER BY form_level, name').all();
          availableClasses = (res.results || []) as Array<{ id: string; name: string; form_level: string }>;
        }

        let query = `
          SELECT r.*, c.name AS class_name, c.subject_code, u.name AS teacher_name
          FROM resources r
          JOIN classes c ON c.id = r.class_id
          LEFT JOIN user u ON u.id = r.teacher_id
        `;
        const binds: unknown[] = [];
        const where: string[] = [];

        if (auth.role === 'teacher') {
          where.push('c.teacher_id = ?');
          binds.push(auth.userId);
        } else if (auth.role === 'student') {
          where.push('r.class_id IN (SELECT class_id FROM class_enrollments WHERE student_id = ?)');
          binds.push(auth.userId);
        } else if (auth.role === 'parent') {
          where.push(
            'r.class_id IN (SELECT ce.class_id FROM class_enrollments ce JOIN guardian_students gs ON gs.student_id = ce.student_id WHERE gs.parent_id = ?)'
          );
          binds.push(auth.userId);
        }

        if (classId) {
          where.push('r.class_id = ?');
          binds.push(classId);
        }

        if (where.length > 0) query += ` WHERE ${where.join(' AND ')}`;
        query += ' ORDER BY r.created_at DESC';

        const stmt = binds.length > 0 ? db.prepare(query).bind(...binds) : db.prepare(query);
        const res = await stmt.all();

        return NextResponse.json({
          resources: res.results || [],
          classes: availableClasses,
        });
      } catch {
        // Fallback below
      }
    }

    const store = getMemoryStore();
    const classMap = new Map(store.classes.map((c) => [c.id, c]));
    const profileMap = new Map(store.profiles.map((p) => [p.id, p]));

    let items = store.resources;
    let availableClasses = store.classes;

    if (auth.role === 'teacher') {
      availableClasses = store.classes.filter((c) => c.teacher_id === auth.userId);
      const myClassIds = new Set(availableClasses.map((c) => c.id));
      items = items.filter((r) => myClassIds.has(r.class_id));
    } else if (auth.role === 'student') {
      const enrolledIds = new Set(
        store.class_enrollments
          .filter((e) => e.student_id === auth.userId)
          .map((e) => e.class_id)
      );
      availableClasses = store.classes.filter((c) => enrolledIds.has(c.id));
      items = items.filter((r) => enrolledIds.has(r.class_id));
    }

    if (classId) {
      items = items.filter((r) => r.class_id === classId);
    }

    const enriched = items
      .map((r) => {
        const cls = classMap.get(r.class_id);
        const teacher = profileMap.get(r.teacher_id);
        return {
          ...r,
          class_name: cls?.name || 'Class',
          subject_code: cls?.subject_code || '',
          teacher_name: teacher?.full_name || 'Teacher',
        };
      })
      .sort((a, b) => (a.created_at < b.created_at ? 1 : -1));

    return NextResponse.json({
      resources: enriched,
      classes: availableClasses,
    });
  } catch (error) {
    console.error('GET /api/resources error:', error);
    return NextResponse.json({ error: 'Failed to load resources' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const auth = await getSession();
    if (!auth || (auth.role !== 'teacher' && auth.role !== 'admin')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = (await request.json()) as {
      classId?: string;
      title?: string;
      topic?: string;
      description?: string;
      fileName?: string;
      fileType?: string;
      fileUrl?: string;
    };

    if (!body.classId || !body.title?.trim() || !body.fileUrl?.trim()) {
      return NextResponse.json(
        { error: 'Class, title, and file or link are required.' },
        { status: 400 }
      );
    }

    const item: ResourceItemRow = {
      id: `res_${crypto.randomUUID().slice(0, 8)}`,
      class_id: body.classId,
      teacher_id: auth.userId,
      title: body.title.trim(),
      description: body.description?.trim() || null,
      topic: body.topic?.trim() || 'General',
      file_name: body.fileName?.trim() || body.title.trim(),
      file_type: body.fileType || 'link',
      file_url: body.fileUrl.trim(),
      created_at: new Date().toISOString(),
    };

    const db = await getD1Database();
    if (db) {
      await db
        .prepare(
          `INSERT INTO resources (id, class_id, teacher_id, title, description, topic, file_name, file_type, file_url, created_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
        )
        .bind(
          item.id,
          item.class_id,
          item.teacher_id,
          item.title,
          item.description,
          item.topic,
          item.file_name,
          item.file_type,
          item.file_url,
          item.created_at
        )
        .run();
      return NextResponse.json({ success: true, resource: item });
    }

    const store = getMemoryStore();
    store.resources.push(item);
    return NextResponse.json({ success: true, resource: item });
  } catch (error) {
    console.error('POST /api/resources error:', error);
    return NextResponse.json({ error: 'Failed to save resource' }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  try {
    const auth = await getSession();
    if (!auth || (auth.role !== 'teacher' && auth.role !== 'admin')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    if (!id) {
      return NextResponse.json({ error: 'Resource ID is required.' }, { status: 400 });
    }

    const db = await getD1Database();
    if (db) {
      await db.prepare('DELETE FROM resources WHERE id = ?').bind(id).run();
      return NextResponse.json({ success: true });
    }

    const store = getMemoryStore();
    const idx = store.resources.findIndex((r) => r.id === id);
    if (idx === -1) {
      return NextResponse.json({ error: 'Resource not found.' }, { status: 404 });
    }
    store.resources.splice(idx, 1);
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('DELETE /api/resources error:', error);
    return NextResponse.json({ error: 'Failed to delete resource' }, { status: 500 });
  }
}
