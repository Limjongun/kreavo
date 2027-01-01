import type { OfferSummary, PublicStorefront } from '../../../../packages/contracts/storefront';
import type { PropsWithChildren } from 'hono/jsx';
import { html } from 'hono/html';

const offerTypes: Record<OfferSummary['type'], string> = {
  DIGITAL: 'Produk digital', FIXED_SERVICE: 'Jasa', CUSTOM_SERVICE: 'Jasa kustom',
};
const idr = new Intl.NumberFormat('id-ID', {
  style: 'currency', currency: 'IDR', maximumFractionDigits: 0,
});
const demoCovers = new Map([
  ['studio-larik', '/media/studio-larik.webp'],
  ['ruang-rakit', '/media/ruang-rakit.webp'],
]);

function Brand() {
  return <a class="brand" href="/" aria-label="Kreavo, beranda"><span class="brand-mark" aria-hidden="true" />kreavo</a>;
}

function Layout({ title, description, accent, children }: PropsWithChildren<{
  title: string; description: string; accent: 'violet' | 'forest';
}>) {
  return html`<!doctype html>${<html lang="id">
    <head>
      <meta charset="utf-8" />
      <meta name="viewport" content="width=device-width, initial-scale=1" />
      <meta name="robots" content="noindex, nofollow" />
      <meta name="description" content={description} />
      <title>{title}</title>
      <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
      <link rel="stylesheet" href="/theme.css" />
      <link rel="stylesheet" href="/storefront.css" />
      <script type="module" src="/storefront.js"></script>
    </head>
    <body class={accent === 'forest' ? 'lime-store' : 'blue-store'}>
      <header class="container site-nav">
        <Brand />
        <nav aria-label="Navigasi utama"><a href="/#etalase">Contoh etalase</a></nav>
        <a class="button button-outline" href="/app">Coba demo <span aria-hidden="true">↗</span></a>
      </header>
      <main class="container">{children}</main>
      <footer class="container site-footer">
        <Brand />
        <p>Etalase dibuat dengan Kreavo.</p>
        <a class="quiet-link" href="/#etalase">Lihat etalase lain <span aria-hidden="true">↗</span></a>
      </footer>
    </body>
  </html>}`;
}

function OfferPrice({ offer }: { offer: OfferSummary }) {
  return <strong class="offer-price">{offer.priceIdr === null ? 'Sesuai penawaran' : idr.format(offer.priceIdr)}</strong>;
}

function OfferCover({ type }: { type: OfferSummary['type'] }) {
  return <div aria-hidden="true" class={type === 'DIGITAL' ? 'offer-cover cover-digital' : 'offer-cover cover-service'}>
    <span>{type === 'DIGITAL' ? '✦' : '◒'}</span>
  </div>;
}

export function StoreView({ store, offer }: { store: PublicStorefront; offer?: OfferSummary }) {
  if (store.config.schemaVersion !== 1) throw new Error('Expected a legacy storefront');
  const url = '/t/' + store.slug;
  const { hero, theme } = store.config;
  if (offer) return <Layout
    title={offer.name + ' | ' + store.name} description={offer.description} accent={theme.accent}
  >
    <nav class="breadcrumbs" aria-label="Jejak halaman">
      <a href="/#etalase">Etalase</a><span aria-hidden="true">/</span><a href={url}>{store.name}</a>
    </nav>
    <article class="offer-detail">
      <OfferCover type={offer.type} />
      <div class="offer-meta">
        <p class="store-label">{offerTypes[offer.type]}</p>
        <h1>{offer.name}</h1>
        <p class="offer-description">{offer.description}</p>
        <OfferPrice offer={offer} />
        <p class="demo-note">Pemesanan belum tersedia di trial.</p>
        <a class="button button-outline" href={url}>← Kembali ke katalog</a>
      </div>
    </article>
  </Layout>;

  return <Layout title={store.name + ' | Kreavo'} description={hero.description} accent={theme.accent}>
    <nav class="breadcrumbs" aria-label="Jejak halaman">
      <a href="/#etalase">Contoh etalase</a><span aria-hidden="true">/</span><span aria-current="page">{store.name}</span>
    </nav>
    <StorefrontContent store={store} />
  </Layout>;
}

export function StorefrontContent({ store, preview = false }: { store: PublicStorefront; preview?: boolean }) {
  if (store.config.schemaVersion !== 1) throw new Error('Expected a legacy storefront');
  const { hero, theme } = store.config;
  const url = '/t/' + store.slug;
  const cover = demoCovers.get(store.slug);
  const Title = preview ? 'h2' : 'h1';

  return <div class={theme.accent === 'forest' ? 'store-content lime-store' : 'store-content blue-store'}>
    <section class="store-hero" aria-labelledby="store-title">
      <div class="store-intro">
        <p class="store-label">{store.name}</p>
        <Title id="store-title">{hero.title}</Title>
        <p>{hero.description}</p>
        {store.offers.length > 0 && <a class="button button-lime" href="#katalog">Lihat katalog <span aria-hidden="true">↓</span></a>}
      </div>
      <div class="store-hero-cover" aria-hidden="true">
        {cover ? <img src={cover} alt="" width="960" height="540" /> : <span class="cover-star">✦</span>}
      </div>
    </section>
    <section class="catalog" id="katalog" aria-labelledby="catalog-title">
      <div class="catalog-heading">
        <h2 id="catalog-title">Katalog</h2><p>{store.offers.length} penawaran</p>
      </div>
      {store.offers.length === 0 && <p>Belum ada penawaran.</p>}
      <div class="catalog-grid">
        {store.offers.map(item => {
          const content = <>
            <OfferCover type={item.type} />
            <div class="offer-content">
              <p class="store-label">{offerTypes[item.type]}</p>
              <h3>{item.name}{!preview && <span aria-hidden="true">↗</span>}</h3>
              <p>{item.description}</p>
              <OfferPrice offer={item} />
            </div>
          </>;
          return <article key={item.slug} class="offer-card">
            {preview ? content : <a href={url + '/p/' + item.slug}>{content}</a>}
          </article>;
        })}
      </div>
    </section>
  </div>;
}

export function Notice({ title, message }: { title: string; message: string }) {
  return <Layout title={title + ' | Kreavo'} description={message} accent="violet">
    <section class="notice dark-surface">
      <h1>{title}</h1><p>{message}</p><a class="button button-lime" href="/">Kembali ke beranda <span aria-hidden="true">↗</span></a>
    </section>
  </Layout>;
}
