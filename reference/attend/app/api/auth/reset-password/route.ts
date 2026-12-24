import { NextResponse } from 'next/server';
import { getCloudflareContext } from '@opennextjs/cloudflare';
import { hashPassword } from 'better-auth/crypto';
import { and, eq } from 'drizzle-orm';
import { drizzle } from 'drizzle-orm/d1';
import * as schema from '@/db/schema';
import { getSession } from '@/lib/auth';
import { validatePasswordPolicy } from '@/lib/password-policy';
import { resolveSchoolTenant } from '@/lib/tenant';

export const runtime = 'edge';

export async function POST(request: Request) {
  try {
    const auth = await getSession();
    if (!auth) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = (await request.json()) as { newPin?: string };
    const newPassword = body.newPin?.trim() || '';

    const policy = validatePasswordPolicy(newPassword);
    if (!policy.valid) {
      return NextResponse.json(
        { error: `Password policy not met: ${policy.errors.join(', ')}` },
        { status: 400 }
      );
    }

    const { env } = await getCloudflareContext({ async: true });
    const host = request.headers.get('host') || 'localhost:3000';
    const tenant = resolveSchoolTenant(env, host);
    const db = drizzle(tenant.d1, { schema });

    const existingUser = await db
      .select({ id: schema.user.id })
      .from(schema.user)
      .where(eq(schema.user.id, auth.userId))
      .get();

    if (!existingUser) {
      return NextResponse.json({ error: 'User not found.' }, { status: 404 });
    }

    const hashedPassword = await hashPassword(newPassword);

    await db
      .update(schema.account)
      .set({
        password: hashedPassword,
        updatedAt: new Date(),
      })
      .where(
        and(
          eq(schema.account.userId, auth.userId),
          eq(schema.account.providerId, 'credential')
        )
      );

    await db
      .update(schema.user)
      .set({
        mustChangePassword: false,
        updatedAt: new Date(),
      })
      .where(eq(schema.user.id, auth.userId));

    return NextResponse.json({ success: true, role: auth.role });
  } catch (error) {
    console.error('POST /api/auth/reset-password error:', error);
    return NextResponse.json({ error: 'Failed to reset password' }, { status: 500 });
  }
}
