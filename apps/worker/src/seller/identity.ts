import { deleteCookie, getCookie, setCookie } from 'hono/cookie';
import type { RequestContext } from '../env';

const localCookie = 'kreavo-local-seller';
const trialCookie = '__Host-kreavo-seller';
const sessionLifetime = 8 * 60 * 60;
const rememberedLifetime = 30 * 24 * 60 * 60;
const opaquePattern = /^[a-f0-9]{64}$/;
export const googleIssuer = 'https://accounts.google.com';

export type SellerAuthMethod = 'local' | 'google' | 'password';
type SessionProof = { method: 'local' | 'google' } |
  { method: 'password'; hash: string; remember: boolean };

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
    SELECT u.id, s.expires_at AS expiresAt, s.auth_method AS method FROM seller_sessions AS s
    JOIN users AS u ON u.id = s.user_id
    WHERE s.token_hash = ? AND s.expires_at > unixepoch() AND u.status = 'ACTIVE'
      AND (s.auth_method IN ('google', 'password') OR (s.auth_method = 'local' AND ? = 1))
  `).bind(hash, Number(isLocal(c))).first<{ id: string; expiresAt: number; method: SellerAuthMethod }>();
}

export async function createSession(c: RequestContext, userId: string, proof: SessionProof) {
  const token = randomToken();
  const [previous, hash] = await Promise.all([sessionHash(c), digestHex(token)]);
  const db = c.env.DB;
  const lifetime = proof.method === 'password' && proof.remember ? rememberedLifetime : sessionLifetime;
  const passwordHash = proof.method === 'password' ? proof.hash : null;
  const result = await db.batch([
    db.prepare(`
      INSERT INTO seller_sessions (token_hash, user_id, expires_at, auth_method)
      SELECT ?, id, unixepoch() + ?, ? FROM users WHERE id = ? AND status = 'ACTIVE'
        AND (? IS NULL OR EXISTS (
          SELECT 1 FROM seller_credentials WHERE user_id = users.id AND password_hash = ?
        ))
    `).bind(hash, lifetime, proof.method, userId, passwordHash, passwordHash),
    db.prepare(`
      DELETE FROM seller_sessions WHERE token_hash = ?
        AND EXISTS (SELECT 1 FROM seller_sessions WHERE token_hash = ?)
    `).bind(previous, hash),
    db.prepare(`
      DELETE FROM seller_sessions WHERE token_hash IN (
        SELECT token_hash FROM seller_sessions WHERE expires_at <= unixepoch() ORDER BY expires_at LIMIT 25
      )
    `),
  ]);
  if (result[0].meta.changes !== 1) return false;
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

export async function resolveGoogleIdentity(db: D1Database, subject: string, email: string) {
  const user = await resolveIdentity(db, googleIssuer, subject);
  if (!user) return null;
  await db.prepare(`
    UPDATE seller_identities SET email = CASE WHEN EXISTS (
      SELECT 1 FROM seller_identities AS other
      WHERE other.email = ? AND (other.issuer <> ? OR other.subject <> ?)
    ) THEN NULL ELSE ? END
    WHERE issuer = ? AND subject = ? AND user_id = ?
  `).bind(email, googleIssuer, subject, email, googleIssuer, subject, user.id).run();
  return user;
}
