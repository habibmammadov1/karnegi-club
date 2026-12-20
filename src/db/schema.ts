// Admin panel cədvəlləri. Hər əmr təkrar işə salına bilər (IF NOT EXISTS).
// Docker standalone build-də src/ olmadığı üçün sxem .sql faylı yox, sətirdir.
export const SCHEMA = /* sql */ `
CREATE TABLE IF NOT EXISTS users (
  id            serial PRIMARY KEY,
  email         text NOT NULL UNIQUE,
  name          text NOT NULL,
  password_hash text NOT NULL,
  role          text NOT NULL DEFAULT 'editor' CHECK (role IN ('admin', 'editor')),
  created_at    timestamptz NOT NULL DEFAULT now()
);

-- token_hash: cookie-dəki tokenin sha256-sı (tokenin özü bazada saxlanılmır)
CREATE TABLE IF NOT EXISTS sessions (
  token_hash text PRIMARY KEY,
  user_id    integer NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  expires_at timestamptz NOT NULL
);

CREATE TABLE IF NOT EXISTS leads (
  id         serial PRIMARY KEY,
  name       text NOT NULL,
  phone      text NOT NULL,
  program    text,
  source     text NOT NULL,
  lang       text NOT NULL DEFAULT 'az',
  status     text NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'called', 'enrolled', 'declined')),
  note       text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS leads_created_idx ON leads (created_at DESC);

-- Saytın redaktə olunan bölmələri: hər bölmə bir JSON sənədi
CREATE TABLE IF NOT EXISTS content (
  key        text PRIMARY KEY,
  data       jsonb NOT NULL,
  updated_at timestamptz NOT NULL DEFAULT now(),
  updated_by integer REFERENCES users(id) ON DELETE SET NULL
);
-- Köhnə xəta: postgres.js ilə JSON iki dəfə kodlanıb mətn kimi yazılırdı. Belə sətirləri obyektə qaytarır.
UPDATE content SET data = (data #>> '{}')::jsonb WHERE jsonb_typeof(data) = 'string';

CREATE TABLE IF NOT EXISTS audit_log (
  id         serial PRIMARY KEY,
  user_id    integer REFERENCES users(id) ON DELETE SET NULL,
  action     text NOT NULL,
  target     text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Sorğu limitləri (login, formalar, çat): hər açar üçün sayğac və sıfırlanma vaxtı
CREATE TABLE IF NOT EXISTS rate_limits (
  key      text PRIMARY KEY,
  n        integer NOT NULL,
  reset_at timestamptz NOT NULL
);
`;
