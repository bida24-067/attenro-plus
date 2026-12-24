import { NextResponse } from 'next/server';
import { getCloudflareContext } from '@opennextjs/cloudflare';
import { eq } from 'drizzle-orm';
import { drizzle } from 'drizzle-orm/d1';
import * as schema from '@/db/schema';
import { getSession } from '@/lib/auth-guard';
import { getMemoryStore, type ClassRow } from '@/lib/store';
import { resolveSchoolTenant } from '@/lib/tenant';

export const runtime = 'edge';

export async function GET(request: Request) {
  try {
    const auth = await getSession();
    if (!auth || auth.role !== 'admin') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { env } = await getCloudflareContext({ async: true });
    const host = request.headers.get('host') || 'localhost:3000';
    const tenant = await resolveSchoolTenant(env, host);
    const db = drizzle(tenant.d1, { schema });

    const store = getMemoryStore();
    try {
      const [teachers, students, clsRes, enrRes, slotRes] = await Promise.all([
        db
          .select({ id: schema.user.id, name: schema.user.name, email: schema.user.email })
          .from(schema.user)
          .where(eq(schema.user.role, 'teacher')),
        db
          .select({
            id: schema.user.id,
            name: schema.user.name,
            email: schema.user.email,
            username: schema.user.username,
          })
          .from(schema.user)
          .where(eq(schema.user.role, 'student')),
        (tenant.d1.prepare('SELECT * FROM classes ORDER BY form_level, name') as { all: () => Promise<unknown> }).all(),
        (tenant.d1.prepare('SELECT class_id, student_id FROM class_enrollments') as { all: () => Promise<unknown> }).all(),
        (tenant.d1.prepare('SELECT * FROM timetable_slots ORDER BY day_of_week, start_time') as { all: () => Promise<unknown> }).all(),
      ]);
      const d1Classes = (clsRes as { results?: ClassRow[] }).results || [];
      const d1Enrollments = (enrRes as { results?: Array<{ class_id: string; student_id: string }> }).results || [];
      const d1Slots = (slotRes as { results?: Array<{ id: string; class_id: string; day_of_week: number; start_time: string; end_time: string; room?: string }> }).results || [];
      const classes = d1Classes.map((cls) => ({
        ...cls,
        enrolledStudentIds: d1Enrollments
          .filter((e) => e.class_id === cls.id)
          .map((e) => e.student_id),
        slots: d1Slots.filter((s) => s.class_id === cls.id),
      }));
      return NextResponse.json({ classes, teachers, students });
    } catch {
      const classes = store.classes.map((cls) => ({
        ...cls,
        enrolledStudentIds: store.class_enrollments
          .filter((e) => e.class_id === cls.id)
          .map((e) => e.student_id),
        slots: store.timetable_slots.filter((s) => s.class_id === cls.id),
      }));
      return NextResponse.json({ classes, teachers: [], students: [] });
    }
  } catch (error) {
    console.error('GET /api/admin/classes error:', error);
    return NextResponse.json({ error: 'Failed to load classes' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const auth = await getSession();
    if (!auth || auth.role !== 'admin') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = (await request.json()) as {
      action?: 'add_slot';
      classId?: string;
      dayOfWeek?: number;
      startTime?: string;
      endTime?: string;
      room?: string;
      name?: string;
      subjectCode?: string;
      formLevel?: string;
      teacherId?: string | null;
    };

    const store = getMemoryStore();

    if (body.action === 'add_slot') {
      if (!body.classId || typeof body.dayOfWeek !== 'number' || !body.startTime || !body.endTime) {
        return NextResponse.json(
          { error: 'classId, dayOfWeek, startTime, and endTime are required.' },
          { status: 400 }
        );
      }
      const slot = {
        id: `tt_${crypto.randomUUID().slice(0, 8)}`,
        class_id: body.classId,
        day_of_week: body.dayOfWeek,
        period_number: 1,
        start_time: body.startTime,
        end_time: body.endTime,
        room: body.room?.trim() || 'Room TBD',
      };
      try {
        const { env } = await getCloudflareContext({ async: true });
        const host = request.headers.get('host') || 'localhost:3000';
        const tenant = await resolveSchoolTenant(env, host);
        await (
          tenant.d1.prepare(
            'INSERT INTO timetable_slots (id, class_id, day_of_week, start_time, end_time, room) VALUES (?, ?, ?, ?, ?, ?)'
          ) as { bind: (...args: unknown[]) => { run: () => Promise<unknown> } }
        )
          .bind(slot.id, slot.class_id, slot.day_of_week, slot.start_time, slot.end_time, slot.room)
          .run();
      } catch (err) {
        console.error('D1 insert timetable_slot error:', err);
      }
      store.timetable_slots.push(slot);
      return NextResponse.json({ success: true, slot }, { status: 201 });
    }

    const name = body.name?.trim();
    const subjectCode = body.subjectCode?.trim().toUpperCase();
    const formLevel = body.formLevel?.trim();

    if (!name || !subjectCode || !formLevel) {
      return NextResponse.json(
        { error: 'Class name, subject code, and form level are required.' },
        { status: 400 }
      );
    }

    const cls: ClassRow = {
      id: `cls_${crypto.randomUUID().slice(0, 8)}`,
      name,
      subject_code: subjectCode,
      form_level: formLevel,
      teacher_id: body.teacherId || null,
    };

    try {
      const { env } = await getCloudflareContext({ async: true });
      const host = request.headers.get('host') || 'localhost:3000';
      const tenant = await resolveSchoolTenant(env, host);
      await (
        tenant.d1.prepare(
          'INSERT INTO classes (id, name, subject_code, form_level, teacher_id) VALUES (?, ?, ?, ?, ?)'
        ) as { bind: (...args: unknown[]) => { run: () => Promise<unknown> } }
      )
        .bind(cls.id, cls.name, cls.subject_code, cls.form_level, cls.teacher_id)
        .run();
    } catch (err) {
      console.error('D1 POST class error:', err);
      return NextResponse.json(
        { error: err instanceof Error ? err.message : 'Failed to save class to D1' },
        { status: 500 }
      );
    }

    store.classes.push(cls);
    return NextResponse.json({ success: true, class: cls }, { status: 201 });
  } catch (error) {
    console.error('POST /api/admin/classes error:', error);
    return NextResponse.json({ error: 'Failed to create class' }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  try {
    const auth = await getSession();
    if (!auth || auth.role !== 'admin') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = (await request.json()) as {
      classId?: string;
      name?: string;
      subjectCode?: string;
      formLevel?: string;
      teacherId?: string | null;
      studentIds?: string[];
    };

    if (!body.classId) {
      return NextResponse.json({ error: 'classId is required.' }, { status: 400 });
    }

    const store = getMemoryStore();
    try {
      const { env } = await getCloudflareContext({ async: true });
      const host = request.headers.get('host') || 'localhost:3000';
      const tenant = await resolveSchoolTenant(env, host);
      if (body.name?.trim() || body.subjectCode?.trim() || body.formLevel?.trim() || body.teacherId !== undefined) {
        await (
          tenant.d1.prepare(
            'UPDATE classes SET name = COALESCE(?, name), subject_code = COALESCE(?, subject_code), form_level = COALESCE(?, form_level), teacher_id = ? WHERE id = ?'
          ) as { bind: (...args: unknown[]) => { run: () => Promise<unknown> } }
        )
          .bind(
            body.name?.trim() || null,
            body.subjectCode?.trim().toUpperCase() || null,
            body.formLevel?.trim() || null,
            body.teacherId === undefined ? null : body.teacherId || null,
            body.classId
          )
          .run();
      }
      if (Array.isArray(body.studentIds)) {
        const stmts: unknown[] = [
          (
            tenant.d1.prepare('DELETE FROM class_enrollments WHERE class_id = ?') as {
              bind: (...args: unknown[]) => unknown;
            }
          ).bind(body.classId),
          ...body.studentIds.map((sid) =>
            (
              tenant.d1.prepare('INSERT INTO class_enrollments (class_id, student_id) VALUES (?, ?)') as {
                bind: (...args: unknown[]) => unknown;
              }
            ).bind(body.classId, sid)
          ),
        ];
        for (let i = 0; i < stmts.length; i += 10) {
          await tenant.d1.batch(stmts.slice(i, i + 10));
        }
      }
    } catch (err) {
      console.error('D1 PATCH class error:', err);
    }

    const cls = store.classes.find((c) => c.id === body.classId);
    if (!cls) {
      return NextResponse.json({ error: 'Class not found.' }, { status: 404 });
    }

    if (body.name?.trim()) cls.name = body.name.trim();
    if (body.subjectCode?.trim()) cls.subject_code = body.subjectCode.trim().toUpperCase();
    if (body.formLevel?.trim()) cls.form_level = body.formLevel.trim();
    if (body.teacherId !== undefined) cls.teacher_id = body.teacherId || null;

    if (Array.isArray(body.studentIds)) {
      store.class_enrollments = store.class_enrollments.filter((e) => e.class_id !== cls.id);
      for (const sid of body.studentIds) {
        store.class_enrollments.push({ class_id: cls.id, student_id: sid });
      }
    }

    return NextResponse.json({ success: true, class: cls });
  } catch (error) {
    console.error('PATCH /api/admin/classes error:', error);
    return NextResponse.json({ error: 'Failed to update class' }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  try {
    const auth = await getSession();
    if (!auth || auth.role !== 'admin') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    const slotId = searchParams.get('slotId');

    const store = getMemoryStore();

    if (slotId) {
      try {
        const { env } = await getCloudflareContext({ async: true });
        const host = request.headers.get('host') || 'localhost:3000';
        const tenant = await resolveSchoolTenant(env, host);
        await (
          tenant.d1.prepare('DELETE FROM timetable_slots WHERE id = ?') as {
            bind: (...args: unknown[]) => { run: () => Promise<unknown> };
          }
        )
          .bind(slotId)
          .run();
      } catch (err) {
        console.error('D1 DELETE slot error:', err);
      }
      store.timetable_slots = store.timetable_slots.filter((t) => t.id !== slotId);
      return NextResponse.json({ success: true });
    }

    if (!id) {
      return NextResponse.json({ error: 'Class ID is required.' }, { status: 400 });
    }
    try {
      const { env } = await getCloudflareContext({ async: true });
      const host = request.headers.get('host') || 'localhost:3000';
      const tenant = await resolveSchoolTenant(env, host);
      await (
        tenant.d1.prepare('DELETE FROM timetable_slots WHERE class_id = ?') as {
          bind: (...args: unknown[]) => { run: () => Promise<unknown> };
        }
      )
        .bind(id)
        .run();
      await (
        tenant.d1.prepare('DELETE FROM class_enrollments WHERE class_id = ?') as {
          bind: (...args: unknown[]) => { run: () => Promise<unknown> };
        }
      )
        .bind(id)
        .run();
      await (
        tenant.d1.prepare('DELETE FROM classes WHERE id = ?') as {
          bind: (...args: unknown[]) => { run: () => Promise<unknown> };
        }
      )
        .bind(id)
        .run();
    } catch (err) {
      console.error('D1 DELETE class error:', err);
    }

    const idx = store.classes.findIndex((c) => c.id === id);
    if (idx === -1) {
      return NextResponse.json({ error: 'Class not found.' }, { status: 404 });
    }

    store.classes.splice(idx, 1);
    store.class_enrollments = store.class_enrollments.filter((e) => e.class_id !== id);
    store.timetable_slots = store.timetable_slots.filter((t) => t.class_id !== id);

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('DELETE /api/admin/classes error:', error);
    return NextResponse.json({ error: 'Failed to delete class' }, { status: 500 });
  }
}
