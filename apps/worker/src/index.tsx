import { Hono } from 'hono';
import { requestId } from 'hono/request-id';
import { secureHeaders } from 'hono/secure-headers';
import type { PublicStorefront } from '../../../packages/contracts/storefront';
import { findPublicStorefront } from './stores/repository';
import { ModularView, siteLinks } from './stores/site-view';
import { TemplateGallery } from './stores/template-gallery';
import { templates } from './stores/templates';
import { Notice, StoreView } from './stores/view';

import type { Env, RequestContext } from './env';
import { seller } from './seller/routes';

const app = new Hono<Env>();
app.use('*', requestId({ headerName: '' }));
app.use('*', secureHeaders({
  overwrite: false,
  contentSecurityPolicy: {
    defaultSrc: ["'self'"],
    imgSrc: ["'self'", 'https:'],
    objectSrc: ["'none'"],
    frameAncestors: ["'none'"],
    baseUri: ["'none'"],
  },
}));
app.use('*', async (c, next) => {
  await next();
  c.header('X-Robots-Tag', 'noindex, nofollow');
  c.header('Cache-Control', 'no-store');
});

function isApi(c: RequestContext) {
  return c.req.path === '/api' || c.req.path.startsWith('/api/');
}

app.notFound(c => isApi(c)
  ? c.json({ error: { code: 'NOT_FOUND', message: 'Endpoint tidak ditemukan.' }, requestId: c.get('requestId') }, 404)
  : c.html(<Notice title="Halaman tidak ditemukan" message="Periksa alamat yang kamu buka." />, 404));

app.onError((error, c) => {
  console.error({ event: 'worker_error', requestId: c.get('requestId'), type: error.name });
  const message = 'Layanan sementara tidak tersedia.';
  return isApi(c)
    ? c.json({ error: { code: 'UNAVAILABLE', message }, requestId: c.get('requestId') }, 503)
    : c.html(<Notice title="Layanan sedang terganggu" message={message} />, 503);
});

app.get('/api/v1/health', c => c.json({
  data: { service: 'kreavo', environment: c.env.APP_ENV, status: 'ok' },
  requestId: c.get('requestId'),
}));

app.get('/api/v1/ready', async c => {
  await c.env.DB.prepare(`
    SELECT
      (SELECT id FROM stores LIMIT 1),
      (SELECT auth_method FROM seller_sessions LIMIT 1),
      (SELECT email FROM seller_identities LIMIT 1),
      (SELECT verified_at FROM seller_credentials LIMIT 1),
      (SELECT attempted_at FROM seller_password_attempts LIMIT 1),
      (SELECT email FROM seller_invites LIMIT 1),
      (SELECT image_url FROM offers LIMIT 1)
  `).first();
  return c.json({ data: { status: 'ready', database: 'ready' }, requestId: c.get('requestId') });
});

app.get('/api/v1/public/stores/:slug', async c => {
  const data = await findPublicStorefront(c.env.DB, c.req.param('slug'));
  return data ? c.json({ data, requestId: c.get('requestId') }) : c.notFound();
});

function renderStore(c: RequestContext, store: PublicStorefront, root: string) {
  const offerSlug = c.req.param('offer');
  const pageSlug = c.req.param('page');
  const offer = offerSlug ? store.offers.find(item => item.slug === offerSlug) : undefined;
  if (offerSlug && !offer) return c.notFound();
  if (store.config.schemaVersion === 1) return pageSlug ? c.notFound() : c.html(<StoreView store={store} offer={offer} />);
  const page = offer ? undefined : store.config.site.pages.find(item => item.slug === (pageSlug ?? 'home'));
  if (!offer && (!page || pageSlug === 'home')) return c.notFound();
  return c.html(<ModularView store={{ ...store, config: store.config }} links={siteLinks(root)} page={page} offer={offer} />);
}

async function publicStore(c: RequestContext) {
  const slug = c.req.param('slug');
  if (!slug) return c.notFound();
  const store = await findPublicStorefront(c.env.DB, slug);
  return store ? renderStore(c, store, '/t/' + slug) : c.notFound();
}

function templateStore(c: RequestContext) {
  const template = templates.find(item => item.id === c.req.param('template'));
  return template ? renderStore(c, template.demo(), '/templates/' + template.id) : c.notFound();
}

app.get('/t/:slug', publicStore);
app.get('/t/:slug/pages/:page', publicStore);
app.get('/t/:slug/p/:offer', publicStore);
app.get('/templates', c => c.html(<TemplateGallery />));
app.get('/templates/:template', templateStore);
app.get('/templates/:template/pages/:page', templateStore);
app.get('/templates/:template/p/:offer', templateStore);

async function renderShell(c: RequestContext) {
  const request = new Request(new URL('/', c.req.url), c.req.raw);
  const asset = await c.env.ASSETS.fetch(request);
  // The asset response has immutable headers, so copy them before middleware runs.
  return new Response(asset.body, asset);
}

app.route('/', seller);

app.get('/', renderShell);
app.get('/app', renderShell);

export default app;
