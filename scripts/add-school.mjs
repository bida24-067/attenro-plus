#!/usr/bin/env node
/**
 * Phase 5: Provision a new school tenant with zero code edits.
 *
 * Usage:
 *   npm run add-school -- --slug maruapula --name "Maru-a-Pula School" \
 *     [--primary "#7F1D1D"] [--secondary "#FBBF24"] [--forms "Form 1,Form 2,Form 3,Form 4"] \
 *     [--remote] [--deploy] [--dry-run]
 */

import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';

const ROOT_DIR = path.resolve(import.meta.dirname, '..');
const SCHOOL_DIR = path.join(ROOT_DIR, 'apps', 'school');
const WRANGLER_PATH = path.join(SCHOOL_DIR, 'wrangler.jsonc');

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

function runWrangler(cmdArgs, { dryRun = false, input } = {}) {
  const printable = `npx wrangler ${cmdArgs.join(' ')}`;
  if (dryRun) {
    console.log(`[dry-run] ${printable}`);
    return '';
  }
  console.log(`> ${printable}`);
  return execFileSync('npx', ['wrangler', ...cmdArgs], {
    cwd: SCHOOL_DIR,
    encoding: 'utf8',
    input,
    stdio: input ? ['pipe', 'pipe', 'inherit'] : ['inherit', 'pipe', 'inherit'],
  });
}

function extractDatabaseId(output, slug) {
  const jsonMatch = output.match(/"database_id"\s*:\s*"([0-9a-f-]+)"/i);
  if (jsonMatch) return jsonMatch[1];
  const uuidMatch = output.match(/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i);
  if (uuidMatch) return uuidMatch[0];
  return `local-${slug}-${crypto.randomUUID().slice(0, 8)}`;
}

function sqlEscape(val) {
  return String(val).replace(/'/g, "''");
}

function main() {
  const args = parseArgs(process.argv.slice(2));
  const rawSlug = typeof args.slug === 'string' ? args.slug.trim().toLowerCase() : '';
  const name = typeof args.name === 'string' ? args.name.trim() : '';

  if (!rawSlug || !/^[a-z0-9-]+$/.test(rawSlug) || rawSlug === 'admin' || rawSlug === 'www') {
    console.error('Error: --slug must be lowercase alphanumeric/hyphens and not "admin" or "www".');
    process.exit(1);
  }
  if (!name) {
    console.error('Error: --name "<School Name>" is required.');
    process.exit(1);
  }

  const dryRun = Boolean(args['dry-run']);
  const remote = Boolean(args.remote);
  const deploy = Boolean(args.deploy);
  const primary = typeof args.primary === 'string' ? args.primary : '#0F2557';
  const secondary = typeof args.secondary === 'string' ? args.secondary : '#FABC03';
  const surface = typeof args.surface === 'string' ? args.surface : '#F8FAFC';
  const textOnPrimary = typeof args['text-on-primary'] === 'string' ? args['text-on-primary'] : '#FFFFFF';
  const formsRaw = typeof args.forms === 'string' ? args.forms : 'Form 1,Form 2,Form 3,Form 4';
  const formNames = formsRaw.split(',').map((s) => s.trim()).filter(Boolean);

  const upperSlug = rawSlug.toUpperCase().replace(/-/g, '_');
  const d1Binding = `DB_${upperSlug}`;
  const r2Binding = `R2_${upperSlug}`;
  const d1Name = `attenro-${rawSlug}`;
  const r2Name = `attenro-${rawSlug}-files`;
  const secretName = `BETTER_AUTH_SECRET_${upperSlug}`;
  const secretValue = crypto.randomBytes(32).toString('hex');
  const emailSender = `noreply@${rawSlug}.attenro.com`;

  // 1. Create D1 database
  const d1Out = runWrangler(['d1', 'create', d1Name], { dryRun });
  const databaseId = dryRun ? `dry-run-id-${rawSlug}` : extractDatabaseId(d1Out, rawSlug);

  // 2. Create R2 bucket
  runWrangler(['r2', 'bucket', 'create', r2Name], { dryRun });

  // 3. Add bindings to apps/school/wrangler.jsonc
  const wranglerRaw = fs.readFileSync(WRANGLER_PATH, 'utf8');
  const wranglerJson = JSON.parse(wranglerRaw);

  if (!wranglerJson.d1_databases.some((d) => d.binding === d1Binding)) {
    wranglerJson.d1_databases.push({
      binding: d1Binding,
      database_name: d1Name,
      database_id: databaseId,
      migrations_dir: 'db/migrations',
    });
  }
  if (!wranglerJson.r2_buckets.some((b) => b.binding === r2Binding)) {
    wranglerJson.r2_buckets.push({
      binding: r2Binding,
      bucket_name: r2Name,
    });
  }

  if (dryRun) {
    console.log(`[dry-run] Would update ${WRANGLER_PATH} with ${d1Binding} (${databaseId}) and ${r2Binding}`);
  } else {
    fs.writeFileSync(WRANGLER_PATH, `${JSON.stringify(wranglerJson, null, '\t')}\n`, 'utf8');
    console.log(`Updated ${WRANGLER_PATH} with ${d1Binding} and ${r2Binding}.`);
  }

  // 4. Set per-school Better Auth secret
  runWrangler(['secret', 'put', secretName], { dryRun, input: `${secretValue}\n` });

  // 5. Run Better Auth Drizzle migrations first, then school D1 migrations
  const targetFlag = remote ? '--remote' : '--local';
  const drizzleFiles = fs
    .readdirSync(path.join(SCHOOL_DIR, 'drizzle'))
    .filter((f) => f.endsWith('.sql'))
    .sort();

  for (const file of drizzleFiles) {
    runWrangler(
      ['d1', 'execute', d1Name, targetFlag, '--file', path.join('drizzle', file)],
      { dryRun }
    );
  }

  const migrationFiles = fs
    .readdirSync(path.join(SCHOOL_DIR, 'db', 'migrations'))
    .filter((f) => f.endsWith('.sql'))
    .sort();

  for (const file of migrationFiles) {
    runWrangler(
      ['d1', 'execute', d1Name, targetFlag, '--file', path.join('db', 'migrations', file)],
      { dryRun }
    );
  }

  // 6. Register school in DB_CONTROL
  const insertSql = `INSERT INTO schools (id, slug, name, status, d1_binding, r2_binding, email_sender, logo_key, palette_primary, palette_secondary, palette_surface, palette_text_on_primary, form_names, oauth_config, created_at, updated_at) VALUES ('school-${sqlEscape(rawSlug)}', '${sqlEscape(rawSlug)}', '${sqlEscape(name)}', 'active', '${sqlEscape(d1Binding)}', '${sqlEscape(r2Binding)}', '${sqlEscape(emailSender)}', NULL, '${sqlEscape(primary)}', '${sqlEscape(secondary)}', '${sqlEscape(surface)}', '${sqlEscape(textOnPrimary)}', '${sqlEscape(JSON.stringify(formNames))}', NULL, unixepoch(), unixepoch()) ON CONFLICT(slug) DO UPDATE SET name = excluded.name, status = 'active', d1_binding = excluded.d1_binding, r2_binding = excluded.r2_binding, updated_at = unixepoch();`;

  runWrangler(['d1', 'execute', 'attenro-control', targetFlag, '--command', insertSql], { dryRun });

  // 7. Optional deploy
  if (deploy) {
    if (dryRun) {
      console.log('[dry-run] npm run cf:deploy --workspace=apps/school');
    } else {
      execFileSync('npm', ['run', 'cf:deploy', '--workspace=apps/school'], {
        cwd: ROOT_DIR,
        stdio: 'inherit',
      });
    }
  }

  console.log(`\nSchool "${name}" (${rawSlug}) provisioned successfully.`);
}

main();
