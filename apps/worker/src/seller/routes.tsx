import { Hono, type MiddlewareHandler } from 'hono';
import { bodyLimit } from 'hono/body-limit';
import { deleteCookie, getSignedCookie, setSignedCookie } from 'hono/cookie';
import { z } from 'zod';
import { siteLimits, templateId } from '../../../../packages/contracts/site-builder';
import { storefrontConfig } from '../../../../packages/contracts/storefront';
import type { Env, RequestContext } from '../env';
import { listPublicOffers } from '../stores/repository';
import { applyTemplate, findTemplate } from '../stores/templates';
import { TemplateBuilder, TemplateGalleryPage } from './builder';
import { authIntent, googleConfig, googleFlowCookie, googleFlowOptions, readGoogleFlow, startGoogle, verifyGoogleCode } from './google';
import { createSession, currentUser, endSession, isLocal, resolveGoogleIdentity, resolveIdentity } from './identity';
import { hasSellerInvite, inviteEmails } from './invites';
import { authenticatePassword, registerLocalPasswordAccount, setVerifiedPassword, verifiedPasswordEmail } from './password-auth';
import { canEditStore, createStore, draftForm, ownedStore, saveDraft, storeForm, trialTerms, writeDraft } from './stores';
import { CreateStorePage, SellerLogin, SellerPasswordPage, type AuthErrors, type AuthIntent, type AuthValues, type FormErrors, type FormValues } from './view';
import { historyCursor, listRevisions, publishDraft, publishForm, restoreForm, restoreRevision } from './publication';
import { EditStorePage, PublishPage, RevisionHistory, SellerAccount, SellerDashboard, StorePreview } from './workbench';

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
  focus: 'Pilih fokus toko yang tersedia.',
  title: 'Masukkan judul dengan 1–120 karakter.',
  accent: 'Pilih warna biru atau lime.',
  revision: 'Versi draf tidak valid. Muat ulang editor.',
};

const sellerBoundary: MiddlewareHandler<Env> = async (c, next) => {
  if (c.req.method === 'POST' && c.req.header('Origin') !== new URL(c.req.url).origin) {
    return c.text('Permintaan harus berasal dari halaman Kreavo yang sama.', 403);
  }
  await next();
  // Keep OAuth redirects free of referrer data. HTML error pages rendered on /auth/*
  // need same-origin so a retried form POST still carries an Origin header.
  const isAuth = c.req.path.startsWith('/auth/');
  const redirect = c.res.status >= 300 && c.res.status < 400;
  c.header('Referrer-Policy', isAuth && redirect ? 'no-referrer' : 'same-origin');
};
seller.use('/seller/*', sellerBoundary);
seller.use('/auth/*', sellerBoundary);

const formLimit = bodyLimit({ maxSize: 8192, onError: c => c.text('Form terlalu panjang.', 413) });
const configLimit = bodyLimit({
  maxSize: siteLimits.configBytes + 512,
  onError: c => c.json({ message: 'Draf melebihi ukuran maksimum 64 KiB.' }, 413),
});
const templateForm = z.strictObject({ template: templateId, revision: draftForm.shape.revision, confirm: z.literal('yes') });
const modularRequest = z.strictObject({ revision: z.number().int().nonnegative(), config: z.unknown() });
const loginForm = z.strictObject({ intent: authIntent.default('login') });
const localForm = loginForm.extend({ persona: z.enum(['seller-a', 'seller-b']) });

const emailInput = z.preprocess(
  value => typeof value === 'string' ? value.trim().toLowerCase() : value,
  z.string()
    .min(5, 'Masukkan alamat email yang valid.')
    .max(254, 'Email maksimal 254 karakter.')
    .regex(/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Masukkan alamat email yang valid.'),
);
const passwordInput = z.string()
  .min(8, 'Password minimal 8 karakter.')
  .max(128, 'Password maksimal 128 karakter.')
  .refine(value => /[A-Za-z]/.test(value) && /\d/.test(value), { message: 'Password harus berisi huruf dan angka.' });
const changePasswordInput = z.strictObject({
  password: passwordInput,
  confirm: z.string().max(128),
}).refine(input => input.password === input.confirm, {
  message: 'Konfirmasi password belum sama.', path: ['confirm'],
});
const registerInput = z.strictObject({
  name: z.preprocess(
    value => typeof value === 'string' ? value.trim() : value,
    z.string().min(2, 'Nama minimal 2 karakter.').max(80, 'Nama maksimal 80 karakter.'),
  ),
  email: emailInput,
  password: passwordInput,
  confirm: z.string().max(128),
  terms: z.literal(trialTerms),
  remember: z.literal('1').optional(),
}).refine(input => input.password === input.confirm, {
  message: 'Konfirmasi password belum sama.', path: ['confirm'],
});
const passwordLoginInput = z.strictObject({
  email: emailInput,
  password: z.string().min(1, 'Masukkan password.').max(128, 'Password maksimal 128 karakter.'),
  remember: z.literal('1').optional(),
});
const forgotInput = z.strictObject({ email: emailInput });

function sellerAllowlist(c: RequestContext) {
  return new Set((c.env.SELLER_GOOGLE_ALLOWED_EMAILS ?? '').split(',')
    .map(email => email.trim().toLowerCase()).filter(Boolean));
}

function authMode(c: RequestContext) {
  const mode: 'local' | 'google' | 'closed' = isLocal(c) ? 'local' : googleConfig(c) ? 'google' : 'closed';
  return { mode, passwordEnabled: isLocal(c) || sellerAllowlist(c).size > 0 };
}

async function emailAllowed(c: RequestContext, email: string) {
  if (isLocal(c) || sellerAllowlist(c).has(email)) return true;
  return hasSellerInvite(c.env.DB, email);
}

function authErrors(error: z.ZodError): AuthErrors {
  const errors: AuthErrors = {};
  for (const issue of error.issues) {
    const field = issue.path[0];
    if (field === 'name' || field === 'email' || field === 'password' || field === 'confirm') {
      if (!errors[field]) errors[field] = issue.message || 'Periksa kembali isian ini.';
    } else if (field === 'terms') {
      errors.terms ??= 'Setujui ketentuan trial untuk mendaftar.';
    } else if (field !== 'remember' && !errors.general) {
      errors.general = 'Form berisi data yang tidak didukung. Muat ulang halaman lalu coba lagi.';
    }
  }
  return errors;
}

function authValues(body: Record<string, unknown>): AuthValues {
  return {
    name: typeof body.name === 'string' ? body.name.slice(0, 80) : undefined,
    email: typeof body.email === 'string' ? body.email.slice(0, 254) : undefined,
    remember: body.remember === '1',
    terms: body.terms === trialTerms,
  };
}

function loginPage(c: RequestContext, intent: AuthIntent) {
  const status = c.req.query('login');
  const email = c.req.query('email');
  const deniedEmail = status === 'denied' && typeof email === 'string' && email.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
    ? email : undefined;
  const error = status === 'denied'
    ? deniedEmail
      ? `Akun Google ${deniedEmail} belum terdaftar di daftar undangan trial. Pilih akun Google yang diundang, lalu coba lagi.`
      : loginMessages.denied
    : status === 'failed' ? loginMessages.failed : undefined;
  const { mode, passwordEnabled } = authMode(c);
  return c.html(<SellerLogin mode={mode} intent={intent} error={error} passwordEnabled={passwordEnabled} />);
}

function displayValues(body: Record<string, unknown>): FormValues {
  const values: FormValues = {};
  for (const field of Object.keys(formMessages) as Array<keyof FormValues>) {
    if (typeof body[field] === 'string') values[field] = body[field];
  }
  return values;
}

function displayErrors(error: z.ZodError): FormErrors {
  const errors: FormErrors = {};
  for (const issue of error.issues) {
    const field = issue.path[0];
    if (field === 'revision') errors.general = formMessages.revision;
    else if (typeof field === 'string' && Object.hasOwn(formMessages, field)) {
      errors[field as keyof FormValues] = formMessages[field as keyof FormValues];
    } else {
      errors.general = 'Form toko berisi data yang tidak didukung.';
    }
  }
  return errors;
}

const requireStore: MiddlewareHandler<Env> = async (c, next) => {
  const user = await currentUser(c);
  if (!user) return c.redirect('/seller', 303);
  const id = c.req.param('id');
  if (!id) return c.notFound();
  const store = await ownedStore(c.env.DB, user.id, id);
  if (!store) return c.notFound();
  c.set('sellerUser', user);
  c.set('sellerStore', store);
  await next();
};

seller.get('/seller', async c => {
  const user = await currentUser(c);
  if (!user) return loginPage(c, 'login');
  const store = await ownedStore(c.env.DB, user.id);
  return store ? c.redirect('/seller/stores/' + store.id, 303) : c.html(<CreateStorePage />);
});
seller.get('/seller/login', async c => (await currentUser(c)) ? c.redirect('/seller', 303) : loginPage(c, 'login'));
seller.get('/seller/register', async c => (await currentUser(c)) ? c.redirect('/seller', 303) : loginPage(c, 'register'));

seller.post('/auth/local', formLimit, async c => {
  if (!isLocal(c)) return c.notFound();
  const { mode, passwordEnabled } = authMode(c);
  const parsed = localForm.safeParse(await c.req.parseBody({ all: true }));
  if (!parsed.success) return c.html(<SellerLogin mode={mode} passwordEnabled={passwordEnabled} error="Pilih akun uji yang tersedia." />, 422);
  const user = await resolveIdentity(c.env.DB, 'urn:kreavo:local', parsed.data.persona);
  return user && await createSession(c, user.id, { method: 'local' }) ? c.redirect('/seller', 303) : c.text('Akses ditolak.', 403);
});

seller.post('/auth/password/register', formLimit, async c => {
  if (await currentUser(c)) return c.redirect('/seller', 303);
  const { mode, passwordEnabled } = authMode(c);
  if (!isLocal(c)) {
    return c.html(<SellerLogin mode={mode} intent="register" passwordEnabled={passwordEnabled}
      error="Daftar dengan Google terlebih dahulu. Setelah masuk, atur password di pengaturan akun." />, 403);
  }
  const body = await c.req.parseBody({ all: true }) as Record<string, unknown>;
  const values = authValues(body);
  const parsed = registerInput.safeParse(body);
  const render = (errors: AuthErrors, status: 409 | 422 | 500 = 422) =>
    c.html(<SellerLogin mode={mode} intent="register" passwordEnabled={passwordEnabled} values={values} errors={errors} />, status);
  if (!parsed.success) return render(authErrors(parsed.error));
  const created = await registerLocalPasswordAccount(c.env.DB, {
    name: parsed.data.name, email: parsed.data.email, password: parsed.data.password, terms: parsed.data.terms,
  });
  if (!created.ok) return render({ email: 'Email ini sudah terdaftar. Silakan masuk dengan email tersebut.' }, 409);
  if (!await createSession(c, created.userId, { method: 'password', hash: created.passwordHash, remember: parsed.data.remember === '1' })) {
    return render({ general: 'Akun belum bisa dibuat. Coba lagi beberapa saat lagi.' }, 500);
  }
  return c.redirect('/seller', 303);
});

seller.post('/auth/password/login', formLimit, async c => {
  const { mode, passwordEnabled } = authMode(c);
  const body = await c.req.parseBody({ all: true }) as Record<string, unknown>;
  const values = authValues(body);
  const parsed = passwordLoginInput.safeParse(body);
  const render = (errors: AuthErrors, status: 401 | 422 | 429 | 500 = 422) =>
    c.html(<SellerLogin mode={mode} intent="login" passwordEnabled={passwordEnabled} values={values} errors={errors} />, status);
  if (!parsed.success) return render(authErrors(parsed.error));
  if (!await emailAllowed(c, parsed.data.email)) return render({ general: 'Email atau password salah.' }, 401);
  const result = await authenticatePassword(c.env.DB, parsed.data.email, parsed.data.password, isLocal(c));
  if (result.status === 'throttled') return render({ general: 'Terlalu banyak percobaan masuk. Coba lagi dalam 15 menit.' }, 429);
  if (result.status === 'invalid') return render({ general: 'Email atau password salah.' }, 401);
  if (!await createSession(c, result.userId, { method: 'password', hash: result.passwordHash, remember: parsed.data.remember === '1' })) {
    return render({ general: 'Sesi belum bisa dibuat. Coba lagi beberapa saat lagi.' }, 500);
  }
  return c.redirect('/seller', 303);
});

seller.get('/seller/forgot', async c => {
  if (await currentUser(c)) return c.redirect('/seller', 303);
  const { mode, passwordEnabled } = authMode(c);
  return c.html(<SellerLogin mode={mode} view="forgot" passwordEnabled={passwordEnabled} />);
});

seller.post('/auth/password/forgot', formLimit, async c => {
  const { mode, passwordEnabled } = authMode(c);
  const body = await c.req.parseBody({ all: true }) as Record<string, unknown>;
  const values = authValues(body);
  const parsed = forgotInput.safeParse(body);
  if (!parsed.success) {
    return c.html(<SellerLogin mode={mode} view="forgot" passwordEnabled={passwordEnabled} values={values} errors={authErrors(parsed.error)} />, 422);
  }
  return c.html(<SellerLogin mode={mode} view="forgot" passwordEnabled={passwordEnabled} values={values}
    notice={mode === 'google'
      ? 'Masuk dengan Google. Setelah masuk, atur password baru di pengaturan akun.'
      : 'Jika akun tersebut ada, hubungi pengelola untuk reset password. Di lingkungan lokal, gunakan akun uji Seller A atau Seller B.'} />);
});

seller.get('/seller/account/password', async c => {
  const user = await currentUser(c);
  if (!user) return c.redirect('/seller/login', 303);
  const email = user.method === 'google' ? await verifiedPasswordEmail(c.env.DB, user.id) : null;
  const eligibleEmail = email && await emailAllowed(c, email) ? email : null;
  return c.html(<SellerPasswordPage email={eligibleEmail} saved={Boolean(eligibleEmail) && c.req.query('saved') === '1'} />);
});

seller.post('/seller/account/password', formLimit, async c => {
  const user = await currentUser(c);
  if (!user) return c.redirect('/seller/login', 303);
  const email = user.method === 'google' ? await verifiedPasswordEmail(c.env.DB, user.id) : null;
  if (!email || !await emailAllowed(c, email)) return c.html(<SellerPasswordPage email={null} />, 403);
  const input = changePasswordInput.safeParse(await c.req.parseBody({ all: true }));
  if (!input.success) return c.html(<SellerPasswordPage email={email} errors={authErrors(input.error)} />, 422);
  if (!await setVerifiedPassword(c.env.DB, user.id, email, input.data.password)) {
    return c.html(<SellerPasswordPage email={null} />, 403);
  }
  return c.redirect('/seller/account/password?saved=1', 303);
});

seller.post('/auth/google/start', formLimit, async c => {
  const config = googleConfig(c);
  if (!config) return c.notFound();
  const request = loginForm.safeParse(await c.req.parseBody({ all: true }));
  if (!request.success) return c.redirect('/seller?login=failed', 303);
  const flow = await startGoogle(config, request.data.intent);
  await setSignedCookie(c, googleFlowCookie, flow.cookie, config.cookieKey, googleFlowOptions);
  return c.redirect(flow.url, 303);
});

seller.get('/auth/google/callback', async c => {
  const config = googleConfig(c);
  if (!config) return c.notFound();
  const cookie = await getSignedCookie(c, config.cookieKey, googleFlowCookie);
  deleteCookie(c, googleFlowCookie, googleFlowOptions);
  const flow = readGoogleFlow(cookie, c.req.query('state'));
  const entry = flow?.intent === 'register' ? '/seller/register' : '/seller/login';
  const code = c.req.query('code');
  if (!flow || !code || code.length > 2048 || c.req.query('error')) {
    return c.redirect(entry + '?login=failed', 303);
  }
  let identity;
  try {
    const invites = await inviteEmails(c.env.DB);
    identity = await verifyGoogleCode({ ...config, allowlist: new Set([...config.allowlist, ...invites]) }, flow, code);
  } catch {
    return c.redirect(entry + '?login=failed', 303);
  }
  if (!identity.ok) {
    if (identity.reason === 'not_allowed') {
      return c.redirect(entry + '?login=denied&email=' + encodeURIComponent(identity.email), 303);
    }
    return c.redirect(entry + '?login=failed', 303);
  }
  const user = await resolveGoogleIdentity(c.env.DB, identity.subject, identity.email);
  if (!user) return c.redirect(entry + '?login=denied', 303);
  if (!await createSession(c, user.id, { method: 'google' })) return c.redirect(entry + '?login=failed', 303);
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
  if (!parsed.success) return c.html(<CreateStorePage values={displayValues(body)} errors={displayErrors(parsed.error)} />, 422);

  const result = await createStore(c.env.DB, user.id, parsed.data);
  if ('id' in result) return c.redirect('/seller/stores/' + result.id, 303);
  const errors = result.status === 'slug-conflict'
    ? { slug: 'Alamat ini sudah dipakai. Pilih alamat lain.' }
    : { general: 'Akun kamu sudah punya toko. Buka kembali dashboard seller.' };
  return c.html(<CreateStorePage values={displayValues(body)} errors={errors} />, 409);
});

function publicStoreUrl(c: RequestContext) {
  return new URL('/t/' + c.get('sellerStore').slug, c.env.APP_ORIGIN ?? c.req.url).href;
}

seller.get('/seller/stores/:id', requireStore, c => c.html(<SellerDashboard
  store={c.get('sellerStore')} publicUrl={publicStoreUrl(c)}
/>));

seller.get('/seller/stores/:id/edit', requireStore, c => {
  const store = c.get('sellerStore');
  if (store.config.schemaVersion === 2) return c.redirect('/seller/stores/' + store.id + '/builder', 303);
  return c.html(<EditStorePage store={store} saved={c.req.query('saved') === '1'} />);
});

seller.post('/seller/stores/:id/edit', requireStore, formLimit, async c => {
  const store = c.get('sellerStore');
  if (store.config.schemaVersion === 2) return c.html(<TemplateBuilder store={store} error="Draf sudah memakai template modular." />, 409);
  if (!canEditStore(store.status)) return c.html(<EditStorePage store={store} />, 403);
  const body = await c.req.parseBody({ all: true });
  const parsed = draftForm.safeParse(body);
  if (!parsed.success) return c.html(<EditStorePage store={store} values={displayValues(body)} errors={displayErrors(parsed.error)} />, 422);
  const saved = await saveDraft(c.env.DB, store, c.get('sellerUser').id, parsed.data);
  if (!saved) return c.html(<EditStorePage store={store} values={displayValues(body)}
    errors={{ general: 'Draf berubah sejak halaman ini dibuka.' }} />, 409);
  return c.redirect('/seller/stores/' + store.id + '/edit?saved=1', 303);
});

seller.get('/seller/stores/:id/builder', requireStore, c => c.html(<TemplateBuilder store={c.get('sellerStore')} />));

seller.get('/seller/stores/:id/builder/templates', requireStore, c => c.html(<TemplateGalleryPage store={c.get('sellerStore')} />));

seller.post('/seller/stores/:id/builder/template', requireStore, formLimit, async c => {
  const store = c.get('sellerStore');
  if (!canEditStore(store.status)) return c.html(<TemplateBuilder store={store} />, 403);
  const form = templateForm.safeParse(await c.req.parseBody({ all: true }));
  const template = form.success && findTemplate(form.data.template);
  if (!form.success || !template) return c.html(<TemplateBuilder store={store} error="Pilih dan konfirmasi template yang tersedia." />, 422);
  if (form.data.revision !== store.revision) {
    return c.html(<TemplateBuilder store={store} error="Draf sudah berubah. Muat ulang editor sebelum melanjutkan." />, 409);
  }
  const saved = await writeDraft(c.env.DB, store.id, c.get('sellerUser').id, form.data.revision, applyTemplate(template, store.config));
  if (!saved) return c.html(<TemplateBuilder store={store} error="Draf berubah sebelum template bisa diterapkan." />, 409);
  return c.redirect('/seller/stores/' + store.id + '/builder', 303);
});

seller.post('/seller/stores/:id/builder', requireStore, configLimit, async c => {
  const store = c.get('sellerStore');
  if (!canEditStore(store.status)) return c.json({ message: 'Status toko tidak mengizinkan pengeditan.' }, 403);
  const request = modularRequest.safeParse(await c.req.json().catch(() => null));
  if (!request.success) return c.json({ message: 'Format permintaan editor tidak valid.' }, 422);
  if (store.config.schemaVersion !== 2 || request.data.revision !== store.revision) {
    return c.json({ message: 'Draf berubah di sesi lain. Muat ulang editor sebelum menyimpan.' }, 409);
  }
  const parsed = storefrontConfig.safeParse(request.data.config);
  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    const message = issue.code === 'custom' ? issue.message : 'Periksa bagian yang ditandai. Isi wajib, tautan, atau pilihan tidak valid.';
    return c.json({ message, path: issue.path }, 422);
  }
  const config = parsed.data;
  if (config.schemaVersion !== 2 || config.site.template !== store.config.site.template || !findTemplate(config.site.template)) {
    return c.json({ message: 'Template draf tidak cocok.' }, 422);
  }
  if (!store.config.profile && config.profile?.name === store.name && !config.profile.focus) delete config.profile;
  if (JSON.stringify(config) === JSON.stringify(store.config)) return c.json({ revision: store.revision });
  const saved = await writeDraft(c.env.DB, store.id, c.get('sellerUser').id, request.data.revision, config);
  if (!saved) return c.json({ message: 'Draf berubah di sesi lain. Muat ulang editor sebelum menyimpan.' }, 409);
  return c.json({ revision: store.revision + 1 });
});

seller.get('/seller/stores/:id/preview', requireStore, async c => {
  const store = c.get('sellerStore');
  const offers = await listPublicOffers(c.env.DB, store.id);
  const mobile = c.req.query('device') === 'mobile';
  if (store.config.schemaVersion === 2) {
    const offerSlug = c.req.query('offer');
    const offer = offerSlug ? offers.find(item => item.slug === offerSlug) : undefined;
    const page = !offerSlug ? store.config.site.pages.find(item => item.slug === (c.req.query('page') ?? 'home')) : undefined;
    if (!page && !offer) return c.notFound();
    return c.html(<StorePreview store={store} offers={offers} mobile={mobile} page={page} offer={offer} />);
  }
  return c.html(<StorePreview store={store} offers={offers} mobile={mobile} />);
});

seller.get('/seller/stores/:id/account', requireStore, c => c.html(<SellerAccount
  store={c.get('sellerStore')} expiresAt={c.get('sellerUser').expiresAt} method={c.get('sellerUser').method}
/>));

seller.get('/seller/stores/:id/publish', requireStore, c => c.html(<PublishPage store={c.get('sellerStore')}
  publicUrl={publicStoreUrl(c)} success={c.req.query('result') === 'published'}
/>));

seller.post('/seller/stores/:id/publish', requireStore, formLimit, async c => {
  const store = c.get('sellerStore');
  const parsed = publishForm.safeParse(await c.req.parseBody({ all: true }));
  if (!parsed.success) return c.html(<PublishPage store={store} publicUrl={publicStoreUrl(c)}
    error="Tinjau dan konfirmasi draf sebelum menerbitkan." />, 422);

  const result = await publishDraft(c.env.DB, store, c.get('sellerUser').id, parsed.data);
  if (result === 'published') return c.redirect('/seller/stores/' + store.id + '/publish?result=published', 303);
  const latest = await ownedStore(c.env.DB, c.get('sellerUser').id, store.id);
  if (!latest) return c.notFound();
  const errors = {
    conflict: ['Draf atau versi publik sudah berubah. Tinjau kembali sebelum menerbitkan.', 409],
    unchanged: ['Draf sudah sama dengan versi publik.', 409],
    blocked: ['Status atau persetujuan trial belum mengizinkan penerbitan.', 403],
    incomplete: ['Lengkapi profil dan simpan draf sebelum menerbitkan.', 422],
  } as const;
  const [message, status] = errors[result];
  return c.html(<PublishPage store={latest} publicUrl={publicStoreUrl(c)} error={message} />, status);
});

seller.get('/seller/stores/:id/revisions', requireStore, async c => {
  const before = c.req.query('before');
  const cursor = historyCursor.optional().safeParse(before);
  if (!cursor.success) return c.notFound();
  const store = c.get('sellerStore');
  const history = await listRevisions(c.env.DB, store.id, cursor.data);
  return c.html(<RevisionHistory store={store} {...history} older={cursor.data !== undefined}
    restored={c.req.query('result') === 'restored'}
  />);
});

seller.post('/seller/stores/:id/restore', requireStore, formLimit, async c => {
  const store = c.get('sellerStore');
  const parsed = restoreForm.safeParse(await c.req.parseBody({ all: true }));
  const result = parsed.success
    ? await restoreRevision(c.env.DB, store, c.get('sellerUser').id, parsed.data)
    : 'invalid';
  if (result === 'restored') return c.redirect('/seller/stores/' + store.id + '/revisions?result=restored', 303);
  if (result === 'missing') return c.notFound();

  const latest = await ownedStore(c.env.DB, c.get('sellerUser').id, store.id);
  if (!latest) return c.notFound();
  const history = await listRevisions(c.env.DB, latest.id);
  const errors = {
    conflict: ['Versi publik sudah berubah atau revisi ini sedang tayang. Pilih kembali versi yang akan dipulihkan.', 409],
    blocked: ['Pemulihan versi tersedia untuk etalase yang sedang tayang.', 403],
    incomplete: ['Versi ini tidak dapat dirender dengan pengaturan etalase saat ini.', 422],
    invalid: ['Konfirmasi versi yang akan dipulihkan.', 422],
  } as const;
  const [message, status] = errors[result];
  return c.html(<RevisionHistory store={latest} {...history} error={message} />, status);
});
