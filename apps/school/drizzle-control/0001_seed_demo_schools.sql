-- Seed two demo schools in Control D1 for local development and demo
INSERT OR IGNORE INTO schools (
  id, slug, name, status, d1_binding, r2_binding, email_sender,
  logo_key, palette_primary, palette_secondary, palette_surface, palette_text_on_primary,
  form_names, oauth_config, created_at, updated_at
) VALUES
(
  'school-gis',
  'gis',
  'Gaborone International School',
  'active',
  'DB_GIS',
  'R2_GIS',
  'noreply@gis.attenro.com',
  NULL,
  '#0F2557',
  '#FABC03',
  '#FBFBFB',
  '#FFFFFF',
  '["Form 1","Form 2","Form 3","Form 4"]',
  NULL,
  unixepoch(),
  unixepoch()
),
(
  'school-oakridge',
  'oakridge',
  'Oakridge Academy',
  'active',
  'DB_OAKRIDGE',
  'R2_OAKRIDGE',
  'noreply@oakridge.attenro.com',
  NULL,
  '#14532D',
  '#F59E0B',
  '#F8FAFC',
  '#FFFFFF',
  '["Year 7","Year 8","Year 9","Year 10"]',
  NULL,
  unixepoch(),
  unixepoch()
);
