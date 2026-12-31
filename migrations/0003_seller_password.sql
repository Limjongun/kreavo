ALTER TABLE seller_identities ADD COLUMN email TEXT
  CHECK (email IS NULL OR (email = lower(trim(email)) AND length(email) BETWEEN 5 AND 254));

CREATE UNIQUE INDEX seller_identities_email ON seller_identities (email) WHERE email IS NOT NULL;

CREATE TABLE seller_credentials (
  user_id TEXT PRIMARY KEY NOT NULL REFERENCES users(id),
  email TEXT NOT NULL UNIQUE CHECK (email = lower(trim(email)) AND length(email) BETWEEN 5 AND 254),
  name TEXT NOT NULL CHECK (length(trim(name)) BETWEEN 2 AND 80),
  password_hash TEXT NOT NULL,
  created_at INTEGER NOT NULL DEFAULT (unixepoch()),
  updated_at INTEGER NOT NULL DEFAULT (unixepoch())
) STRICT;

CREATE TABLE seller_password_attempts (
  id INTEGER PRIMARY KEY NOT NULL,
  email TEXT NOT NULL,
  attempted_at INTEGER NOT NULL DEFAULT (unixepoch())
) STRICT;

CREATE INDEX seller_password_attempts_email ON seller_password_attempts (email, attempted_at);
