import { describe, it, expect, vi } from 'vitest';
import { NextRequest } from 'next/server';
import {
  extractSubdomainSlug,
  resolveHostTarget,
  resolveSchoolTenant,
  TenantBindingError,
  TenantNotFoundError,
} from './tenant';
import { createAuth } from './better-auth';
import { parseUserRoles, resolveActiveRole } from './auth-guard';
import { middleware } from '../middleware';

function makeMockD1(rowsBySlug: Record<string, Record<string, unknown> | null> = {}): D1Database {
  return {
    prepare: (_query: string) => {
      let boundSlug = '';
      const stmt = {
        bind: (...values: unknown[]) => {
          boundSlug = String(values[0] ?? '');
          return stmt;
        },
        raw: async () => {
          const row = rowsBySlug[boundSlug];
          return row ? [Object.values(row)] : [];
        },
        first: async <T = unknown>() => (rowsBySlug[boundSlug] ?? null) as T | null,
        all: async <T = unknown>() => {
          const row = rowsBySlug[boundSlug];
          return { results: row ? [row as T] : [] };
        },
        run: async () => ({ success: true }),
      } as unknown as D1PreparedStatement;
      return stmt;
    },
    batch: async () => [],
    exec: async () => ({}),
  };
}

function makeControlEnv() {
  const now = Math.floor(Date.now() / 1000);
  const controlD1 = makeMockD1({
    gis: {
      id: 'school-gis',
      slug: 'gis',
      name: 'Gaborone International School',
      status: 'active',
      d1_binding: 'DB_GIS',
      r2_binding: 'R2_GIS',
      email_sender: 'noreply@gis.attenro.com',
      logo_key: null,
      palette_primary: '#0F2557',
      palette_secondary: '#FABC03',
      palette_surface: '#F8FAFC',
      palette_text_on_primary: '#FFFFFF',
      form_names: '["Form 1","Form 2","Form 3","Form 4"]',
      oauth_config: null,
      created_at: now,
      updated_at: now,
    },
    oakridge: {
      id: 'school-oak',
      slug: 'oakridge',
      name: 'Oakridge Academy',
      status: 'active',
      d1_binding: 'DB_OAKRIDGE',
      r2_binding: 'R2_OAKRIDGE',
      email_sender: 'noreply@oakridge.attenro.com',
      logo_key: null,
      palette_primary: '#14532D',
      palette_secondary: '#F59E0B',
      palette_surface: '#F8FAFC',
      palette_text_on_primary: '#FFFFFF',
      form_names: '["Year 7","Year 8","Year 9"]',
      oauth_config: null,
      created_at: now,
      updated_at: now,
    },
    suspended: {
      id: 'school-susp',
      slug: 'suspended',
      name: 'Suspended School',
      status: 'disabled',
      d1_binding: 'DB_SUSPENDED',
      r2_binding: 'R2_SUSPENDED',
      email_sender: 'noreply@suspended.attenro.com',
      logo_key: null,
      palette_primary: '#1E293B',
      palette_secondary: '#E22D35',
      palette_surface: '#F8FAFC',
      palette_text_on_primary: '#FFFFFF',
      form_names: '[]',
      oauth_config: null,
      created_at: now,
      updated_at: now,
    },
  });

  const dbGis = makeMockD1();
  const dbOakridge = makeMockD1();

  const env: CloudflareEnv = {
    DB_CONTROL: controlD1,
    DB_GIS: dbGis,
    DB_OAKRIDGE: dbOakridge,
    ROOT_DOMAIN: 'attenro.com',
    AWS_ACCESS_KEY_ID: 'test-key',
    AWS_SECRET_ACCESS_KEY: 'test-secret',
    BETTER_AUTH_SECRET: 'fallback-secret-at-least-32-chars-long',
    BETTER_AUTH_SECRET_GIS: 'gis-secret-at-least-32-characters-long',
    BETTER_AUTH_SECRET_OAKRIDGE: 'oakridge-secret-at-least-32-chars-long',
    SUPER_ADMIN_AUTH_SECRET: 'super-admin-secret-at-least-32-chars',
  };

  return { env, dbGis, dbOakridge, controlD1 };
}

describe('Hostname-only tenant isolation', () => {
  it('extracts subdomain from attenro.com and .localhost only', () => {
    expect(extractSubdomainSlug('gis.attenro.com', 'attenro.com')).toBe('gis');
    expect(extractSubdomainSlug('oakridge.localhost:3000', 'attenro.com')).toBe('oakridge');
    expect(extractSubdomainSlug('admin.attenro.com', 'attenro.com')).toBe('admin');
    expect(extractSubdomainSlug('attenro.com', 'attenro.com')).toBeNull();
    expect(extractSubdomainSlug('localhost:3000', 'attenro.com')).toBeNull();
    expect(extractSubdomainSlug('a.b.attenro.com', 'attenro.com')).toBeNull();
  });

  it('resolves distinct D1 bindings and secrets per school', async () => {
    const { env, dbGis, dbOakridge } = makeControlEnv();

    const gis = await resolveSchoolTenant(env, 'gis.attenro.com');
    const oak = await resolveSchoolTenant(env, 'oakridge.attenro.com');

    expect(gis.schoolSlug).toBe('gis');
    expect(gis.d1).toBe(dbGis);
    expect(gis.authSecret).toBe('gis-secret-at-least-32-characters-long');

    expect(oak.schoolSlug).toBe('oakridge');
    expect(oak.d1).toBe(dbOakridge);
    expect(oak.authSecret).toBe('oakridge-secret-at-least-32-chars-long');
    expect(gis.d1).not.toBe(oak.d1);
  });

  it('rejects unknown, bare, or disabled hosts with 404 TenantNotFoundError', async () => {
    const { env } = makeControlEnv();

    await expect(resolveSchoolTenant(env, 'unknown.attenro.com')).rejects.toBeInstanceOf(
      TenantNotFoundError
    );
    await expect(resolveSchoolTenant(env, 'suspended.attenro.com')).rejects.toBeInstanceOf(
      TenantNotFoundError
    );
    await expect(resolveSchoolTenant(env, 'attenro.com')).rejects.toBeInstanceOf(
      TenantNotFoundError
    );
    await expect(resolveSchoolTenant(env, 'admin.attenro.com')).rejects.toBeInstanceOf(
      TenantNotFoundError
    );
  });

  it('routes admin.attenro.com to super_admin via resolveHostTarget', async () => {
    const { env, controlD1 } = makeControlEnv();
    const target = await resolveHostTarget(env, 'admin.attenro.com');
    expect(target.kind).toBe('super_admin');
    expect(target.d1).toBe(controlD1);
  });

  it('throws TenantBindingError instead of falling back when school D1 binding is missing', async () => {
    const { env } = makeControlEnv();
    delete env.DB_OAKRIDGE;

    await expect(resolveSchoolTenant(env, 'oakridge.attenro.com')).rejects.toBeInstanceOf(
      TenantBindingError
    );
  });
});

describe('createAuth per-school isolation', () => {
  it('binds each Better Auth instance to its school baseURL and disables public signup & cross-subdomain cookies', async () => {
    const { env } = makeControlEnv();
    const gis = await resolveSchoolTenant(env, 'gis.attenro.com');
    const oak = await resolveSchoolTenant(env, 'oakridge.attenro.com');

    const gisAuth = createAuth(gis, env);
    const oakAuth = createAuth(oak, env);

    expect(gisAuth.options.baseURL).toBe('https://gis.attenro.com');
    expect(oakAuth.options.baseURL).toBe('https://oakridge.attenro.com');
    expect(gisAuth.options.emailAndPassword?.disableSignUp).toBe(true);
    expect(gisAuth.options.advanced?.crossSubDomainCookies?.enabled).toBe(false);
  });
});

describe('Middleware & role guards', () => {
  it('returns 404 from middleware when host has no subdomain', () => {
    const req = new NextRequest('https://attenro.com/admin', {
      headers: { host: 'attenro.com' },
    });
    const res = middleware(req);
    expect(res.status).toBe(404);
  });

  it('allows valid school subdomain through middleware', () => {
    const req = new NextRequest('https://gis.attenro.com/login', {
      headers: { host: 'gis.attenro.com' },
    });
    const res = middleware(req);
    expect(res.status).toBe(200);
  });

  it('prevents privilege escalation when resolving activeRole', () => {
    const roles = parseUserRoles('["teacher","parent"]', 'teacher');
    expect(resolveActiveRole(roles, 'teacher', 'parent')).toBe('parent');
    expect(resolveActiveRole(roles, 'teacher', 'admin')).toBe('teacher');
  });
});
