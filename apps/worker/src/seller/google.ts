import { createRemoteJWKSet, jwtVerify } from 'jose';
import { z } from 'zod';
import type { RequestContext } from '../env';
import { randomToken } from './identity';

const issuer = 'https://accounts.google.com';
const keys = createRemoteJWKSet(new URL('https://www.googleapis.com/oauth2/v3/certs'), { timeoutDuration: 5000 });

export const googleFlowCookie = '__Host-kreavo-oauth';
export const googleFlowOptions = { path: '/', secure: true, httpOnly: true, sameSite: 'Lax' as const, maxAge: 600 };
export const authIntent = z.enum(['login', 'register']);

const flowSchema = z.strictObject({
  intent: authIntent.default('login'),
  state: z.string().regex(/^[a-f0-9]{64}$/),
  nonce: z.string().regex(/^[a-f0-9]{64}$/),
  verifier: z.string().regex(/^[a-f0-9]{64}$/),
  expiresAt: z.number().int().positive(),
});

type GoogleFlow = z.infer<typeof flowSchema>;

export function googleConfig(c: RequestContext) {
  const { APP_ENV, APP_ORIGIN, SELLER_GOOGLE_CLIENT_ID, SELLER_GOOGLE_CLIENT_SECRET,
    SELLER_GOOGLE_ALLOWED_EMAILS, SELLER_OAUTH_COOKIE_KEY } = c.env;
  if (APP_ENV !== 'trial' || !APP_ORIGIN?.startsWith('https://') || APP_ORIGIN !== new URL(c.req.url).origin ||
    !SELLER_GOOGLE_CLIENT_ID?.endsWith('.apps.googleusercontent.com') || !SELLER_GOOGLE_CLIENT_SECRET ||
    !SELLER_OAUTH_COOKIE_KEY || SELLER_OAUTH_COOKIE_KEY.length < 32) return null;
  const allowlist = new Set((SELLER_GOOGLE_ALLOWED_EMAILS ?? '').split(',').map(email => email.trim().toLowerCase()).filter(Boolean));
  if (!allowlist.size) return null;
  return {
    clientId: SELLER_GOOGLE_CLIENT_ID, secret: SELLER_GOOGLE_CLIENT_SECRET, allowlist,
    cookieKey: SELLER_OAUTH_COOKIE_KEY, callback: new URL('/auth/google/callback', APP_ORIGIN).href,
  };
}
type GoogleConfig = NonNullable<ReturnType<typeof googleConfig>>;

export async function startGoogle(config: GoogleConfig, intent: z.infer<typeof authIntent>) {
  const flow: GoogleFlow = {
    intent, state: randomToken(), nonce: randomToken(), verifier: randomToken(), expiresAt: Date.now() + 600_000,
  };
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(flow.verifier));
  const challenge = btoa(String.fromCharCode(...new Uint8Array(digest))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  const url = new URL(issuer + '/o/oauth2/v2/auth');
  url.search = new URLSearchParams({
    client_id: config.clientId, redirect_uri: config.callback, response_type: 'code', scope: 'openid email',
    code_challenge: challenge, code_challenge_method: 'S256', state: flow.state, nonce: flow.nonce,
  }).toString();
  return { cookie: JSON.stringify(flow), url: url.href };
}

export function readGoogleFlow(cookie: string | false | undefined, state: string | undefined) {
  if (!cookie || !state || cookie.length > 1024) return null;
  try {
    const { data } = flowSchema.safeParse(JSON.parse(cookie));
    return data && data.state === state && data.expiresAt > Date.now() ? data : null;
  } catch {
    return null;
  }
}

export type GoogleVerifyResult =
  | { ok: true; issuer: string; subject: string; email: string }
  | { ok: false; reason: 'failed' }
  | { ok: false; reason: 'not_allowed'; email: string };

export async function verifyGoogleCode(config: GoogleConfig, flow: GoogleFlow, code: string): Promise<GoogleVerifyResult> {
  const response = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    body: new URLSearchParams({
      grant_type: 'authorization_code', code, client_id: config.clientId, client_secret: config.secret,
      redirect_uri: config.callback, code_verifier: flow.verifier,
    }),
    signal: AbortSignal.timeout(5000),
  });
  if (!response.ok) return { ok: false, reason: 'failed' };
  const body = await response.json<{ id_token?: unknown }>();
  if (typeof body.id_token !== 'string') return { ok: false, reason: 'failed' };
  const { payload } = await jwtVerify(body.id_token, keys, {
    issuer: [issuer, 'accounts.google.com'],
    audience: config.clientId,
    algorithms: ['RS256'],
    requiredClaims: ['sub', 'iat', 'exp', 'nonce'],
    clockTolerance: 30,
    maxTokenAge: '10m',
  });
  const requiresAuthorizedParty = (Array.isArray(payload.aud) && payload.aud.length > 1) || payload.azp !== undefined;
  if (!payload.sub || payload.nonce !== flow.nonce ||
    (requiresAuthorizedParty && payload.azp !== config.clientId) ||
    payload.email_verified !== true || typeof payload.email !== 'string') {
    return { ok: false, reason: 'failed' };
  }
  const email = payload.email.trim().toLowerCase();
  if (!config.allowlist.has(email)) return { ok: false, reason: 'not_allowed', email };
  return { ok: true, issuer, subject: payload.sub, email };
}
