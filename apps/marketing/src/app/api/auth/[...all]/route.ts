import { getCloudflareContext } from '@opennextjs/cloudflare';
import { createAuth } from '@/lib/auth';
import { TenantNotFoundError } from '@/lib/tenant';

async function handler(request: Request) {
  try {
    const { env, ctx } = await getCloudflareContext({ async: true });
    const host = request.headers.get('host') || 'localhost:3000';
    const auth = createAuth(
      env as unknown as CloudflareEnv,
      host,
      ctx?.waitUntil ? (p) => ctx.waitUntil(p) : undefined
    );
    return auth.handler(request);
  } catch (error) {
    if (error instanceof TenantNotFoundError) {
      return Response.json({ error: error.message }, { status: 404 });
    }
    console.error('Better Auth route error:', error);
    return Response.json(
      { error: 'Authentication service unavailable. Verify D1 and BETTER_AUTH_SECRET bindings.' },
      { status: 500 }
    );
  }
}

export const GET = handler;
export const POST = handler;
