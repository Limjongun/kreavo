import { Hono, type MiddlewareHandler } from 'hono';
import { bodyLimit } from 'hono/body-limit';
import { deleteCookie, getSignedCookie, setSignedCookie } from 'hono/cookie';
import { z } from 'zod';
import type { Env, RequestContext } from '../env';
import { googleConfig, googleFlowCookie, googleFlowOptions, readGoogleFlow, startGoogle, verifyGoogleCode } from './google';
import { createSession, currentUser, endSession, isLocal, resolveIdentity } from './identity';
import { createStore, ownedStore, storeForm } from './stores';
import { CreateStorePage, SellerDashboard, SellerLogin, type FormErrors, type FormValues } from './view';

export const seller = new Hono<Env>();
const loginMessages = {
  denied: 'Akun ini belum mendapat akses ke trial seller.',
  failed: 'Login Google belum berhasil. Coba masuk lagi.',
} as const;
const formMessages: Record<keyof FormValues, string> = {
  name: 'Masukkan nama toko dengan 1–100 karakter.',
  slug: 'Pilih alamat 3–48 karakter yang mengikuti format dan tidak dicadangkan.',
  description: 'Masukkan deskripsi dengan 1–500 karakter.',
  terms: 'Setujui ketentuan trial untuk membuat toko.',
};

const sellerBoundary: MiddlewareHandler<Env> = async (c, next) => {
  if (c.req.method === 'POST' && c.req.header('Origin') !== new URL(c.req.url).origin) {
    return c.text('Permintaan harus berasal dari halaman Kreavo yang sama.', 403);
  }
  await next();
  // Native same-origin form POSTs need a non-opaque Origin. OAuth redirects suppress the Referer.
  c.header('Referrer-Policy', c.req.path.startsWith('/auth/') ? 'no-referrer' : 'same-origin');
};
seller.use('/seller/*', sellerBoundary);
seller.use('/auth/*', sellerBoundary);

const formLimit = bodyLimit({ maxSize: 4096, onError: c => c.text('Form terlalu panjang.', 413) });

function loginMode(c: RequestContext) {
  if (isLocal(c)) return 'local';
  return googleConfig(c) ? 'google' : 'closed';
}

seller.get('/seller', async c => {
  const user = await currentUser(c);
  if (user) {
    const store = await ownedStore(c.env.DB, user.id);
    return store ? c.redirect('/seller/stores/' + store.id, 303) : c.html(<CreateStorePage />);
  }
  const code = c.req.query('login');
  const error = code === 'denied' || code === 'failed' ? loginMessages[code] : undefined;
  return c.html(<SellerLogin mode={loginMode(c)} error={error} />);
});

seller.post('/auth/local', formLimit, async c => {
  if (!isLocal(c)) return c.notFound();
  const parsed = z.strictObject({ persona: z.enum(['seller-a', 'seller-b']) }).safeParse(await c.req.parseBody({ all: true }));
  if (!parsed.success) return c.html(<SellerLogin mode="local" error="Pilih akun uji yang tersedia." />, 422);
  const user = await resolveIdentity(c.env.DB, 'urn:kreavo:local', parsed.data.persona);
  return user && await createSession(c, user.id) ? c.redirect('/seller', 303) : c.text('Akses ditolak.', 403);
});

seller.post('/auth/google/start', formLimit, async c => {
  const config = googleConfig(c);
  if (!config) return c.notFound();
  const flow = await startGoogle(config);
  await setSignedCookie(c, googleFlowCookie, flow.cookie, config.cookieKey, googleFlowOptions);
  return c.redirect(flow.url, 303);
});

seller.get('/auth/google/callback', async c => {
  const config = googleConfig(c);
  if (!config) return c.notFound();
  const cookie = await getSignedCookie(c, config.cookieKey, googleFlowCookie);
  deleteCookie(c, googleFlowCookie, googleFlowOptions);
  const flow = readGoogleFlow(cookie, c.req.query('state'));
  const code = c.req.query('code');
  if (!flow || !code || code.length > 2048 || c.req.query('error')) {
    return c.redirect('/seller?login=failed', 303);
  }
  let identity;
  try {
    identity = await verifyGoogleCode(config, flow, code);
  } catch {
    return c.redirect('/seller?login=failed', 303);
  }
  if (!identity) return c.redirect('/seller?login=denied', 303);
  const user = await resolveIdentity(c.env.DB, identity.issuer, identity.subject);
  if (!user || !await createSession(c, user.id)) return c.redirect('/seller?login=denied', 303);
  return c.redirect('/seller', 303);
});

seller.post('/auth/logout', formLimit, async c => {
  await endSession(c);
  return c.redirect('/seller', 303);
});

seller.post('/seller/stores', formLimit, async c => {
  const user = await currentUser(c);
  if (!user) return c.redirect('/seller', 303);

  const body = await c.req.parseBody({ all: true });
  const parsed = storeForm.safeParse(body);
  const values: FormValues = {};
  for (const field of Object.keys(formMessages) as Array<keyof FormValues>) {
    const value = body[field];
    if (typeof value === 'string') values[field] = value;
  }
  if (!parsed.success) {
    const errors: FormErrors = {};
    for (const issue of parsed.error.issues) {
      const field = issue.path[0];
      if (typeof field === 'string' && Object.hasOwn(formMessages, field)) {
        errors[field as keyof FormValues] = formMessages[field as keyof FormValues];
      } else {
        errors.general = 'Form toko berisi data yang tidak didukung.';
      }
    }
    return c.html(<CreateStorePage values={values} errors={errors} />, 422);
  }

  const result = await createStore(c.env.DB, user.id, parsed.data);
  if ('id' in result) return c.redirect('/seller/stores/' + result.id, 303);
  const errors = result.status === 'slug-conflict'
    ? { slug: 'Alamat ini sudah dipakai. Pilih alamat lain.' }
    : { general: 'Akun kamu sudah punya toko. Buka kembali dashboard seller.' };
  return c.html(<CreateStorePage values={values} errors={errors} />, 409);
});

seller.get('/seller/stores/:id', async c => {
  const user = await currentUser(c);
  if (!user) return c.redirect('/seller', 303);
  const store = await ownedStore(c.env.DB, user.id, c.req.param('id'));
  return store ? c.html(<SellerDashboard store={store} />) : c.notFound();
});
