import { NextResponse } from 'next/server';
import { getSession } from '@/lib/auth-guard';
import { getD1Database } from '@/lib/store';

export const runtime = 'edge';

export async function GET() {
  try {
    const auth = await getSession();
    if (!auth || (auth.role !== 'head_teacher' && auth.role !== 'admin')) {
      return NextResponse.json({ error: 'Forbidden' }, { status: auth ? 403 : 401 });
    }

    const db = await getD1Database();
    if (!db) {
      return NextResponse.json({ logs: [] });
    }

    const res = await db
      .prepare(
        `SELECT al.id, al.actor_id, u.name AS actor_name, al.action, al.target_type, al.target_id, al.metadata, al.created_at
         FROM audit_logs al
         LEFT JOIN user u ON u.id = al.actor_id
         ORDER BY al.created_at DESC
         LIMIT 100`
      )
      .all();

    return NextResponse.json({ logs: res.results || [] });
  } catch (error) {
    console.error('GET /api/head-teacher/audit-logs error:', error);
    return NextResponse.json({ error: 'Failed to load audit logs' }, { status: 500 });
  }
}
