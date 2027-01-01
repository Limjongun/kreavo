import { googleIssuer } from './identity';

const PASSWORD_ISSUER = 'urn:kreavo:password';
const HASH_SCHEME = 'pbkdf2-sha256';
const ITERATIONS = 100_000;
const KEY_BYTES = 32;
const SALT_BYTES = 16;
const DUMMY_SALT = 'b4c1d2e3f4a5968778695a4b3c2d1e0f';
const ATTEMPT_WINDOW_SECONDS = 15 * 60;
const MAX_ATTEMPTS = 10;
const encoder = new TextEncoder();

function bytesToHex(bytes: Uint8Array) {
  return Array.from(bytes, byte => byte.toString(16).padStart(2, '0')).join('');
}

function hexToBytes(hex: string) {
  if (hex.length % 2 !== 0 || !/^[a-f0-9]+$/.test(hex)) return null;
  const bytes = new Uint8Array(hex.length / 2);
  for (let index = 0; index < bytes.length; index++) bytes[index] = Number.parseInt(hex.slice(index * 2, index * 2 + 2), 16);
  return bytes;
}

function timingSafeEqualHex(left: string, right: string) {
  if (left.length !== right.length) return false;
  let difference = 0;
  for (let index = 0; index < left.length; index++) difference |= left.charCodeAt(index) ^ right.charCodeAt(index);
  return difference === 0;
}

async function deriveHex(password: string, saltHex: string, iterations: number) {
  const salt = hexToBytes(saltHex);
  if (!salt) throw new Error('Invalid salt');
  const material = await crypto.subtle.importKey('raw', encoder.encode(password), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', hash: 'SHA-256', salt: salt as BufferSource, iterations },
    material,
    KEY_BYTES * 8,
  );
  return bytesToHex(new Uint8Array(bits));
}

export async function hashPassword(password: string) {
  const salt = crypto.getRandomValues(new Uint8Array(SALT_BYTES));
  const saltHex = bytesToHex(salt);
  const hash = await deriveHex(password, saltHex, ITERATIONS);
  return `${HASH_SCHEME}$${ITERATIONS}$${saltHex}$${hash}`;
}

export async function verifyPassword(password: string, stored: string) {
  const parts = stored.split('$');
  if (parts.length !== 4 || parts[0] !== HASH_SCHEME) return false;
  const iterations = Number.parseInt(parts[1] ?? '', 10);
  const salt = parts[2] ?? '';
  const expected = parts[3] ?? '';
  if (!Number.isInteger(iterations) || iterations < 10_000 || iterations > ITERATIONS) return false;
  if (salt.length !== SALT_BYTES * 2 || expected.length !== KEY_BYTES * 2) return false;
  try {
    const actual = await deriveHex(password, salt, iterations);
    return timingSafeEqualHex(actual, expected);
  } catch {
    return false;
  }
}

async function dummyVerify(password: string) {
  try {
    await deriveHex(password, DUMMY_SALT, ITERATIONS);
  } catch {
    // Timing equalisation is best-effort; authentication still fails below.
  }
  return false;
}

export type PasswordAccount = {
  userId: string;
  email: string;
  name: string;
  passwordHash: string;
  status: 'ACTIVE' | 'SUSPENDED';
};

async function findPasswordAccount(db: D1Database, email: string, local: boolean) {
  return db.prepare(`
    SELECT c.user_id AS userId, c.email, c.name, c.password_hash AS passwordHash, u.status
    FROM seller_credentials AS c
    JOIN users AS u ON u.id = c.user_id
    WHERE c.email = ? AND (? = 1 OR (c.verified_at IS NOT NULL AND EXISTS (
      SELECT 1 FROM seller_identities AS i
      WHERE i.user_id = c.user_id AND i.issuer = ? AND i.email = c.email
    )))
  `).bind(email, Number(local), googleIssuer).first<PasswordAccount>();
}

export async function registerLocalPasswordAccount(db: D1Database, input: { name: string; email: string; password: string; terms: string }) {
  const existing = await db.prepare(`
    SELECT 1 AS found FROM seller_credentials WHERE email = ?
    UNION ALL
    SELECT 1 AS found FROM seller_identities WHERE email = ?
    LIMIT 1
  `).bind(input.email, input.email).first();
  if (existing) return { ok: false as const, reason: 'exists' as const };
  const userId = crypto.randomUUID();
  const passwordHash = await hashPassword(input.password);
  try {
    await db.batch([
      db.prepare(`INSERT INTO users (id, status) VALUES (?, 'ACTIVE')`).bind(userId),
      db.prepare(`INSERT INTO seller_identities (issuer, subject, user_id) VALUES (?, ?, ?)`)
        .bind(PASSWORD_ISSUER, input.email, userId),
      db.prepare(`INSERT INTO seller_credentials (user_id, email, name, password_hash) VALUES (?, ?, ?, ?)`)
        .bind(userId, input.email, input.name, passwordHash),
      db.prepare(`INSERT INTO seller_terms_acceptances (user_id, version) VALUES (?, ?) ON CONFLICT (user_id, version) DO NOTHING`)
        .bind(userId, input.terms),
    ]);
  } catch {
    return { ok: false as const, reason: 'exists' as const };
  }
  return { ok: true as const, userId, passwordHash };
}

export async function verifiedPasswordEmail(db: D1Database, userId: string) {
  const identity = await db.prepare(`
    SELECT email FROM seller_identities WHERE user_id = ? AND issuer = ? AND email IS NOT NULL
  `).bind(userId, googleIssuer).first<{ email: string }>();
  return identity?.email ?? null;
}

export async function setVerifiedPassword(db: D1Database, userId: string, email: string, password: string) {
  const passwordHash = await hashPassword(password);
  const verifiedOwner = `
    SELECT 1 FROM seller_identities AS i JOIN users AS u ON u.id = i.user_id
    WHERE i.user_id = ? AND i.issuer = ? AND i.email = ? AND u.status = 'ACTIVE'
  `;
  const savedPassword = `
    SELECT 1 FROM seller_credentials WHERE user_id = ? AND password_hash = ? AND verified_at IS NOT NULL
  `;
  const [, saved] = await db.batch([
    // Release an obsolete password credential without reassigning its workspace or identity.
    db.prepare(`
      DELETE FROM seller_credentials WHERE email = ? AND user_id <> ? AND verified_at IS NULL
        AND EXISTS (${verifiedOwner})
    `).bind(email, userId, userId, googleIssuer, email),
    db.prepare(`
      INSERT INTO seller_credentials (user_id, email, name, password_hash, verified_at)
      SELECT ?, ?, 'Seller Kreavo', ?, unixepoch() WHERE EXISTS (${verifiedOwner})
      ON CONFLICT (user_id) DO UPDATE SET email = excluded.email, password_hash = excluded.password_hash,
        verified_at = excluded.verified_at, updated_at = unixepoch()
    `).bind(userId, email, passwordHash, userId, googleIssuer, email),
    db.prepare(`
      DELETE FROM seller_sessions WHERE user_id = ? AND auth_method = 'password' AND EXISTS (${savedPassword})
    `).bind(userId, userId, passwordHash),
    db.prepare(`
      DELETE FROM seller_password_attempts WHERE email = ? AND EXISTS (${savedPassword})
    `).bind(email, userId, passwordHash),
  ]);
  return saved.meta.changes === 1;
}

async function loginAllowed(db: D1Database, email: string) {
  const row = await db.prepare(`
    SELECT COUNT(*) AS total FROM seller_password_attempts
    WHERE email = ? AND attempted_at > unixepoch() - ?
  `).bind(email, ATTEMPT_WINDOW_SECONDS).first<{ total: number }>();
  return (row?.total ?? 0) < MAX_ATTEMPTS;
}

async function recordLoginFailure(db: D1Database, email: string) {
  await db.batch([
    db.prepare('INSERT INTO seller_password_attempts (email) VALUES (?)').bind(email),
    db.prepare('DELETE FROM seller_password_attempts WHERE attempted_at <= unixepoch() - 86400'),
  ]);
}

async function clearLoginFailures(db: D1Database, email: string) {
  await db.prepare('DELETE FROM seller_password_attempts WHERE email = ?').bind(email).run();
}

export type PasswordLoginResult =
  | { status: 'ok'; userId: string; passwordHash: string }
  | { status: 'invalid' }
  | { status: 'throttled' };

export async function authenticatePassword(db: D1Database, email: string, password: string, local: boolean): Promise<PasswordLoginResult> {
  if (!await loginAllowed(db, email)) return { status: 'throttled' };
  const account = await findPasswordAccount(db, email, local);
  const valid = account ? await verifyPassword(password, account.passwordHash) : await dummyVerify(password);
  if (!account || !valid || account.status !== 'ACTIVE') {
    await recordLoginFailure(db, email);
    return { status: 'invalid' };
  }
  await clearLoginFailures(db, email);
  return { status: 'ok', userId: account.userId, passwordHash: account.passwordHash };
}
