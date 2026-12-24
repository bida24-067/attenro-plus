import { NextResponse, type NextRequest } from 'next/server';
import { eq } from 'drizzle-orm';
import { drizzle } from 'drizzle-orm/d1';
import * as controlSchema from '@/db/control-schema';
import { getSuperAdminSession } from '@/lib/auth-guard';
import { TenantNotFoundError } from '@/lib/tenant';

export const runtime = 'edge';

const HEX_COLOR_RE = /^#[0-9a-fA-F]{6}$/;

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const auth = await getSuperAdminSession(request);
    if (!auth.session || !auth.user) {
      return NextResponse.json({ error: 'Authentication required' }, { status: 401 });
    }

    const { slug } = await params;
    const body = (await request.json()) as {
      name?: string;
      status?: 'active' | 'disabled';
      emailSender?: string;
      palettePrimary?: string;
      paletteSecondary?: string;
      paletteSurface?: string;
      paletteTextOnPrimary?: string;
      formNames?: string[];
    };

    const db = drizzle(auth.tenant.d1, { schema: controlSchema });
    const existing = await db
      .select()
      .from(controlSchema.schools)
      .where(eq(controlSchema.schools.slug, slug))
      .get();

    if (!existing) {
      return NextResponse.json({ error: 'School not found' }, { status: 404 });
    }

    const updates: Partial<typeof controlSchema.schools.$inferInsert> = {
      updatedAt: new Date(),
    };

    if (body.name?.trim()) updates.name = body.name.trim();
    if (body.status === 'active' || body.status === 'disabled') updates.status = body.status;
    if (body.emailSender?.trim()) updates.emailSender = body.emailSender.trim();
    if (body.palettePrimary && HEX_COLOR_RE.test(body.palettePrimary)) {
      updates.palettePrimary = body.palettePrimary;
    }
    if (body.paletteSecondary && HEX_COLOR_RE.test(body.paletteSecondary)) {
      updates.paletteSecondary = body.paletteSecondary;
    }
    if (body.paletteSurface && HEX_COLOR_RE.test(body.paletteSurface)) {
      updates.paletteSurface = body.paletteSurface;
    }
    if (body.paletteTextOnPrimary && HEX_COLOR_RE.test(body.paletteTextOnPrimary)) {
      updates.paletteTextOnPrimary = body.paletteTextOnPrimary;
    }
    if (Array.isArray(body.formNames)) {
      const cleaned = body.formNames.map((f) => f.trim()).filter(Boolean);
      updates.formNames = JSON.stringify(cleaned);
    }

    await db
      .update(controlSchema.schools)
      .set(updates)
      .where(eq(controlSchema.schools.slug, slug));

    return NextResponse.json({ success: true });
  } catch (err) {
    if (err instanceof TenantNotFoundError) {
      return NextResponse.json({ error: 'Not found' }, { status: 404 });
    }
    console.error('PATCH /api/super-admin/schools/[slug] error:', err);
    return NextResponse.json({ error: 'Failed to update school' }, { status: 500 });
  }
}
