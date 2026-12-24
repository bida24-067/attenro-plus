import { NextResponse } from 'next/server';
import { getSession } from '@/lib/auth-guard';
import { getD1Database, getMemoryStore, type TimetableSlotRow } from '@/lib/store';

export const runtime = 'edge';

export async function POST(request: Request) {
  try {
    const auth = await getSession();
    if (!auth || (auth.role !== 'teacher' && auth.role !== 'admin')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = (await request.json()) as {
      classId?: string;
      dayOfWeek?: number;
      date?: string;
      startTime?: string;
      endTime?: string;
      room?: string;
    };

    if (!body.classId || !body.startTime || !body.endTime) {
      return NextResponse.json(
        { error: 'Class, start time, and end time are required.' },
        { status: 400 }
      );
    }

    let dayOfWeek = typeof body.dayOfWeek === 'number' ? body.dayOfWeek : 1;
    if (body.date) {
      const parsed = new Date(body.date);
      if (!Number.isNaN(parsed.getTime())) {
        dayOfWeek = parsed.getDay();
      }
    }

    const slot = {
      id: `tt_${crypto.randomUUID().slice(0, 8)}`,
      class_id: body.classId,
      day_of_week: dayOfWeek,
      start_time: body.startTime,
      end_time: body.endTime,
      room: body.room?.trim() || 'Room TBD',
    };

    const db = await getD1Database();
    if (db) {
      const cls = (await db
        .prepare('SELECT id, teacher_id FROM classes WHERE id = ?')
        .bind(body.classId)
        .first()) as { id: string; teacher_id: string | null } | null;
      if (!cls) {
        return NextResponse.json({ error: 'Class not found.' }, { status: 404 });
      }
      if (auth.role === 'teacher' && cls.teacher_id !== auth.userId) {
        return NextResponse.json(
          { error: 'You can only schedule lessons for your assigned classes.' },
          { status: 403 }
        );
      }

      await db
        .prepare(
          'INSERT INTO timetable_slots (id, class_id, day_of_week, start_time, end_time, room) VALUES (?, ?, ?, ?, ?, ?)'
        )
        .bind(slot.id, slot.class_id, slot.day_of_week, slot.start_time, slot.end_time, slot.room)
        .run();

      return NextResponse.json({ success: true, slot }, { status: 201 });
    }

    const store = getMemoryStore();
    const cls = store.classes.find((c) => c.id === body.classId);
    if (!cls) {
      return NextResponse.json({ error: 'Class not found.' }, { status: 404 });
    }
    if (auth.role === 'teacher' && cls.teacher_id !== auth.userId) {
      return NextResponse.json(
        { error: 'You can only schedule lessons for your assigned classes.' },
        { status: 403 }
      );
    }
    store.timetable_slots.push(slot as unknown as TimetableSlotRow);

    return NextResponse.json({ success: true, slot }, { status: 201 });
  } catch (error) {
    console.error('POST /api/timetable error:', error);
    return NextResponse.json({ error: 'Failed to save lesson schedule' }, { status: 500 });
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
      return NextResponse.json({ error: 'Slot ID is required.' }, { status: 400 });
    }

    const db = await getD1Database();
    if (db) {
      await db.prepare('DELETE FROM timetable_slots WHERE id = ?').bind(id).run();
      return NextResponse.json({ success: true });
    }

    const store = getMemoryStore();
    const idx = store.timetable_slots.findIndex((t) => t.id === id);
    if (idx === -1) {
      return NextResponse.json({ error: 'Timetable slot not found.' }, { status: 404 });
    }
    store.timetable_slots.splice(idx, 1);
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('DELETE /api/timetable error:', error);
    return NextResponse.json({ error: 'Failed to delete lesson slot' }, { status: 500 });
  }
}
