import { NextResponse, type NextRequest } from 'next/server';
import { getCloudflareContext } from '@opennextjs/cloudflare';
import { eq } from 'drizzle-orm';
import { drizzle } from 'drizzle-orm/d1';
import * as controlSchema from '@/db/control-schema';
import { getSuperAdminSession } from '@/lib/auth-guard';
import { TenantNotFoundError } from '@/lib/tenant';

export const runtime = 'edge';

const ALLOWED_TYPES: Record<string, string> = {
  'image/png': 'png',
  'image/jpeg': 'jpg',
  'image/webp': 'webp',
  'image/svg+xml': 'svg',
};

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
    const formData = await request.formData();
    const file = formData.get('logo');

    if (!(file instanceof File)) {
      return NextResponse.json({ error: 'Missing logo file' }, { status: 400 });
    }

    const ext = ALLOWED_TYPES[file.type];
    if (!ext) {
      return NextResponse.json(
        { error: 'Unsupported logo format. Use PNG, JPEG, WebP, or SVG.' },
        { status: 400 }
      );
    }

    if (file.size > 2 * 1024 * 1024) {
      return NextResponse.json({ error: 'Logo must be under 2 MB.' }, { status: 400 });
    }

    const { env } = await getCloudflareContext({ async: true });
    const db = drizzle(auth.tenant.d1, { schema: controlSchema });
    const school = await db
      .select()
      .from(controlSchema.schools)
      .where(eq(controlSchema.schools.slug, slug))
      .get();

    if (!school) {
      return NextResponse.json({ error: 'School not found' }, { status: 404 });
    }

    const bucket = env.R2_CONTROL ?? (env[school.r2Binding] as R2Bucket | undefined);
    if (!bucket) {
      return NextResponse.json({ error: 'R2 storage binding not configured' }, { status: 500 });
    }

    const key = `schools/${slug}/logo.${ext}`;
    await bucket.put(key, await file.arrayBuffer(), {
      httpMetadata: { contentType: file.type },
    });

    await db
      .update(controlSchema.schools)
      .set({ logoKey: key, updatedAt: new Date() })
      .where(eq(controlSchema.schools.slug, slug));

    return NextResponse.json({ success: true, logoKey: key });
  } catch (err) {
    if (err instanceof TenantNotFoundError) {
      return NextResponse.json({ error: 'Not found' }, { status: 404 });
    }
    console.error('POST /api/super-admin/schools/[slug]/logo error:', err);
    return NextResponse.json({ error: 'Failed to upload logo' }, { status: 500 });
  }
}
