import { NextResponse } from 'next/server';
import { getCloudflareContext } from '@opennextjs/cloudflare';
import { sendSesEmail } from '@/lib/email/ses';
import { resolveSchoolTenant, TenantNotFoundError } from '@/lib/tenant';

export const runtime = 'edge';

function timingSafeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let mismatch = 0;
  for (let i = 0; i < a.length; i++) {
    mismatch |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return mismatch === 0;
}

/**
 * Flushes due delayed absence emails for the host school.
 * Only sends if the student's attendance record is still 'absent' at send_after time.
 */
export async function POST(request: Request) {
  try {
    const { env } = await getCloudflareContext({ async: true });
    const secret = request.headers.get('x-cron-secret') ?? '';
    const expected = typeof env.CRON_SECRET === 'string' ? env.CRON_SECRET : '';

    if (!expected || !timingSafeEqual(secret, expected)) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const host = request.headers.get('host') || '';
    const tenant = await resolveSchoolTenant(env, host);

    const dueRes = await tenant.d1
      .prepare(
        `SELECT p.id, p.session_id, p.student_id, u.name AS student_name, u.username AS student_code,
                c.name AS class_name, ar.status AS current_status
         FROM pending_absence_emails p
         JOIN user u ON u.id = p.student_id
         JOIN attendance_sessions s ON s.id = p.session_id
         JOIN classes c ON c.id = s.class_id
         LEFT JOIN attendance_records ar ON ar.session_id = p.session_id AND ar.student_id = p.student_id
         WHERE p.status = 'pending' AND p.send_after <= datetime('now')
         LIMIT 50`
      )
      .all();

    const rows = (dueRes.results || []) as Array<{
      id: string;
      session_id: string;
      student_id: string;
      student_name: string;
      student_code: string | null;
      class_name: string;
      current_status: string | null;
    }>;

    let sent = 0;
    let cancelled = 0;

    for (const row of rows) {
      if (row.current_status !== 'absent') {
        await tenant.d1
          .prepare("UPDATE pending_absence_emails SET status = 'cancelled' WHERE id = ?")
          .bind(row.id)
          .run();
        cancelled += 1;
        continue;
      }

      const parentsRes = await tenant.d1
        .prepare(
          `SELECT u.email FROM guardian_students gs
           JOIN user u ON u.id = gs.parent_id
           WHERE gs.student_id = ? AND u.email IS NOT NULL AND u.email_status != 'bounced'`
        )
        .bind(row.student_id)
        .all();

      const parentEmails = ((parentsRes.results || []) as Array<{ email: string }>).map(
        (r) => r.email
      );

      if (parentEmails.length > 0 && env.AWS_ACCESS_KEY_ID && env.AWS_SECRET_ACCESS_KEY) {
        for (const to of parentEmails) {
          await sendSesEmail(env, {
            to,
            subject: `${tenant.schoolName} — Absence Notice: ${row.student_name} (${row.class_name})`,
            text: `${row.student_name} (${row.student_code || 'Student'}) was marked Absent for ${row.class_name}. Please sign in to the Parent Portal to submit an excuse note.`,
            html: `<p>Dear Parent/Guardian,</p>
                   <p><strong>${row.student_name}</strong> (${row.student_code || 'Student'}) was marked <strong>Absent</strong> for <strong>${row.class_name}</strong>.</p>
                   <p>Please sign in to your Attenro Parent Portal to submit an excuse note if this absence was planned.</p>
                   <p>— ${tenant.schoolName}</p>`,
          });
        }
        sent += 1;
      }

      await tenant.d1
        .prepare("UPDATE pending_absence_emails SET status = 'sent' WHERE id = ?")
        .bind(row.id)
        .run();
    }

    return NextResponse.json({ success: true, processed: rows.length, sent, cancelled });
  } catch (err) {
    if (err instanceof TenantNotFoundError) {
      return NextResponse.json({ error: 'Not found' }, { status: 404 });
    }
    console.error('POST /api/cron/absence-emails error:', err);
    return NextResponse.json({ error: 'Failed to process absence emails' }, { status: 500 });
  }
}
