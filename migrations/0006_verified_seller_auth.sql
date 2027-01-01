ALTER TABLE seller_sessions ADD COLUMN auth_method TEXT NOT NULL DEFAULT 'legacy'
  CHECK (auth_method IN ('legacy', 'local', 'google', 'password'));

ALTER TABLE seller_credentials ADD COLUMN verified_at INTEGER;
