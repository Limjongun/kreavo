CREATE TABLE users (
  id TEXT PRIMARY KEY NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('ACTIVE', 'SUSPENDED')),
  created_at INTEGER NOT NULL DEFAULT (unixepoch())
) STRICT;

CREATE TABLE stores (
  id TEXT PRIMARY KEY NOT NULL,
  owner_user_id TEXT NOT NULL UNIQUE REFERENCES users(id),
  slug TEXT NOT NULL UNIQUE CHECK (
    length(slug) BETWEEN 3 AND 48 AND slug NOT GLOB '*[^a-z0-9-]*'
    AND substr(slug, 1, 1) GLOB '[a-z0-9]' AND substr(slug, -1, 1) GLOB '[a-z0-9]'
  ),
  status TEXT NOT NULL CHECK (status IN ('DRAFT', 'LIVE', 'PAUSED', 'SUSPENDED', 'CLOSED')),
  published_revision_id TEXT,
  timezone TEXT NOT NULL DEFAULT 'Asia/Jakarta',
  created_at INTEGER NOT NULL DEFAULT (unixepoch()),
  CHECK (status <> 'LIVE' OR published_revision_id IS NOT NULL),
  FOREIGN KEY (id, published_revision_id) REFERENCES store_revisions(store_id, id)
) STRICT;

CREATE TABLE store_members (
  store_id TEXT NOT NULL REFERENCES stores(id),
  user_id TEXT NOT NULL REFERENCES users(id),
  role TEXT NOT NULL CHECK (role IN ('OWNER', 'MEMBER')),
  PRIMARY KEY (store_id, user_id)
) STRICT;

CREATE UNIQUE INDEX store_owner_membership ON store_members(store_id) WHERE role = 'OWNER';

CREATE TABLE store_revisions (
  id TEXT PRIMARY KEY NOT NULL,
  store_id TEXT NOT NULL REFERENCES stores(id),
  revision_no INTEGER NOT NULL CHECK (revision_no > 0),
  name TEXT NOT NULL CHECK (length(trim(name)) BETWEEN 1 AND 100),
  config_json TEXT NOT NULL CHECK (
    length(CAST(config_json AS BLOB)) <= 65536 AND json_valid(config_json)
  ),
  created_at INTEGER NOT NULL DEFAULT (unixepoch()),
  UNIQUE (store_id, id),
  UNIQUE (store_id, revision_no)
) STRICT;

CREATE TABLE store_drafts (
  store_id TEXT PRIMARY KEY NOT NULL REFERENCES stores(id),
  revision_no INTEGER NOT NULL CHECK (revision_no > 0),
  config_json TEXT NOT NULL CHECK (
    length(CAST(config_json AS BLOB)) <= 65536 AND json_valid(config_json)
  ),
  updated_at INTEGER NOT NULL DEFAULT (unixepoch())
) STRICT;

CREATE TABLE offers (
  id TEXT PRIMARY KEY NOT NULL,
  store_id TEXT NOT NULL REFERENCES stores(id),
  slug TEXT NOT NULL CHECK (
    length(slug) BETWEEN 3 AND 80 AND slug NOT GLOB '*[^a-z0-9-]*'
    AND substr(slug, 1, 1) GLOB '[a-z0-9]' AND substr(slug, -1, 1) GLOB '[a-z0-9]'
  ),
  name TEXT NOT NULL CHECK (length(trim(name)) BETWEEN 1 AND 120),
  description TEXT NOT NULL CHECK (length(trim(description)) BETWEEN 1 AND 500),
  type TEXT NOT NULL CHECK (type IN ('DIGITAL', 'FIXED_SERVICE', 'CUSTOM_SERVICE')),
  status TEXT NOT NULL CHECK (status IN ('DRAFT', 'PUBLISHED', 'PAUSED', 'ARCHIVED')),
  price_idr INTEGER CHECK (price_idr BETWEEN 0 AND 9007199254740991),
  CHECK (type = 'CUSTOM_SERVICE' OR price_idr IS NOT NULL),
  UNIQUE (store_id, id),
  UNIQUE (store_id, slug)
) STRICT;

CREATE INDEX offers_public_idx ON offers (store_id, status, slug);
