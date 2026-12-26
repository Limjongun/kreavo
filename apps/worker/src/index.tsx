import { Hono } from 'hono';
import { requestId } from 'hono/request-id';
import { secureHeaders } from 'hono/secure-headers';
import { findPublicStorefront } from './stores/repository';
import { Notice, StoreView } from './stores/view';

import type { Env, RequestContext } from './env';
import { seller } from './seller/routes';

const app = new Hono<Env>();
app.use('*', requestId({ headerName: '' }));
app.use('*', secureHeaders({
  overwrite: false,
  contentSecurityPolicy: {
    defaultSrc: ["'self'"],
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
    SELECT (SELECT id FROM stores LIMIT 1), (SELECT token_hash FROM seller_sessions LIMIT 1)
  `).first();
  return c.json({ data: { status: 'ready', database: 'ready' }, requestId: c.get('requestId') });
});

app.get('/api/v1/public/stores/:slug', async c => {
  const data = await findPublicStorefront(c.env.DB, c.req.param('slug'));
  return data ? c.json({ data, requestId: c.get('requestId') }) : c.notFound();
});

app.get('/t/:slug', async c => {
  const store = await findPublicStorefront(c.env.DB, c.req.param('slug'));
  return store ? c.html(<StoreView store={store} />) : c.notFound();
});

app.get('/t/:slug/p/:offer', async c => {
  const store = await findPublicStorefront(c.env.DB, c.req.param('slug'));
  const offer = store?.offers.find(item => item.slug === c.req.param('offer'));
  return store && offer ? c.html(<StoreView store={store} offer={offer} />) : c.notFound();
});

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
