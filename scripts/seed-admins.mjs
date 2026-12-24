#!/usr/bin/env node
/**
 * Bootstrap Better Auth accounts (1 Super Admin + 1 GIS Admin) into D1.
 *
 * Usage:
 *   node scripts/seed-admins.mjs [--local] [--remote]
 *     [--super-email owner@attenro.com] [--super-password <pw>]
 *     [--gis-email admin@gis.attenro.com] [--gis-password <pw>]
 */

import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { hashPassword } from 'better-auth/crypto';

const ROOT_DIR = path.resolve(import.meta.dirname, '..');
const SCHOOL_DIR = path.join(ROOT_DIR, 'apps', 'school');

function parseArgs(argv) {
  const args = {};
  for (let i = 0; i < argv.length; i += 1) {
    const token = argv[i];
    if (!token.startsWith('--')) continue;
    const key = token.slice(2);
    const next = argv[i + 1];
    if (!next || next.startsWith('--')) {
      args[key] = true;
    } else {
      args[key] = next;
      i += 1;
    }
  }
  return args;
}

function sqlEscape(val) {
  return String(val).replace(/'/g, "''");
}

function runWrangler(cmdArgs) {
  const finalArgs = cmdArgs.includes('--remote') && !cmdArgs.includes('-y')
    ? [...cmdArgs, '-y']
    : cmdArgs;
  execFileSync('npx', ['wrangler', ...finalArgs], {
    cwd: SCHOOL_DIR,
    stdio: 'inherit',
  });
}

function ensureDevVars() {
  const devVarsPath = path.join(SCHOOL_DIR, '.dev.vars');
  if (fs.existsSync(devVarsPath)) return;
  const authSecret = crypto.randomBytes(32).toString('hex');
  const superSecret = crypto.randomBytes(32).toString('hex');
  const cronSecret = crypto.randomBytes(24).toString('hex');
  fs.writeFileSync(
    devVarsPath,
    `BETTER_AUTH_SECRET=${authSecret}\nSUPER_ADMIN_AUTH_SECRET=${superSecret}\nCRON_SECRET=${cronSecret}\n`,
    'utf8'
  );
  console.log(`Created ${devVarsPath}`);
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  const useLocal = Boolean(args.local) || !args.remote;
  const useRemote = Boolean(args.remote);

  const superEmail = (typeof args['super-email'] === 'string' ? args['super-email'] : 'owner@attenro.com').trim().toLowerCase();
  const superPassword = typeof args['super-password'] === 'string'
    ? args['super-password']
    : `AttenroSuper!${crypto.randomBytes(4).toString('hex')}`;

  const gisEmail = (typeof args['gis-email'] === 'string' ? args['gis-email'] : 'admin@gis.attenro.com').trim().toLowerCase();
  const gisPassword = typeof args['gis-password'] === 'string'
    ? args['gis-password']
    : `GisAdmin!${crypto.randomBytes(4).toString('hex')}`;

  ensureDevVars();

  const [superHash, gisHash] = await Promise.all([
    hashPassword(superPassword),
    hashPassword(gisPassword),
  ]);

  const superUserId = 'super-admin-001';
  const superAccountId = 'super-admin-cred-001';
  const superSql = `
INSERT INTO user (id, name, email, email_verified, role, two_factor_enabled, banned, created_at, updated_at)
VALUES ('${superUserId}', 'Attenro Super Admin', '${sqlEscape(superEmail)}', 1, 'super_admin', 0, 0, unixepoch(), unixepoch())
ON CONFLICT(email) DO UPDATE SET name = excluded.name, updated_at = unixepoch();
INSERT INTO account (id, account_id, provider_id, user_id, password, created_at, updated_at)
VALUES ('${superAccountId}', '${superUserId}', 'credential', '${superUserId}', '${sqlEscape(superHash)}', unixepoch(), unixepoch())
ON CONFLICT(id) DO UPDATE SET password = excluded.password, updated_at = unixepoch();
`.trim();

  const gisUserId = 'gis-admin-001';
  const gisAccountId = 'gis-admin-cred-001';
  const gisSql = `
INSERT INTO user (id, name, email, email_verified, role, roles, email_status, must_change_password, two_factor_enabled, banned, created_at, updated_at)
VALUES ('${gisUserId}', 'GIS Administrator', '${sqlEscape(gisEmail)}', 1, 'admin', '["admin"]', 'valid', 0, 0, 0, unixepoch(), unixepoch())
ON CONFLICT(email) DO UPDATE SET name = excluded.name, role = 'admin', roles = '["admin"]', updated_at = unixepoch();
INSERT INTO account (id, account_id, provider_id, user_id, password, created_at, updated_at)
VALUES ('${gisAccountId}', '${gisUserId}', 'credential', '${gisUserId}', '${sqlEscape(gisHash)}', unixepoch(), unixepoch())
ON CONFLICT(id) DO UPDATE SET password = excluded.password, updated_at = unixepoch();
`.trim();

  const targets = [];
  if (useLocal) targets.push('--local');
  if (useRemote) targets.push('--remote');

  for (const target of targets) {
    console.log(`\n=== Seeding ${target} D1 databases ===`);
    if (target === '--local') {
      const localD1Dir = path.join(SCHOOL_DIR, '.wrangler', 'state', 'v3', 'd1');
      fs.rmSync(localD1Dir, { recursive: true, force: true });
      runWrangler(['d1', 'execute', 'attenro-control', '--local', '--file', 'drizzle-control/0000_control_init.sql']);
      runWrangler(['d1', 'execute', 'attenro-control', '--local', '--file', 'drizzle-control/0001_seed_demo_schools.sql']);
    }

    const drizzleFiles = fs.readdirSync(path.join(SCHOOL_DIR, 'drizzle')).filter((f) => f.endsWith('.sql')).sort();
    for (const d of drizzleFiles) {
      runWrangler(['d1', 'execute', 'attenro-gis-demo', target, '--file', path.join('drizzle', d)]);
    }

    const migrations = fs.readdirSync(path.join(SCHOOL_DIR, 'db', 'migrations')).filter((f) => f.endsWith('.sql')).sort();
    if (target === '--local') {
      for (const m of migrations) {
        runWrangler(['d1', 'execute', 'attenro-gis-demo', target, '--file', path.join('db', 'migrations', m)]);
      }
    } else {
      for (const m of ['0004_better_auth_2fa_roles.sql', '0005_delayed_absence_emails.sql']) {
        runWrangler(['d1', 'execute', 'attenro-gis-demo', target, '--file', path.join('db', 'migrations', m)]);
      }
    }

    runWrangler(['d1', 'execute', 'attenro-control', target, '--command', superSql]);
    runWrangler(['d1', 'execute', 'attenro-gis-demo', target, '--command', gisSql]);
  }

  console.log('\n=== Better Auth Admin Accounts Ready ===');
  console.log(`Super Admin (http://admin.localhost:3000): ${superEmail} / ${superPassword}`);
  console.log(`GIS Admin   (http://gis.localhost:3000):   ${gisEmail} / ${gisPassword}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
