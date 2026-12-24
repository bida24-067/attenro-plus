import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { extractSubdomainSlug } from './lib/tenant';

/**
 * Edge middleware: enforces strict subdomain presence (no bare root/default host)
 * and isolates `admin.*` Super Admin routes from school portal routes.
 */
export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (pathname.startsWith('/_next') || pathname.startsWith('/favicon')) {
    return NextResponse.next();
  }

  const host = request.headers.get('host') || '';
  const rootDomain = process.env.ROOT_DOMAIN || 'attenro.com';
  const slug = extractSubdomainSlug(host, rootDomain);

  if (!slug) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 });
  }

  if (slug === 'admin') {
    if (pathname === '/') {
      const url = request.nextUrl.clone();
      url.pathname = '/super-admin';
      return NextResponse.rewrite(url);
    }
    if (pathname === '/login') {
      const url = request.nextUrl.clone();
      url.pathname = '/super-admin/login';
      return NextResponse.rewrite(url);
    }
    if (
      pathname.startsWith('/super-admin') ||
      pathname.startsWith('/api/super-admin') ||
      pathname.startsWith('/api/auth')
    ) {
      return NextResponse.next();
    }
    return NextResponse.json({ error: 'Not found' }, { status: 404 });
  }

  if (pathname.startsWith('/super-admin') || pathname.startsWith('/api/super-admin')) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 });
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
};
