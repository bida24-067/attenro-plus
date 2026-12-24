-- Control D1 initial schema: school registry & Super Admin Better Auth tables
CREATE TABLE IF NOT EXISTS schools (
  id TEXT PRIMARY KEY NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'disabled')),
  d1_binding TEXT NOT NULL,
  r2_binding TEXT NOT NULL,
  email_sender TEXT NOT NULL,
  logo_key TEXT,
  palette_primary TEXT NOT NULL DEFAULT '#0F2557',
  palette_secondary TEXT NOT NULL DEFAULT '#FABC03',
  palette_surface TEXT NOT NULL DEFAULT '#F8FAFC',
  palette_text_on_primary TEXT NOT NULL DEFAULT '#FFFFFF',
  form_names TEXT NOT NULL DEFAULT '["Form 1","Form 2","Form 3","Form 4"]',
  oauth_config TEXT,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);

CREATE INDEX IF NOT EXISTS schools_slug_idx ON schools (slug);

CREATE TABLE IF NOT EXISTS user (
  id TEXT PRIMARY KEY NOT NULL,
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  email_verified INTEGER NOT NULL DEFAULT 0,
  image TEXT,
  role TEXT NOT NULL DEFAULT 'super_admin' CHECK (role IN ('super_admin')),
  two_factor_enabled INTEGER DEFAULT 0,
  banned INTEGER DEFAULT 0,
  ban_reason TEXT,
  ban_expires INTEGER,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);

CREATE INDEX IF NOT EXISTS control_user_email_idx ON user (email);

CREATE TABLE IF NOT EXISTS session (
  id TEXT PRIMARY KEY NOT NULL,
  expires_at INTEGER NOT NULL,
  token TEXT NOT NULL UNIQUE,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL,
  ip_address TEXT,
  user_agent TEXT,
  user_id TEXT NOT NULL REFERENCES user(id) ON DELETE CASCADE,
  impersonated_by TEXT
);

CREATE INDEX IF NOT EXISTS control_session_token_idx ON session (token);
CREATE INDEX IF NOT EXISTS control_session_user_id_idx ON session (user_id);

CREATE TABLE IF NOT EXISTS account (
  id TEXT PRIMARY KEY NOT NULL,
  account_id TEXT NOT NULL,
  provider_id TEXT NOT NULL,
  user_id TEXT NOT NULL REFERENCES user(id) ON DELETE CASCADE,
  access_token TEXT,
  refresh_token TEXT,
  id_token TEXT,
  access_token_expires_at INTEGER,
  refresh_token_expires_at INTEGER,
  scope TEXT,
  password TEXT,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS verification (
  id TEXT PRIMARY KEY NOT NULL,
  identifier TEXT NOT NULL,
  value TEXT NOT NULL,
  expires_at INTEGER NOT NULL,
  created_at INTEGER,
  updated_at INTEGER
);

CREATE TABLE IF NOT EXISTS two_factor (
  id TEXT PRIMARY KEY NOT NULL,
  secret TEXT NOT NULL,
  backup_codes TEXT NOT NULL,
  verified INTEGER DEFAULT 0,
  failed_verification_count INTEGER DEFAULT 0,
  locked_until INTEGER,
  user_id TEXT NOT NULL REFERENCES user(id) ON DELETE CASCADE
);
