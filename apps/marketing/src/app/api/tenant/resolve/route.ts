import { NextResponse } from 'next/server';

const DOMAIN_TO_SCHOOL: Record<string, string> = {
  'gis.ac.bw': 'gis',
  'students.gis.ac.bw': 'gis',
  'maruapula.org': 'maruapula',
};

const PREFIX_TO_SCHOOL: Record<string, string> = {
  GIS: 'gis',
  MAP: 'maruapula',
};

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { identifier?: string; schoolSlug?: string };
    const identifier = (body.identifier || '').trim();
    const explicitSlug = (body.schoolSlug || '').trim().toLowerCase();

    let schoolSlug = explicitSlug || 'gis';

    if (identifier.includes('@')) {
      const domain = identifier.split('@')[1]?.toLowerCase() || '';
      if (DOMAIN_TO_SCHOOL[domain]) {
        schoolSlug = DOMAIN_TO_SCHOOL[domain];
      }
    } else if (identifier.includes('-')) {
      const prefix = identifier.split('-')[0]?.toUpperCase() || '';
      if (PREFIX_TO_SCHOOL[prefix]) {
        schoolSlug = PREFIX_TO_SCHOOL[prefix];
      }
    }

    const rootDomain = process.env.ROOT_DOMAIN || 'attenro.com';
    const host = request.headers.get('host') || 'localhost:3000';
    const isLocal = host.includes('localhost') || host.includes('127.0.0.1');

    const targetOrigin = isLocal
      ? `http://${host}`
      : `https://${schoolSlug}.${rootDomain}`;

    return NextResponse.json({
      schoolSlug,
      targetOrigin,
    });
  } catch {
    return NextResponse.json({ error: 'Invalid tenant resolution request.' }, { status: 400 });
  }
}
