import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { getCloudflareContext } from '@opennextjs/cloudflare';
import { and, eq } from 'drizzle-orm';
import { drizzle } from 'drizzle-orm/d1';
import * as schema from '@/db/schema';
import { createAuth } from '@/lib/better-auth';
import { resolveSchoolTenant } from '@/lib/tenant';

export type AttenroRole = 'admin' | 'teacher' | 'student' | 'parent';

export async function getCurrentSession() {
  const { env, ctx } = await getCloudflareContext({ async: true });
  const reqHeaders = await headers();
  const host = reqHeaders.get('host') || 'localhost:3000';
  const tenant = resolveSchoolTenant(env, host);
  const auth = createAuth(env, host, ctx.waitUntil.bind(ctx));

  const session = await auth.api.getSession({
    headers: reqHeaders,
  });

  return {
    session,
    user: session?.user ?? null,
    tenant,
  };
}

export async function requireRole(allowedRoles: AttenroRole[]) {
  const { session, user, tenant } = await getCurrentSession();

  if (!session || !user) {
    redirect('/login');
  }

  const role = (user.role as AttenroRole) || 'student';
  if (!allowedRoles.includes(role)) {
    redirect('/unauthorized');
  }

  return { session, user, role, tenant };
}

export async function assertParentAccessToStudent(
  parentId: string,
  studentId: string
): Promise<boolean> {
  const { env } = await getCloudflareContext({ async: true });
  const reqHeaders = await headers();
  const host = reqHeaders.get('host') || 'localhost:3000';
  const tenant = resolveSchoolTenant(env, host);
  const db = drizzle(tenant.d1, { schema });

  const link = await db
    .select({ id: schema.guardianStudents.id })
    .from(schema.guardianStudents)
    .where(
      and(
        eq(schema.guardianStudents.parentId, parentId),
        eq(schema.guardianStudents.studentId, studentId)
      )
    )
    .get();

  if (!link) {
    throw new Error('Forbidden: Parent is not linked to the requested student.');
  }

  return true;
}
