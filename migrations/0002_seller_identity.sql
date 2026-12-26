ALTER TABLE stores ADD COLUMN display_name TEXT
  CHECK (display_name IS NULL OR length(trim(display_name)) BETWEEN 1 AND 100);

CREATE TABLE seller_identities (
  issuer TEXT NOT NULL,
  subject TEXT NOT NULL,
  user_id TEXT NOT NULL REFERENCES users(id),
  PRIMARY KEY (issuer, subject)
) STRICT;

CREATE TABLE seller_sessions (
  token_hash TEXT PRIMARY KEY NOT NULL CHECK (length(token_hash) = 64),
  user_id TEXT NOT NULL REFERENCES users(id),
  expires_at INTEGER NOT NULL
) STRICT;

CREATE INDEX seller_session_expiry ON seller_sessions (expires_at);

CREATE TABLE seller_terms_acceptances (
  user_id TEXT NOT NULL REFERENCES users(id),
  version TEXT NOT NULL,
  accepted_at INTEGER NOT NULL DEFAULT (unixepoch()),
  PRIMARY KEY (user_id, version)
) STRICT;
