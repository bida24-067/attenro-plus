import { NextResponse, type NextRequest } from 'next/server';
import { getCloudflareContext } from '@opennextjs/cloudflare';
import { eq } from 'drizzle-orm';
import { drizzle } from 'drizzle-orm/d1';
import * as controlSchema from '@/db/control-schema';
import * as schoolSchema from '@/db/schema';
import { getSuperAdminSession } from '@/lib/auth-guard';
import { createAuth } from '@/lib/better-auth';
import { buildSchoolAdminInviteEmail, sendSesEmail } from '@/lib/email/ses';
import { resolveSchoolTenant, TenantNotFoundError } from '@/lib/tenant';

export const runtime = 'edge';

interface AdminProvisionInput {
  name: string;
  email: string;
  temporaryPassword?: string;
}

function generateTempPassword(): string {
  const bytes = new Uint8Array(12);
  crypto.getRandomValues(bytes);
  return 'At+' + Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('').slice(0, 12);
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const auth = await getSuperAdminSession(request);
    if (!auth.session || !auth.user) {
      return NextResponse.json({ error: 'Authentication required' }, { status: 401 });
    }

    const { slug } = await params;
    const body = (await request.json()) as { admins?: AdminProvisionInput[] };
    const admins = body.admins ?? [];

    if (admins.length === 0 || admins.length > 2) {
      return NextResponse.json(
        { error: 'Provide 1 or 2 initial admin accounts.' },
        { status: 400 }
      );
    }

    const { env, ctx } = await getCloudflareContext({ async: true });
    const controlDb = drizzle(auth.tenant.d1, { schema: controlSchema });
    const schoolRow = await controlDb
      .select()
      .from(controlSchema.schools)
      .where(eq(controlSchema.schools.slug, slug))
      .get();

    if (!schoolRow) {
      return NextResponse.json({ error: 'School not found' }, { status: 404 });
    }

    const rootDomain = env.ROOT_DOMAIN || 'attenro.com';
    const currentHost = request.headers.get('host') || '';
    const schoolHost = currentHost.includes('.localhost')
      ? `${slug}.localhost:${currentHost.split(':')[1] || '3000'}`
      : `${slug}.${rootDomain}`;

    const schoolTenant = await resolveSchoolTenant(env, schoolHost);
    const schoolDb = drizzle(schoolTenant.d1, { schema: schoolSchema });
    const schoolAuth = createAuth(schoolTenant, env, ctx.waitUntil.bind(ctx));

    const results: Array<{ email: string; name: string; emailSent: boolean }> = [];

    for (const item of admins) {
      const email = item.email?.trim().toLowerCase();
      const name = item.name?.trim();
      if (!email || !name) {
        return NextResponse.json(
          { error: 'Each admin requires a name and email.' },
          { status: 400 }
        );
      }

      const tempPassword = item.temporaryPassword?.trim() || generateTempPassword();
      if (tempPassword.length < 8) {
        return NextResponse.json(
          { error: `Temporary password for ${email} must be at least 8 characters.` },
          { status: 400 }
        );
      }

      const existingUser = await schoolDb
        .select({ id: schoolSchema.user.id })
        .from(schoolSchema.user)
        .where(eq(schoolSchema.user.email, email))
        .get();

      if (existingUser) {
        return NextResponse.json(
          { error: `Admin "${email}" already exists in ${schoolRow.name}.` },
          { status: 409 }
        );
      }

      const created = await schoolAuth.api.createUser({
        body: {
          email,
          name,
          password: tempPassword,
          role: 'admin',
        },
      });

      await schoolDb
        .update(schoolSchema.user)
        .set({
          role: 'admin',
          roles: JSON.stringify(['admin']),
          mustChangePassword: true,
          emailVerified: true,
          updatedAt: new Date(),
        })
        .where(eq(schoolSchema.user.id, created.user.id));

      const msg = buildSchoolAdminInviteEmail({
        schoolName: schoolRow.name,
        loginUrl: `${schoolTenant.baseUrl}/login`,
        email,
        temporaryPassword: tempPassword,
      });

      let emailSent = false;
      if (env.AWS_ACCESS_KEY_ID && env.AWS_SECRET_ACCESS_KEY) {
        try {
          await sendSesEmail(env, {
            to: email,
            subject: msg.subject,
            html: msg.html,
            text: msg.text,
          });
          emailSent = true;
        } catch (emailErr) {
          console.error('Failed to send admin invite email:', emailErr);
        }
      }

      results.push({ email, name, emailSent });
    }

    return NextResponse.json({ success: true, admins: results }, { status: 201 });
  } catch (err) {
    if (err instanceof TenantNotFoundError) {
      return NextResponse.json({ error: 'Not found' }, { status: 404 });
    }
    console.error('POST /api/super-admin/schools/[slug]/admins error:', err);
    return NextResponse.json({ error: 'Failed to provision school admins' }, { status: 500 });
  }
}
