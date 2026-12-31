import { deleteCookie, getCookie, setCookie } from 'hono/cookie';
import type { RequestContext } from '../env';

const localCookie = 'kreavo-local-seller';
const trialCookie = '__Host-kreavo-seller';
const sessionLifetime = 8 * 60 * 60;
const rememberedLifetime = 30 * 24 * 60 * 60;
const opaquePattern = /^[a-f0-9]{64}$/;

export const personas = {
  'seller-a': 'Seller A',
  'seller-b': 'Seller B',
} as const;

export function isLocal(c: RequestContext) {
  return c.env.APP_ENV === 'local' && ['localhost', '127.0.0.1', '[::1]'].includes(new URL(c.req.url).hostname);
}

function sessionCookie(c: RequestContext) {
  return isLocal(c) ? localCookie : trialCookie;
}

function cookieOptions(c: RequestContext) {
  return { path: '/', httpOnly: true, secure: !isLocal(c), sameSite: 'Lax' as const };
}

export function randomToken() {
  return Array.from(crypto.getRandomValues(new Uint8Array(32)), part => part.toString(16).padStart(2, '0')).join('');
}

async function sessionHash(c: RequestContext) {
  const raw = getCookie(c, sessionCookie(c));
  return raw && opaquePattern.test(raw) ? digestHex(raw) : null;
}

async function digestHex(value: string) {
  const data = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value));
  return Array.from(new Uint8Array(data), part => part.toString(16).padStart(2, '0')).join('');
}

export async function currentUser(c: RequestContext) {
  const hash = await sessionHash(c);
  if (!hash) return null;
  return c.env.DB.prepare(`
    SELECT u.id, s.expires_at AS expiresAt FROM seller_sessions AS s
    JOIN users AS u ON u.id = s.user_id
    WHERE s.token_hash = ? AND s.expires_at > unixepoch() AND u.status = 'ACTIVE'
  `).bind(hash).first<{ id: string; expiresAt: number }>();
}

export async function createSession(c: RequestContext, userId: string, remember = false) {
  const token = randomToken();
  const [previous, hash] = await Promise.all([sessionHash(c), digestHex(token)]);
  const db = c.env.DB;
  const lifetime = remember ? rememberedLifetime : sessionLifetime;
  const result = await db.batch([
    db.prepare('DELETE FROM seller_sessions WHERE token_hash = ?').bind(previous),
    db.prepare(`
      DELETE FROM seller_sessions WHERE token_hash IN (
        SELECT token_hash FROM seller_sessions WHERE expires_at <= unixepoch() ORDER BY expires_at LIMIT 25
      )
    `),
    db.prepare(`
      INSERT INTO seller_sessions (token_hash, user_id, expires_at)
      SELECT ?, id, unixepoch() + ? FROM users WHERE id = ? AND status = 'ACTIVE'
    `).bind(hash, lifetime, userId),
  ]);
  if (result[2].meta.changes !== 1) return false;
  setCookie(c, sessionCookie(c), token, { ...cookieOptions(c), maxAge: lifetime });
  return true;
}

export async function endSession(c: RequestContext) {
  const hash = await sessionHash(c);
  if (hash) await c.env.DB.prepare('DELETE FROM seller_sessions WHERE token_hash = ?').bind(hash).run();
  deleteCookie(c, sessionCookie(c), cookieOptions(c));
}

export async function resolveIdentity(db: D1Database, issuer: string, subject: string) {
  const id = crypto.randomUUID();
  const result = await db.batch<{ id: string }>([
    db.prepare(`
      INSERT INTO users (id, status)
      SELECT ?, 'ACTIVE' WHERE NOT EXISTS (
        SELECT 1 FROM seller_identities WHERE issuer = ? AND subject = ?
      )
    `).bind(id, issuer, subject),
    db.prepare(`
      INSERT INTO seller_identities (issuer, subject, user_id)
      SELECT ?, ?, ? WHERE EXISTS (SELECT 1 FROM users WHERE id = ?)
    `).bind(issuer, subject, id, id),
    db.prepare(`
      SELECT u.id FROM seller_identities AS i
      JOIN users AS u ON u.id = i.user_id
      WHERE i.issuer = ? AND i.subject = ? AND u.status = 'ACTIVE'
    `).bind(issuer, subject),
  ]);
  return result[2].results[0] ?? null;
}

/**
 * Resolves a verified Google identity. If a password account already uses the
 * same verified email, the Google identity is attached to that account so both
 * login methods reach the same seller workspace.
 */
export async function resolveGoogleIdentity(db: D1Database, issuer: string, subject: string, email: string) {
  const existing = await db.prepare(`
    SELECT u.id FROM seller_identities AS i
    JOIN users AS u ON u.id = i.user_id
    WHERE i.issuer = ? AND i.subject = ? AND u.status = 'ACTIVE'
  `).bind(issuer, subject).first<{ id: string }>();

  let userId = existing?.id ?? null;
  if (!userId) {
    const credential = await db.prepare(`
      SELECT c.user_id AS id, u.status FROM seller_credentials AS c
      JOIN users AS u ON u.id = c.user_id
      WHERE c.email = ?
    `).bind(email).first<{ id: string; status: string }>();
    if (credential) {
      if (credential.status !== 'ACTIVE') return null;
      await db.prepare(`
        INSERT INTO seller_identities (issuer, subject, user_id)
        SELECT ?, ?, id FROM users WHERE id = ? AND status = 'ACTIVE'
        ON CONFLICT (issuer, subject) DO NOTHING
      `).bind(issuer, subject, credential.id).run();
      userId = credential.id;
    } else {
      const created = await resolveIdentity(db, issuer, subject);
      userId = created?.id ?? null;
    }
  }
  if (!userId) return null;

  // Remember the verified email on the identity so password registration can detect it later.
  await db.prepare(`
    UPDATE seller_identities SET email = ?
    WHERE issuer = ? AND subject = ? AND email IS NULL
      AND NOT EXISTS (
        SELECT 1 FROM seller_identities AS other
        WHERE other.email = ? AND (other.issuer <> ? OR other.subject <> ?)
      )
  `).bind(email, issuer, subject, email, issuer, subject).run();
  return { id: userId };
}
