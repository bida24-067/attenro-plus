import { NextResponse } from 'next/server';
import { getCloudflareContext } from '@opennextjs/cloudflare';
import { resolveSchoolTenant, TenantNotFoundError } from '@/lib/tenant';

export const runtime = 'edge';

export async function GET(request: Request) {
  try {
    const { env } = await getCloudflareContext({ async: true });
    const host = request.headers.get('host') || '';
    const tenant = await resolveSchoolTenant(env, host);

    if (!tenant.school.logoKey) {
      return NextResponse.json({ error: 'No logo configured' }, { status: 404 });
    }

    const bucket = env.R2_CONTROL ?? tenant.r2;
    if (!bucket) {
      return NextResponse.json({ error: 'Storage not configured' }, { status: 500 });
    }

    const obj = (await bucket.get(tenant.school.logoKey)) as {
      body?: ReadableStream;
      httpMetadata?: { contentType?: string };
    } | null;

    if (!obj || !obj.body) {
      return NextResponse.json({ error: 'Logo not found' }, { status: 404 });
    }

    return new NextResponse(obj.body, {
      status: 200,
      headers: {
        'Content-Type': obj.httpMetadata?.contentType || 'image/png',
        'Cache-Control': 'public, max-age=300',
      },
    });
  } catch (err) {
    if (err instanceof TenantNotFoundError) {
      return NextResponse.json({ error: 'Not found' }, { status: 404 });
    }
    return NextResponse.json({ error: 'Failed to load logo' }, { status: 500 });
  }
}
