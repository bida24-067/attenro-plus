-- Add Better Auth 2FA and multi-role / head_teacher support
ALTER TABLE user ADD COLUMN roles TEXT NOT NULL DEFAULT '["student"]';
ALTER TABLE user ADD COLUMN two_factor_enabled INTEGER DEFAULT 0;
ALTER TABLE session ADD COLUMN active_role TEXT;

CREATE TABLE IF NOT EXISTS two_factor (
  id TEXT PRIMARY KEY NOT NULL,
  secret TEXT NOT NULL,
  backup_codes TEXT NOT NULL,
  user_id TEXT NOT NULL REFERENCES user(id) ON DELETE CASCADE
);
