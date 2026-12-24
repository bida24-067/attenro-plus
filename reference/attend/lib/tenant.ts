export interface SchoolTenant {
  d1: D1Database;
  schoolSlug: string;
  schoolName: string;
  baseUrl: string;
}

export class TenantNotFoundError extends Error {
  status = 404;
  constructor(slug: string) {
    super(`Unknown school tenant: ${slug}`);
    this.name = 'TenantNotFoundError';
  }
}

const SCHOOL_DIRECTORY: Record<string, { binding: keyof CloudflareEnv; name: string }> = {
  gis: { binding: 'DB_GIS', name: 'Gaborone International School' },
  default: { binding: 'DB_DEFAULT', name: 'Attenro Demo School' },
};

export function resolveSchoolTenant(env: CloudflareEnv, host: string): SchoolTenant {
  const cleanHost = host.split(':')[0].toLowerCase();
  const rootDomain = (env.ROOT_DOMAIN || 'attenro.com').toLowerCase();
  const isLocal = cleanHost === 'localhost' || cleanHost === '127.0.0.1' || cleanHost.endsWith('.localhost');

  let schoolSlug = 'default';
  if (cleanHost.endsWith(`.${rootDomain}`)) {
    schoolSlug = cleanHost.slice(0, -(rootDomain.length + 1));
  } else if (cleanHost.endsWith('.localhost')) {
    schoolSlug = cleanHost.slice(0, -'.localhost'.length);
  }

  const entry = SCHOOL_DIRECTORY[schoolSlug];
  if (!entry) {
    throw new TenantNotFoundError(schoolSlug);
  }

  const d1 = (env[entry.binding] ?? env.DB_DEFAULT) as D1Database | undefined;
  if (!d1) {
    throw new Error(`D1 database binding "${String(entry.binding)}" is not configured.`);
  }

  const baseUrl = isLocal ? `http://${host}` : `https://${host}`;

  return {
    d1,
    schoolSlug,
    schoolName: entry.name,
    baseUrl,
  };
}
