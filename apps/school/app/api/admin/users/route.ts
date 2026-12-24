import { NextResponse } from 'next/server';
import { getCloudflareContext } from '@opennextjs/cloudflare';
import { eq, inArray } from 'drizzle-orm';
import { drizzle } from 'drizzle-orm/d1';
import * as schema from '@/db/schema';
import { getSession } from '@/lib/auth-guard';
import { createAuth } from '@/lib/better-auth';
import { getMemoryStore } from '@/lib/store';
import { resolveSchoolTenant } from '@/lib/tenant';

export const runtime = 'edge';

export async function GET(request: Request) {
  try {
    const auth = await getSession();
    if (!auth || auth.role !== 'admin') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { env } = await getCloudflareContext({ async: true });
    const host = request.headers.get('host') || 'localhost:3000';
    const tenant = await resolveSchoolTenant(env, host);
    const db = drizzle(tenant.d1, { schema });

    const store = getMemoryStore();
    const [staff, clsRes] = await Promise.all([
      db
        .select({
          id: schema.user.id,
          role: schema.user.role,
          full_name: schema.user.name,
          email: schema.user.email,
          must_change_password: schema.user.mustChangePassword,
          created_at: schema.user.createdAt,
        })
        .from(schema.user)
        .where(inArray(schema.user.role, ['teacher', 'admin'])),
      (
        tenant.d1.prepare('SELECT id, name, subject_code, form_level, teacher_id FROM classes ORDER BY form_level, name') as {
          all: () => Promise<{ results?: unknown[] }>;
        }
      )
        .all()
        .catch(() => ({ results: store.classes })),
    ]);

    const classesList = (clsRes.results || []) as typeof store.classes;

    return NextResponse.json({
      users: staff,
      classes: classesList,
    });
  } catch (error) {
    console.error('GET /api/admin/users error:', error);
    return NextResponse.json({ error: 'Failed to load staff accounts' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const auth = await getSession();
    if (!auth || auth.role !== 'admin') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = (await request.json()) as {
      role?: string;
      fullName?: string;
      email?: string;
      pin?: string;
    };

    const role = body.role === 'admin' ? 'admin' : body.role === 'teacher' ? 'teacher' : null;
    const fullName = body.fullName?.trim();
    const email = body.email?.trim().toLowerCase();
    const pin = body.pin?.trim();

    if (!role || !fullName || !email || !pin) {
      return NextResponse.json(
        { error: 'Role, full name, email, and temporary password are required.' },
        { status: 400 }
      );
    }

    const { env, ctx } = await getCloudflareContext({ async: true });
    const host = request.headers.get('host') || 'localhost:3000';
    const tenant = await resolveSchoolTenant(env, host);
    const db = drizzle(tenant.d1, { schema });
    const betterAuth = createAuth(tenant, env, ctx.waitUntil.bind(ctx));

    const existing = await db
      .select({ id: schema.user.id })
      .from(schema.user)
      .where(eq(schema.user.email, email))
      .get();

    if (existing) {
      return NextResponse.json({ error: 'A user with this email already exists.' }, { status: 409 });
    }

    const created = await betterAuth.api.signUpEmail({
      body: {
        email,
        password: pin,
        name: fullName,
      },
    });

    if (!created?.user?.id) {
      return NextResponse.json({ error: 'Failed to create staff account.' }, { status: 500 });
    }

    await db
      .update(schema.user)
      .set({
        role,
        emailVerified: true,
        mustChangePassword: true,
        updatedAt: new Date(),
      })
      .where(eq(schema.user.id, created.user.id));

    return NextResponse.json({
      success: true,
      user: {
        id: created.user.id,
        role,
        full_name: fullName,
        email,
        must_change_password: true,
        created_at: new Date().toISOString(),
      },
    });
  } catch (error) {
    console.error('POST /api/admin/users error:', error);
    return NextResponse.json({ error: 'Failed to create user' }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  try {
    const auth = await getSession();
    if (!auth || auth.role !== 'admin') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = (await request.json()) as {
      userId?: string;
      fullName?: string;
      email?: string;
      role?: 'teacher' | 'admin';
      classIds?: string[];
    };

    if (!body.userId) {
      return NextResponse.json({ error: 'User ID is required.' }, { status: 400 });
    }

    const { env } = await getCloudflareContext({ async: true });
    const host = request.headers.get('host') || 'localhost:3000';
    const tenant = await resolveSchoolTenant(env, host);
    const db = drizzle(tenant.d1, { schema });

    const updates: Partial<typeof schema.user.$inferInsert> = {
      updatedAt: new Date(),
    };
    if (body.fullName?.trim()) updates.name = body.fullName.trim();
    if (body.email?.trim()) updates.email = body.email.trim().toLowerCase();
    if (body.role === 'teacher' || body.role === 'admin') updates.role = body.role;

    await db.update(schema.user).set(updates).where(eq(schema.user.id, body.userId));

    if (Array.isArray(body.classIds)) {
      try {
        const stmts: unknown[] = [
          (
            tenant.d1.prepare('UPDATE classes SET teacher_id = NULL WHERE teacher_id = ?') as {
              bind: (...args: unknown[]) => unknown;
            }
          ).bind(body.userId),
          ...body.classIds.map((cid) =>
            (
              tenant.d1.prepare('UPDATE classes SET teacher_id = ? WHERE id = ?') as {
                bind: (...args: unknown[]) => unknown;
              }
            ).bind(body.userId, cid)
          ),
        ];
        for (let i = 0; i < stmts.length; i += 10) {
          await tenant.d1.batch(stmts.slice(i, i + 10));
        }
      } catch {
        // Fallback below
      }
      const store = getMemoryStore();
      for (const cls of store.classes) {
        if (cls.teacher_id === body.userId) cls.teacher_id = null;
        if (body.classIds.includes(cls.id)) cls.teacher_id = body.userId;
      }
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('PATCH /api/admin/users error:', error);
    return NextResponse.json({ error: 'Failed to update staff account' }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  try {
    const auth = await getSession();
    if (!auth || auth.role !== 'admin') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('id');
    if (!userId) {
      return NextResponse.json({ error: 'User ID is required.' }, { status: 400 });
    }
    if (userId === auth.userId) {
      return NextResponse.json({ error: 'You cannot delete your own account.' }, { status: 400 });
    }

    const { env } = await getCloudflareContext({ async: true });
    const host = request.headers.get('host') || 'localhost:3000';
    const tenant = await resolveSchoolTenant(env, host);
    const db = drizzle(tenant.d1, { schema });

    await db.delete(schema.user).where(eq(schema.user.id, userId));

    const store = getMemoryStore();
    for (const cls of store.classes) {
      if (cls.teacher_id === userId) cls.teacher_id = null;
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('DELETE /api/admin/users error:', error);
    return NextResponse.json({ error: 'Failed to delete user' }, { status: 500 });
  }
}
