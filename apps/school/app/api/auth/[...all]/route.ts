import { NextResponse } from 'next/server';
import { getCloudflareContext } from '@opennextjs/cloudflare';
import { toNextJsHandler } from 'better-auth/next-js';
import { createAuth, createSuperAdminAuth } from '@/lib/better-auth';
import { resolveHostTarget, TenantNotFoundError } from '@/lib/tenant';

export const runtime = 'edge';

async function handleAuth(request: Request, method: 'GET' | 'POST') {
  try {
    const { env, ctx } = await getCloudflareContext({ async: true });
    const host = request.headers.get('host') || '';
    const target = await resolveHostTarget(env, host);
    const waitUntil = ctx.waitUntil.bind(ctx);

    const auth =
      target.kind === 'super_admin'
        ? createSuperAdminAuth(target, env, waitUntil)
        : createAuth(target, env, waitUntil);

    const handler = toNextJsHandler(auth);
    return method === 'GET' ? handler.GET(request) : handler.POST(request);
  } catch (err) {
    if (err instanceof TenantNotFoundError) {
      return NextResponse.json({ error: 'Not found' }, { status: 404 });
    }
    throw err;
  }
}

export async function GET(request: Request) {
  return handleAuth(request, 'GET');
}

export async function POST(request: Request) {
  return handleAuth(request, 'POST');
}
