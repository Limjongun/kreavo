import type { OfferSummary, PublicStorefront } from '../../../../packages/contracts/storefront';
import type { PropsWithChildren } from 'hono/jsx';

const offerTypes: Record<OfferSummary['type'], string> = {
  DIGITAL: 'Produk digital', FIXED_SERVICE: 'Jasa', CUSTOM_SERVICE: 'Jasa kustom',
};
const idr = new Intl.NumberFormat('id-ID', {
  style: 'currency', currency: 'IDR', maximumFractionDigits: 0,
});

function Layout({ title, description, accent, children }: PropsWithChildren<{
  title: string; description: string; accent: 'violet' | 'forest';
}>) {
  return <html lang="id">
    <head>
      <meta charset="utf-8" />
      <meta name="viewport" content="width=device-width, initial-scale=1" />
      <meta name="robots" content="noindex, nofollow" />
      <meta name="description" content={description} />
      <title>{title}</title>
      <link rel="stylesheet" href="/storefront.css" />
    </head>
    <body class={accent}>
      <header class="top"><a href="/" aria-label="Beranda Kreavo">Kreavo</a><span>Etalase demo</span></header>
      <main>{children}</main>
    </body>
  </html>;
}

function OfferPrice({ offer }: { offer: OfferSummary }) {
  return <strong>{offer.priceIdr === null ? 'Sesuai penawaran' : idr.format(offer.priceIdr)}</strong>;
}

export function StoreView({ store, offer }: { store: PublicStorefront; offer?: OfferSummary }) {
  const url = '/t/' + store.slug;
  const { hero, theme } = store.config;
  if (offer) return <Layout
    title={offer.name + ' | ' + store.name} description={offer.description} accent={theme.accent}
  >
    <a class="back" href={url}>← Kembali ke {store.name}</a>
    <section class="hero">
      <p class="label">{offerTypes[offer.type]}</p>
      <h1>{offer.name}</h1>
      <p>{offer.description}</p>
      <OfferPrice offer={offer} />
    </section>
  </Layout>;

  return <Layout title={store.name + ' | Kreavo'} description={hero.description} accent={theme.accent}>
    <section class="hero">
      <p class="label">{store.name}</p>
      <h1>{hero.title}</h1>
      <p>{hero.description}</p>
    </section>
    <section aria-labelledby="catalog">
      <h2 id="catalog">Katalog</h2>
      {store.offers.length === 0 && <p>Belum ada penawaran.</p>}
      <div class="grid">
        {store.offers.map(item => <article key={item.slug}>
          <p class="label">{offerTypes[item.type]}</p>
          <h3><a href={url + '/p/' + item.slug}>{item.name}</a></h3>
          <p>{item.description}</p>
          <OfferPrice offer={item} />
        </article>)}
      </div>
    </section>
  </Layout>;
}

export function Notice({ title, message }: { title: string; message: string }) {
  return <Layout title={title + ' | Kreavo'} description={message} accent="violet">
    <section class="hero"><h1>{title}</h1><p>{message}</p><a href="/">Kembali ke beranda</a></section>
  </Layout>;
}
