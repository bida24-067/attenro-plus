import { NextResponse, type NextRequest } from 'next/server';
import { getCloudflareContext } from '@opennextjs/cloudflare';
import { asc, eq } from 'drizzle-orm';
import { drizzle } from 'drizzle-orm/d1';
import * as controlSchema from '@/db/control-schema';
import { getSuperAdminSession } from '@/lib/auth-guard';
import { TenantNotFoundError } from '@/lib/tenant';

export const runtime = 'edge';

function requireSuperAdminError(err: unknown) {
  if (err instanceof TenantNotFoundError) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 });
  }
  console.error('Super Admin schools API error:', err);
  return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
}

export async function GET(request: NextRequest) {
  try {
    const auth = await getSuperAdminSession(request);
    if (!auth.session || !auth.user) {
      return NextResponse.json({ error: 'Authentication required' }, { status: 401 });
    }

    const db = drizzle(auth.tenant.d1, { schema: controlSchema });
    const rows = await db
      .select()
      .from(controlSchema.schools)
      .orderBy(asc(controlSchema.schools.name))
      .all();

    return NextResponse.json({
      schools: rows.map((r) => ({
        ...r,
        formNames: JSON.parse(r.formNames || '[]') as string[],
      })),
    });
  } catch (err) {
    return requireSuperAdminError(err);
  }
}

export async function POST(request: NextRequest) {
  try {
    const auth = await getSuperAdminSession(request);
    if (!auth.session || !auth.user) {
      return NextResponse.json({ error: 'Authentication required' }, { status: 401 });
    }

    const body = (await request.json()) as {
      slug?: string;
      name?: string;
      emailSender?: string;
      d1Binding?: string;
      r2Binding?: string;
      palettePrimary?: string;
      paletteSecondary?: string;
      paletteSurface?: string;
      paletteTextOnPrimary?: string;
      formNames?: string[];
    };

    const slug = body.slug?.trim().toLowerCase().replace(/[^a-z0-9-]/g, '');
    const name = body.name?.trim();
    if (!slug || !name) {
      return NextResponse.json({ error: 'School slug and name are required.' }, { status: 400 });
    }

    const { env } = await getCloudflareContext({ async: true });
    const db = drizzle(auth.tenant.d1, { schema: controlSchema });

    const existing = await db
      .select({ id: controlSchema.schools.id })
      .from(controlSchema.schools)
      .where(eq(controlSchema.schools.slug, slug))
      .get();

    if (existing) {
      return NextResponse.json({ error: `School slug "${slug}" already exists.` }, { status: 409 });
    }

    const upperSlug = slug.toUpperCase().replace(/-/g, '_');
    const d1Binding = body.d1Binding?.trim() || `DB_${upperSlug}`;
    const r2Binding = body.r2Binding?.trim() || `R2_${upperSlug}`;
    const now = new Date();
    const id = `school-${slug}`;

    await db.insert(controlSchema.schools).values({
      id,
      slug,
      name,
      status: 'active',
      d1Binding,
      r2Binding,
      emailSender: body.emailSender?.trim() || `noreply@${slug}.${env.ROOT_DOMAIN || 'attenro.com'}`,
      logoKey: null,
      palettePrimary: body.palettePrimary || '#0F2557',
      paletteSecondary: body.paletteSecondary || '#FABC03',
      paletteSurface: body.paletteSurface || '#F8FAFC',
      paletteTextOnPrimary: body.paletteTextOnPrimary || '#FFFFFF',
      formNames: JSON.stringify(
        body.formNames?.length ? body.formNames : ['Form 1', 'Form 2', 'Form 3', 'Form 4']
      ),
      oauthConfig: null,
      createdAt: now,
      updatedAt: now,
    });

    return NextResponse.json({ success: true, id, slug, d1Binding, r2Binding }, { status: 201 });
  } catch (err) {
    return requireSuperAdminError(err);
  }
}
