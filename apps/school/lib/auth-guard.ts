import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { NextResponse, type NextRequest } from 'next/server';
import { getCloudflareContext } from '@opennextjs/cloudflare';
import { and, eq } from 'drizzle-orm';
import { drizzle } from 'drizzle-orm/d1';
import * as schema from '@/db/schema';
import { createAuth, createSuperAdminAuth } from '@/lib/better-auth';
import {
  resolveHostTarget,
  resolveSchoolTenant,
  TenantNotFoundError,
  type SchoolTenant,
  type SuperAdminTenant,
} from '@/lib/tenant';

export type AttenroRole = 'admin' | 'head_teacher' | 'teacher' | 'student' | 'parent';

export function parseUserRoles(rawRoles: unknown, primaryRole: AttenroRole): AttenroRole[] {
  if (typeof rawRoles === 'string') {
    try {
      const parsed = JSON.parse(rawRoles);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed as AttenroRole[];
      }
    } catch {
      // fall through to primary role
    }
  }
  return [primaryRole];
}

export function resolveActiveRole(
  roles: AttenroRole[],
  primaryRole: AttenroRole,
  sessionActiveRole?: string | null
): AttenroRole {
  if (sessionActiveRole && roles.includes(sessionActiveRole as AttenroRole)) {
    return sessionActiveRole as AttenroRole;
  }
  return primaryRole;
}

export async function getCurrentSession(request?: Request | NextRequest) {
  const { env, ctx } = await getCloudflareContext({ async: true });
  const reqHeaders = request ? request.headers : await headers();
  const host = reqHeaders.get('host') || '';
  const tenant = await resolveSchoolTenant(env, host);
  const auth = createAuth(tenant, env, ctx.waitUntil.bind(ctx));

  const result = await auth.api.getSession({
    headers: reqHeaders,
  });

  const user = result?.user ?? null;
  const primaryRole = ((user as Record<string, unknown> | null)?.role as AttenroRole) || 'student';
  const roles = user
    ? parseUserRoles((user as Record<string, unknown>).roles, primaryRole)
    : [];
  const activeRole = user
    ? resolveActiveRole(
        roles,
        primaryRole,
        (result?.session as Record<string, unknown> | null)?.activeRole as string | undefined
      )
    : null;

  return {
    session: result?.session ?? null,
    user,
    roles,
    activeRole,
    tenant,
  };
}

export async function getSuperAdminSession(request?: Request | NextRequest): Promise<{
  session: Record<string, unknown> | null;
  user: Record<string, unknown> | null;
  tenant: SuperAdminTenant;
}> {
  const { env, ctx } = await getCloudflareContext({ async: true });
  const reqHeaders = request ? request.headers : await headers();
  const host = reqHeaders.get('host') || '';
  const target = await resolveHostTarget(env, host);
  if (target.kind !== 'super_admin') {
    throw new TenantNotFoundError('not-admin');
  }
  const auth = createSuperAdminAuth(target, env, ctx.waitUntil.bind(ctx));
  const result = await auth.api.getSession({ headers: reqHeaders });
  return {
    session: (result?.session as Record<string, unknown>) ?? null,
    user: (result?.user as Record<string, unknown>) ?? null,
    tenant: target,
  };
}

export interface VerifiedSession {
  userId: string;
  role: AttenroRole;
  roles: AttenroRole[];
  email?: string;
  fullName?: string;
  tenant: SchoolTenant;
}

/**
 * Server-side Better Auth session lookup for API routes and Server Components.
 * Resolves the school strictly from Host, verifies the Better Auth session
 * against that school's D1, and returns the active role.
 */
export async function getSession(request?: Request | NextRequest): Promise<VerifiedSession | null> {
  const { session, user, activeRole, roles, tenant } = await getCurrentSession(request);
  if (!session || !user || !activeRole) {
    return null;
  }
  return {
    userId: user.id,
    role: activeRole,
    roles,
    email: user.email,
    fullName: user.name,
    tenant,
  };
}

export async function requireRole(allowedRoles: AttenroRole[]) {
  const { session, user, activeRole, roles, tenant } = await getCurrentSession();

  if (!session || !user || !activeRole) {
    redirect('/login');
  }

  if (!allowedRoles.includes(activeRole)) {
    redirect('/unauthorized');
  }

  return { session, user, role: activeRole, roles, tenant };
}

export type ApiAuthResult =
  | {
      ok: true;
      session: NonNullable<Awaited<ReturnType<typeof getCurrentSession>>['session']>;
      user: NonNullable<Awaited<ReturnType<typeof getCurrentSession>>['user']>;
      role: AttenroRole;
      roles: AttenroRole[];
      tenant: SchoolTenant;
    }
  | { ok: false; response: NextResponse };

export async function requireApiRole(
  request: Request | NextRequest,
  allowedRoles?: AttenroRole[]
): Promise<ApiAuthResult> {
  try {
    const { session, user, activeRole, roles, tenant } = await getCurrentSession(request);
    if (!session || !user || !activeRole) {
      return {
        ok: false,
        response: NextResponse.json({ error: 'Authentication required' }, { status: 401 }),
      };
    }

    if (allowedRoles && !allowedRoles.includes(activeRole)) {
      return {
        ok: false,
        response: NextResponse.json({ error: 'Forbidden' }, { status: 403 }),
      };
    }

    return { ok: true, session, user, role: activeRole, roles, tenant };
  } catch (err) {
    if (err instanceof TenantNotFoundError) {
      return {
        ok: false,
        response: NextResponse.json({ error: 'School not found' }, { status: 404 }),
      };
    }
    throw err;
  }
}

export async function assertParentAccessToStudent(
  parentId: string,
  studentId: string,
  tenantOverride?: SchoolTenant
): Promise<boolean> {
  let tenant = tenantOverride;
  if (!tenant) {
    const { env } = await getCloudflareContext({ async: true });
    const reqHeaders = await headers();
    const host = reqHeaders.get('host') || '';
    tenant = await resolveSchoolTenant(env, host);
  }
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
