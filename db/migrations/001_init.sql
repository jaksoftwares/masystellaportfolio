-- Stella Arts portfolio: initial schema (PostgreSQL 14+).
-- Money is stored in whole units (KSh and USD). Files are stored outside the
-- database; rows only hold relative paths.

CREATE TABLE IF NOT EXISTS admin_users (
  id            SERIAL PRIMARY KEY,
  email         TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS admin_sessions (
  token_hash TEXT PRIMARY KEY,
  admin_id   INTEGER NOT NULL REFERENCES admin_users(id) ON DELETE CASCADE,
  expires_at TIMESTAMPTZ NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS admin_sessions_expires_idx ON admin_sessions (expires_at);

CREATE TABLE IF NOT EXISTS collections (
  id          SERIAL PRIMARY KEY,
  slug        TEXT NOT NULL UNIQUE,
  title       TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  position    INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS artworks (
  id            SERIAL PRIMARY KEY,
  slug          TEXT NOT NULL UNIQUE,
  title         TEXT NOT NULL,
  description   TEXT NOT NULL DEFAULT '',
  kind          TEXT NOT NULL DEFAULT 'image' CHECK (kind IN ('image', 'video')),
  collection_id INTEGER REFERENCES collections(id) ON DELETE SET NULL,
  medium        TEXT NOT NULL DEFAULT '',
  year          TEXT NOT NULL DEFAULT '',
  dimensions    TEXT NOT NULL DEFAULT '',
  availability  TEXT NOT NULL DEFAULT 'not_for_sale'
                CHECK (availability IN ('available', 'sold', 'commission_only', 'not_for_sale')),
  price_ksh     INTEGER CHECK (price_ksh IS NULL OR price_ksh >= 0),
  price_usd     INTEGER CHECK (price_usd IS NULL OR price_usd >= 0),
  alt_text      TEXT NOT NULL DEFAULT '',
  original_path TEXT NOT NULL,
  width         INTEGER,
  height        INTEGER,
  featured      BOOLEAN NOT NULL DEFAULT false,
  published     BOOLEAN NOT NULL DEFAULT false,
  position      INTEGER NOT NULL DEFAULT 0,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS artworks_public_idx ON artworks (published, position);
CREATE INDEX IF NOT EXISTS artworks_collection_idx ON artworks (collection_id);

CREATE TABLE IF NOT EXISTS services (
  id          SERIAL PRIMARY KEY,
  slug        TEXT NOT NULL UNIQUE,
  title       TEXT NOT NULL,
  summary     TEXT NOT NULL DEFAULT '',
  description TEXT NOT NULL DEFAULT '',
  price_ksh   INTEGER CHECK (price_ksh IS NULL OR price_ksh >= 0),
  price_usd   INTEGER CHECK (price_usd IS NULL OR price_usd >= 0),
  price_note  TEXT NOT NULL DEFAULT '',
  turnaround  TEXT NOT NULL DEFAULT '',
  includes    JSONB NOT NULL DEFAULT '[]'::jsonb,
  active      BOOLEAN NOT NULL DEFAULT true,
  position    INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS testimonials (
  id               SERIAL PRIMARY KEY,
  client_name      TEXT NOT NULL,
  client_role      TEXT NOT NULL DEFAULT '',
  quote            TEXT NOT NULL,
  rating           INTEGER NOT NULL DEFAULT 5 CHECK (rating BETWEEN 1 AND 5),
  -- A testimonial can only be published once the client has agreed to it.
  consent_confirmed BOOLEAN NOT NULL DEFAULT false,
  published        BOOLEAN NOT NULL DEFAULT false,
  position         INTEGER NOT NULL DEFAULT 0,
  created_at       TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT testimonial_publish_needs_consent CHECK (NOT published OR consent_confirmed)
);

CREATE TABLE IF NOT EXISTS inquiries (
  id          SERIAL PRIMARY KEY,
  name        TEXT NOT NULL,
  email       TEXT NOT NULL,
  phone       TEXT NOT NULL DEFAULT '',
  service_id  INTEGER REFERENCES services(id) ON DELETE SET NULL,
  artwork_id  INTEGER REFERENCES artworks(id) ON DELETE SET NULL,
  subject     TEXT NOT NULL,
  budget      TEXT NOT NULL DEFAULT '',
  timeline    TEXT NOT NULL DEFAULT '',
  message     TEXT NOT NULL,
  attachments JSONB NOT NULL DEFAULT '[]'::jsonb,
  status      TEXT NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'read', 'replied', 'archived')),
  ip_hash     TEXT NOT NULL DEFAULT '',
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS inquiries_status_idx ON inquiries (status, created_at DESC);

CREATE TABLE IF NOT EXISTS inquiry_messages (
  id          SERIAL PRIMARY KEY,
  inquiry_id  INTEGER NOT NULL REFERENCES inquiries(id) ON DELETE CASCADE,
  direction   TEXT NOT NULL CHECK (direction IN ('in', 'out')),
  subject     TEXT NOT NULL DEFAULT '',
  body        TEXT NOT NULL,
  provider_id TEXT NOT NULL DEFAULT '',
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS inquiry_messages_inquiry_idx ON inquiry_messages (inquiry_id, created_at);

CREATE TABLE IF NOT EXISTS site_settings (
  key        TEXT PRIMARY KEY,
  value      TEXT NOT NULL DEFAULT '',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS schema_migrations (
  name       TEXT PRIMARY KEY,
  applied_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
