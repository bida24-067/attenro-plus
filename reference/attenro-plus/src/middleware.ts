import { NextRequest, NextResponse } from 'next/server';
import { resolveSchoolSlug } from '@/lib/tenant';

const PORTAL_PREFIXES = [
  '/admin',
  '/teacher',
  '/student',
  '/parent',
  '/dashboard',
  '/attendance',
  '/notices',
  '/classes',
  '/users',
  '/settings',
];

const MARKETING_PATHS = ['/', '/pricing', '/contact'];

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const host = request.headers.get('host') || 'localhost:3000';
  const cleanHost = host.split(':')[0].toLowerCase();

  if (
    pathname.startsWith('/_next') ||
    pathname.startsWith('/api/') ||
    pathname.startsWith('/favicon') ||
    pathname.match(/\.(svg|png|jpg|jpeg|webp|ico|woff2?)$/)
  ) {
    return NextResponse.next();
  }

  const rootDomain = process.env.ROOT_DOMAIN || 'attenro.com';
  const slug = resolveSchoolSlug(host, rootDomain);
  const isBareLocal = cleanHost === 'localhost' || cleanHost === '127.0.0.1';

  const requestHeaders = new Headers(request.headers);
  requestHeaders.set('x-attenro-tenant', slug === 'marketing' ? 'gis' : slug);

  // Bare localhost lets developers visit marketing, auth, and GIS role portals directly.
  if (isBareLocal) {
    return NextResponse.next({ request: { headers: requestHeaders } });
  }

  // Marketing root domain (attenro.com / www.attenro.com)
  if (slug === 'marketing') {
    if (MARKETING_PATHS.includes(pathname)) {
      return NextResponse.next({ request: { headers: requestHeaders } });
    }
    if (
      pathname === '/login' ||
      pathname === '/reset-password' ||
      PORTAL_PREFIXES.some((p) => pathname.startsWith(p))
    ) {
      const portalUrl = new URL(pathname, `https://app.${rootDomain}`);
      return NextResponse.redirect(portalUrl);
    }
    return NextResponse.next({ request: { headers: requestHeaders } });
  }

  // School subdomains (<school>.attenro.com, <school>.localhost, or app.attenro.com)
  const hasSessionCookie =
    Boolean(request.cookies.get('better-auth.session_token')?.value) ||
    Boolean(request.cookies.get('__Secure-better-auth.session_token')?.value);

  if (pathname === '/') {
    const dest = new URL(hasSessionCookie ? '/admin' : '/login', request.url);
    return NextResponse.redirect(dest);
  }

  if (MARKETING_PATHS.includes(pathname) && pathname !== '/') {
    const mktUrl = new URL(pathname, `https://${rootDomain}`);
    return NextResponse.redirect(mktUrl);
  }

  return NextResponse.next({ request: { headers: requestHeaders } });
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
};
