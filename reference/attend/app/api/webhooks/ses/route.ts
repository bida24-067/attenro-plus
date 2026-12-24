import { NextResponse } from 'next/server';
import { getCloudflareContext } from '@opennextjs/cloudflare';
import { eq } from 'drizzle-orm';
import { drizzle } from 'drizzle-orm/d1';
import * as schema from '@/db/schema';
import { resolveSchoolTenant } from '@/lib/tenant';

export const runtime = 'edge';

export async function POST(request: Request) {
  try {
    const { env } = await getCloudflareContext({ async: true });
    const secret = request.headers.get('x-ses-webhook-secret');

    if (!env.SES_WEBHOOK_SECRET || secret !== env.SES_WEBHOOK_SECRET) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = (await request.json()) as {
      notificationType?: string;
      bounce?: { bouncedRecipients?: Array<{ emailAddress?: string }> };
    };

    if (body.notificationType !== 'Bounce' || !body.bounce?.bouncedRecipients?.length) {
      return NextResponse.json({ ignored: true });
    }

    const host = request.headers.get('host') || 'localhost:3000';
    const tenant = resolveSchoolTenant(env, host);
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
    console.error('POST /api/webhooks/ses error:', error);
    return NextResponse.json({ error: 'Webhook processing failed' }, { status: 500 });
  }
}
