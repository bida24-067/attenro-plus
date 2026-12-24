import { getCloudflareContext } from '@opennextjs/cloudflare';
import { toNextJsHandler } from 'better-auth/next-js';
import { createAuth } from '@/lib/better-auth';

export const runtime = 'edge';

async function getHandler(request: Request) {
  const { env, ctx } = await getCloudflareContext({ async: true });
  const host = request.headers.get('host') || 'localhost:3000';
  const auth = createAuth(env, host, ctx.waitUntil.bind(ctx));
  return toNextJsHandler(auth);
}

export async function GET(request: Request) {
  const handler = await getHandler(request);
  return handler.GET(request);
}

export async function POST(request: Request) {
  const handler = await getHandler(request);
  return handler.POST(request);
}
