CREATE TABLE seller_invites (
  email TEXT PRIMARY KEY NOT NULL
    CHECK (email = lower(trim(email)) AND length(email) BETWEEN 5 AND 254),
  note TEXT CHECK (note IS NULL OR length(note) <= 120),
  created_at INTEGER NOT NULL DEFAULT (unixepoch())
) STRICT;
