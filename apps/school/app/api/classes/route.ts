import { NextResponse } from 'next/server';
import { getCloudflareContext } from '@opennextjs/cloudflare';
import { getSession } from '@/lib/auth-guard';
import { getGaboroneNow, isTimeWithinSlot } from '@/lib/gaborone-time';
import { getMemoryStore, type ClassRow, type TimetableSlotRow } from '@/lib/store';
import { resolveSchoolTenant } from '@/lib/tenant';

export async function GET(request: Request) {
  try {
    const nowInfo = getGaboroneNow();
    const { env } = await getCloudflareContext({ async: true });
    const host = request.headers.get('host') || 'localhost:3000';
    const tenant = await resolveSchoolTenant(env, host);
    const db = tenant.d1 as { prepare: (q: string) => { all: () => Promise<{ results?: unknown[] }> } };

    let classes: ClassRow[] = [];
    let slots: TimetableSlotRow[] = [];
    let enrollmentsCountMap = new Map<string, number>();

    let loadedFromDb = false;

    if (db) {
      const [clsOut, slotOut, enrOut] = await Promise.allSettled([
        db.prepare('SELECT * FROM classes ORDER BY form_level, name').all(),
        db.prepare('SELECT * FROM timetable_slots ORDER BY day_of_week, start_time').all(),
        db.prepare('SELECT class_id, COUNT(*) as cnt FROM class_enrollments GROUP BY class_id').all(),
      ]);

      if (clsOut.status === 'fulfilled') {
        classes = (clsOut.value.results || []) as ClassRow[];
        loadedFromDb = true;
      }
      if (slotOut.status === 'fulfilled') {
        slots = (slotOut.value.results || []) as TimetableSlotRow[];
      }
      if (enrOut.status === 'fulfilled') {
        for (const r of (enrOut.value.results || []) as Array<{ class_id: string; cnt: number }>) {
          enrollmentsCountMap.set(r.class_id, Number(r.cnt));
        }
      }
    }

    if (!loadedFromDb) {
      const store = getMemoryStore();
      classes = store.classes;
      slots = store.timetable_slots;
      for (const e of store.class_enrollments) {
        enrollmentsCountMap.set(e.class_id, (enrollmentsCountMap.get(e.class_id) || 0) + 1);
      }
    }

    const auth = await getSession();
    if (auth?.role === 'teacher') {
      classes = classes.filter((c) => c.teacher_id === auth.userId);
    }

    const classMap = new Map(classes.map((c) => [c.id, c]));
    const enrichedSlots = slots
      .filter((s) => classMap.has(s.class_id))
      .map((s) => {
      const cls = classMap.get(s.class_id);
      const isCurrent =
        s.day_of_week === nowInfo.dayOfWeek &&
        isTimeWithinSlot(nowInfo.timeHHMM, s.start_time, s.end_time);
      return {
        ...s,
        class_name: cls?.name || 'Class',
        subject_code: cls?.subject_code || '',
        form_level: cls?.form_level || '',
        is_current: isCurrent,
      };
    });

    const currentSlot =
      enrichedSlots.find((s) => s.is_current) ||
      enrichedSlots.find((s) => s.day_of_week === nowInfo.dayOfWeek) ||
      enrichedSlots[0] ||
      null;

    return NextResponse.json({
      gaboroneNow: nowInfo,
      classes: classes.map((c) => ({
        ...c,
        enrolled_count: enrollmentsCountMap.get(c.id) || 0,
      })),
      timetable: enrichedSlots,
      currentScheduledSlot: currentSlot,
    });
  } catch (error) {
    console.error('GET /api/classes error:', error);
    return NextResponse.json({ error: 'Failed to load classes' }, { status: 500 });
  }
}
