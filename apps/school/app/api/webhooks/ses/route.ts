import { NextResponse } from 'next/server';
import { getCloudflareContext } from '@opennextjs/cloudflare';
import { eq } from 'drizzle-orm';
import { drizzle } from 'drizzle-orm/d1';
import * as schema from '@/db/schema';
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

export async function POST(request: Request) {
  try {
    const { env } = await getCloudflareContext({ async: true });
    const secret = request.headers.get('x-ses-webhook-secret') ?? '';

    if (!env.SES_WEBHOOK_SECRET || !timingSafeEqual(secret, env.SES_WEBHOOK_SECRET)) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = (await request.json()) as {
      notificationType?: string;
      bounce?: { bouncedRecipients?: Array<{ emailAddress?: string }> };
    };

    if (body.notificationType !== 'Bounce' || !body.bounce?.bouncedRecipients?.length) {
      return NextResponse.json({ ignored: true });
    }

    const host = request.headers.get('host') || '';
    const tenant = await resolveSchoolTenant(env, host);
    const db = drizzle(tenant.d1, { schema });

    for (const recipient of body.bounce.bouncedRecipients) {
      const email = recipient.emailAddress?.trim().toLowerCase();
      if (email) {
        await db
          .update(schema.user)
          .set({ emailStatus: 'bounced', updatedAt: new Date() })
          .where(eq(schema.user.email, email));
      }
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    if (error instanceof TenantNotFoundError) {
      return NextResponse.json({ error: 'Not found' }, { status: 404 });
    }
    console.error('POST /api/webhooks/ses error:', error);
    return NextResponse.json({ error: 'Webhook processing failed' }, { status: 500 });
  }
}
