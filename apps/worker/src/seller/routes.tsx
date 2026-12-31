import { Hono, type MiddlewareHandler } from 'hono';
import { bodyLimit } from 'hono/body-limit';
import { deleteCookie, getSignedCookie, setSignedCookie } from 'hono/cookie';
import { z } from 'zod';
import { siteLimits, templateId } from '../../../../packages/contracts/site-builder';
import { storefrontConfig } from '../../../../packages/contracts/storefront';
import type { Env, RequestContext } from '../env';
import { listPublicOffers } from '../stores/repository';
import { applyTemplate, templates } from '../stores/templates';
import { TemplateBuilder } from './builder';
import { authIntent, googleConfig, googleFlowCookie, googleFlowOptions, readGoogleFlow, startGoogle, verifyGoogleCode } from './google';
import { createSession, currentUser, endSession, isLocal, resolveIdentity } from './identity';
import { canEditStore, createStore, draftForm, ownedStore, saveDraft, storeForm, writeDraft } from './stores';
import { CreateStorePage, SellerLogin, type AuthIntent, type FormErrors, type FormValues } from './view';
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
  // Native same-origin form POSTs need a non-opaque Origin. OAuth redirects suppress the Referer.
  c.header('Referrer-Policy', c.req.path.startsWith('/auth/') ? 'no-referrer' : 'same-origin');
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

function loginPage(c: RequestContext, intent: AuthIntent) {
  const status = c.req.query('login');
  const error = status === 'denied' || status === 'failed' ? loginMessages[status] : undefined;
  const mode = isLocal(c) ? 'local' : googleConfig(c) ? 'google' : 'closed';
  return c.html(<SellerLogin mode={mode} intent={intent} error={error} />);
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
  const parsed = localForm.safeParse(await c.req.parseBody({ all: true }));
  if (!parsed.success) return c.html(<SellerLogin mode="local" error="Pilih akun uji yang tersedia." />, 422);
  const user = await resolveIdentity(c.env.DB, 'urn:kreavo:local', parsed.data.persona);
  return user && await createSession(c, user.id) ? c.redirect('/seller', 303) : c.text('Akses ditolak.', 403);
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
    identity = await verifyGoogleCode(config, flow, code);
  } catch {
    return c.redirect(entry + '?login=failed', 303);
  }
  if (!identity) return c.redirect(entry + '?login=denied', 303);
  const user = await resolveIdentity(c.env.DB, identity.issuer, identity.subject);
  if (!user || !await createSession(c, user.id)) return c.redirect(entry + '?login=denied', 303);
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

seller.post('/seller/stores/:id/builder/template', requireStore, formLimit, async c => {
  const store = c.get('sellerStore');
  if (!canEditStore(store.status)) return c.html(<TemplateBuilder store={store} />, 403);
  const form = templateForm.safeParse(await c.req.parseBody({ all: true }));
  const template = form.success && templates.find(item => item.id === form.data.template);
  if (!form.success || !template) return c.html(<TemplateBuilder store={store} error="Pilih dan konfirmasi template yang tersedia." />, 422);
  if (store.config.schemaVersion === 2 || form.data.revision !== store.revision) {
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
  if (config.schemaVersion !== 2 || config.site.template !== store.config.site.template) {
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
  store={c.get('sellerStore')} expiresAt={c.get('sellerUser').expiresAt} local={isLocal(c)}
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
