export interface SchoolTenant {
  d1: D1Database;
  schoolSlug: string;
  schoolName: string;
  baseUrl: string;
  timezone: string;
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
  maruapula: { binding: 'DB_DEFAULT', name: 'Maru-a-Pula School (Demo)' },
  default: { binding: 'DB_DEFAULT', name: 'Attenro+ Demo Academy' },
  app: { binding: 'DB_DEFAULT', name: 'Attenro+ Demo Academy' },
};

export function resolveSchoolSlug(host: string, rootDomain = 'attenro.com'): string {
  const cleanHost = host.split(':')[0].toLowerCase();
  const root = rootDomain.toLowerCase();

  if (cleanHost === root || cleanHost === `www.${root}`) {
    return 'marketing';
  }
  if (cleanHost.endsWith(`.${root}`)) {
    return cleanHost.slice(0, -(root.length + 1));
  }
  if (cleanHost.endsWith('.localhost')) {
    return cleanHost.slice(0, -'.localhost'.length);
  }
  return 'default';
}

export function resolveSchoolTenant(env: CloudflareEnv, host: string): SchoolTenant {
  const rootDomain = (env.ROOT_DOMAIN || 'attenro.com').toLowerCase();
  const cleanHost = host.split(':')[0].toLowerCase();
  const isLocal =
    cleanHost === 'localhost' || cleanHost === '127.0.0.1' || cleanHost.endsWith('.localhost');

  const rawSlug = resolveSchoolSlug(host, rootDomain);
  const schoolSlug = rawSlug === 'marketing' ? 'default' : rawSlug;

  const entry = SCHOOL_DIRECTORY[schoolSlug];
  if (!entry) {
    throw new TenantNotFoundError(schoolSlug);
  }

  const d1 = (env[entry.binding] ?? env.DB_DEFAULT) as D1Database | undefined;
  if (!d1) {
    throw new Error(`D1 database binding "${String(entry.binding)}" is not configured.`);
  }

  return {
    d1,
    schoolSlug,
    schoolName: entry.name,
    baseUrl: isLocal ? `http://${host}` : `https://${host}`,
    timezone: env.DEFAULT_TIMEZONE || 'Africa/Gaborone',
  };
}
