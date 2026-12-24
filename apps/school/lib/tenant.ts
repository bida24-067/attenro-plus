import { eq } from 'drizzle-orm';
import { drizzle } from 'drizzle-orm/d1';
import * as controlSchema from '@/db/control-schema';

export interface SchoolPalette {
  primary: string;
  secondary: string;
  surface: string;
  textOnPrimary: string;
}

export interface SchoolConfig {
  id: string;
  slug: string;
  name: string;
  status: 'active' | 'disabled';
  d1Binding: string;
  r2Binding: string;
  emailSender: string;
  logoKey: string | null;
  palette: SchoolPalette;
  formNames: string[];
  oauthConfig: {
    google?: { clientId: string; clientSecret: string };
    microsoft?: { clientId: string; clientSecret: string; tenantId?: string };
  } | null;
}

export interface SchoolTenant {
  kind: 'school';
  school: SchoolConfig;
  d1: D1Database;
  r2: R2Bucket | undefined;
  schoolSlug: string;
  schoolName: string;
  baseUrl: string;
  authSecret: string;
}

export interface SuperAdminTenant {
  kind: 'super_admin';
  d1: D1Database;
  r2: R2Bucket | undefined;
  baseUrl: string;
  authSecret: string;
}

export type HostTarget = SchoolTenant | SuperAdminTenant;

export class TenantNotFoundError extends Error {
  status = 404;
  constructor(slug: string) {
    super(`Unknown or disabled school tenant: ${slug}`);
    this.name = 'TenantNotFoundError';
  }
}

export class TenantBindingError extends Error {
  status = 500;
  constructor(message: string) {
    super(message);
    this.name = 'TenantBindingError';
  }
}

/**
 * Extract the subdomain slug strictly from the HTTP Host header.
 * Never reads query parameters, request body, or custom headers.
 */
export function extractSubdomainSlug(host: string, rootDomain = 'attenro.com'): string | null {
  const cleanHost = host.split(':')[0].trim().toLowerCase();
  const cleanRoot = rootDomain.trim().toLowerCase();

  if (!cleanHost) return null;

  if (cleanHost.endsWith(`.${cleanRoot}`)) {
    const slug = cleanHost.slice(0, -(cleanRoot.length + 1));
    return slug && !slug.includes('.') ? slug : null;
  }

  if (cleanHost.endsWith('.localhost')) {
    const slug = cleanHost.slice(0, -'.localhost'.length);
    return slug && !slug.includes('.') ? slug : null;
  }

  return null;
}

function resolveSchoolSecret(env: CloudflareEnv, slug: string): string {
  const envKey = `BETTER_AUTH_SECRET_${slug.toUpperCase().replace(/[^A-Z0-9]/g, '_')}`;
  const schoolSpecific = env[envKey];
  if (typeof schoolSpecific === 'string' && schoolSpecific.length > 0) {
    return schoolSpecific;
  }
  if (!env.BETTER_AUTH_SECRET) {
    throw new TenantBindingError(`Missing auth secret for school "${slug}".`);
  }
  return env.BETTER_AUTH_SECRET;
}

function parseJsonSafe<T>(raw: string | null | undefined, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

/**
 * Resolve either the Super Admin portal (`admin.<domain>`) or an active school
 * from the request Host header via Control D1 (`DB_CONTROL`).
 * Throws TenantNotFoundError (404) for unknown, bare, or disabled hosts.
 */
export async function resolveHostTarget(env: CloudflareEnv, host: string): Promise<HostTarget> {
  const cleanHost = host.split(':')[0].trim().toLowerCase();
  const rootDomain = (env.ROOT_DOMAIN || 'attenro.com').toLowerCase();
  const isLocal = cleanHost === 'localhost' || cleanHost === '127.0.0.1' || cleanHost.endsWith('.localhost');
  const baseUrl = isLocal ? `http://${host}` : `https://${host}`;

  const slug = extractSubdomainSlug(host, rootDomain);
  if (!slug) {
    throw new TenantNotFoundError(cleanHost || 'empty');
  }

  if (!env.DB_CONTROL) {
    throw new TenantBindingError('Control D1 binding "DB_CONTROL" is not configured.');
  }

  if (slug === 'admin') {
    const authSecret = env.SUPER_ADMIN_AUTH_SECRET || env.BETTER_AUTH_SECRET;
    if (!authSecret) {
      throw new TenantBindingError('Missing SUPER_ADMIN_AUTH_SECRET / BETTER_AUTH_SECRET.');
    }
    return {
      kind: 'super_admin',
      d1: env.DB_CONTROL,
      r2: env.R2_CONTROL,
      baseUrl,
      authSecret,
    };
  }

  const controlDb = drizzle(env.DB_CONTROL, { schema: controlSchema });
  const row = await controlDb
    .select()
    .from(controlSchema.schools)
    .where(eq(controlSchema.schools.slug, slug))
    .get();

  if (!row || row.status !== 'active') {
    throw new TenantNotFoundError(slug);
  }

  const d1 = env[row.d1Binding] as D1Database | undefined;
  if (!d1 || typeof d1.prepare !== 'function') {
    throw new TenantBindingError(
      `D1 database binding "${row.d1Binding}" for school "${slug}" is not configured.`
    );
  }

  const r2 = env[row.r2Binding] as R2Bucket | undefined;
  const authSecret = resolveSchoolSecret(env, slug);

  const school: SchoolConfig = {
    id: row.id,
    slug: row.slug,
    name: row.name,
    status: row.status,
    d1Binding: row.d1Binding,
    r2Binding: row.r2Binding,
    emailSender: row.emailSender,
    logoKey: row.logoKey ?? null,
    palette: {
      primary: row.palettePrimary,
      secondary: row.paletteSecondary,
      surface: row.paletteSurface,
      textOnPrimary: row.paletteTextOnPrimary,
    },
    formNames: parseJsonSafe<string[]>(row.formNames, ['Form 1', 'Form 2', 'Form 3', 'Form 4']),
    oauthConfig: parseJsonSafe<SchoolConfig['oauthConfig']>(row.oauthConfig, null),
  };

  return {
    kind: 'school',
    school,
    d1,
    r2,
    schoolSlug: school.slug,
    schoolName: school.name,
    baseUrl,
    authSecret,
  };
}

/**
 * Resolve a school tenant strictly (rejects `admin` subdomain with 404).
 */
export async function resolveSchoolTenant(env: CloudflareEnv, host: string): Promise<SchoolTenant> {
  const target = await resolveHostTarget(env, host);
  if (target.kind !== 'school') {
    throw new TenantNotFoundError('admin');
  }
  return target;
}
