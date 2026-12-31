import { html } from 'hono/html';
import type { SiteBlock, SitePage, StoreSite } from '../../../../packages/contracts/site-builder';
import type { ModularStorefront, OfferSummary } from '../../../../packages/contracts/storefront';

type Links = {
  page: (slug: string) => string;
  offer: (slug: string) => string;
};
const idr = new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 });
const categories: Record<OfferSummary['type'], string> = {
  DIGITAL: 'Produk digital', FIXED_SERVICE: 'Jasa', CUSTOM_SERVICE: 'Jasa kustom',
};

export function siteLinks(root: string): Links {
  return {
    page: slug => slug === 'home' ? root : root + '/pages/' + slug,
    offer: slug => root + '/p/' + slug,
  };
}

function Action({ label, link, links }: { label: string; link: string; links: Links }) {
  if (!label || !link) return null;
  const href = link.startsWith('page:') ? links.page(link.slice(5)) : link;
  return <a class="mod-action" href={href}>{label}<span aria-hidden="true">↗</span></a>;
}

function PageLinks({ pages, links, current }: { pages: SitePage[]; links: Links; current?: string }) {
  return <>{pages.filter(page => page.showInNav).map(page =>
    <a key={page.slug} href={links.page(page.slug)} aria-current={current === page.slug ? 'page' : undefined}>{page.title}</a>
  )}</>;
}

function SiteHeader({ store, links, current }: { store: ModularStorefront; links: Links; current?: string }) {
  const { header, pages } = store.config.site;
  return <header class="mod-header">
    <a class="mod-brand" href={links.page('home')}>
      {header.style === 'mark' && <span aria-hidden="true">✳</span>}{header.brand || store.name}
    </a>
    {header.links && pages.some(page => page.showInNav) && <nav class="mod-nav" aria-label="Menu toko">
      <PageLinks pages={pages} links={links} current={current} />
    </nav>}
    <Action label={header.buttonLabel} link={header.buttonLink} links={links} />
  </header>;
}

function SiteFooter({ site, name, links }: { site: StoreSite; name: string; links: Links }) {
  const { footer, pages } = site;
  return <footer class="mod-footer">
    <div><strong>{footer.title || name}</strong>
      {footer.body && <p>{footer.body}</p>}
      {footer.email && <a href={'mailto:' + footer.email}>{footer.email}</a>}
    </div>
    {footer.links && pages.some(page => page.showInNav) && <nav class="mod-footer-nav" aria-label="Tautan footer">
      <PageLinks pages={pages} links={links} />
    </nav>}
    <Action label={footer.buttonLabel} link={footer.buttonLink} links={links} />
    <a class="mod-credit" href="/">Dibuat dengan Kreavo</a>
  </footer>;
}

function Price({ offer }: { offer: OfferSummary }) {
  return <strong class="mod-price">{offer.priceIdr === null ? 'Sesuai penawaran' : idr.format(offer.priceIdr)}</strong>;
}

function OfferArt({ offer }: { offer: OfferSummary }) {
  return <div class={'mod-offer-art ' + (offer.type === 'DIGITAL' ? 'has-art-digital' : 'has-art-service')} aria-hidden="true">
    <span>{offer.type === 'DIGITAL' ? '✳' : '◒'}</span>
  </div>;
}

function Catalog({ props, offers, links, id }: {
  props: Extract<SiteBlock, { type: 'catalog' }>['props']; offers: OfferSummary[]; links: Links; id: string;
}) {
  const items = props.category === 'all' ? offers : offers.filter(offer =>
    props.category === 'digital' ? offer.type === 'DIGITAL' : offer.type !== 'DIGITAL');
  return <section class="mod-catalog" aria-labelledby={id + '-heading'} data-catalog>
    <div class="mod-catalog-head">
      <div><h2 id={id + '-heading'}>{props.title}</h2>{props.body && <p>{props.body}</p>}</div>
      {props.search && items.length > 0 && <label class="mod-search" hidden data-catalog-search>
        <span>Cari penawaran</span><input type="search" placeholder="Nama atau jenis penawaran" />
      </label>}
    </div>
    {items.length === 0 && <p class="mod-empty">Belum ada penawaran yang ditampilkan.</p>}
    <ul class={'mod-offers mod-offers-' + props.layout}>
      {items.map(offer => <li key={offer.slug} data-offer>
        <a href={links.offer(offer.slug)} class="mod-offer">
          <OfferArt offer={offer} />
          <div class="mod-offer-copy">
            <span class="mod-tag">{categories[offer.type]}</span>
            <h3>{offer.name}</h3><p>{offer.description}</p><Price offer={offer} />
          </div>
        </a>
      </li>)}
    </ul>
    <p class="mod-empty" data-catalog-empty role="status" hidden>Tidak ada penawaran yang cocok.</p>
  </section>;
}

function BlockView({ block, store, links, primary }: {
  block: SiteBlock; store: ModularStorefront; links: Links; primary?: boolean;
}) {
  const id = 'bagian-' + block.id;
  switch (block.type) {
    case 'hero': {
      const { props } = block;
      const Heading = primary ? 'h1' : 'h2';
      return <section class={'mod-hero mod-art-' + props.artwork} aria-labelledby={id + '-heading'}>
        <div class="mod-hero-copy">
          {props.eyebrow && <span class="mod-tag">{props.eyebrow}</span>}
          <Heading id={id + '-heading'}>{props.title}</Heading>
          {props.body && <p>{props.body}</p>}
          <Action label={props.buttonLabel} link={props.buttonLink} links={links} />
        </div>
        {props.artwork === 'stack' && <div class="mod-hero-art" aria-hidden="true">
          <span class="mod-art-card mod-art-back" /><span class="mod-art-card mod-art-mid" />
          <span class="mod-art-card mod-art-front"><i>✳</i></span>
        </div>}
        {props.artwork === 'photo' && <img class="mod-hero-photo" src="/media/studio-larik.webp" alt="" width="1120" height="630" />}
      </section>;
    }
    case 'catalog':
      return <Catalog props={block.props} offers={store.offers} links={links} id={id} />;
    case 'feature':
      return <section class={'mod-feature mod-tone-' + block.props.tone}>
        <div>
          {block.props.eyebrow && <span class="mod-tag">{block.props.eyebrow}</span>}
          <h2>{block.props.title}</h2>{block.props.body && <p>{block.props.body}</p>}
        </div>
        <Action label={block.props.buttonLabel} link={block.props.buttonLink} links={links} />
      </section>;
    case 'text':
      return <section class={'mod-text mod-tone-' + block.props.tone}>
        <h2>{block.props.title}</h2><p>{block.props.body}</p>
      </section>;
    case 'faq':
      return <details class="mod-faq"><summary>{block.props.question}</summary><p>{block.props.answer}</p></details>;
    case 'contact':
      return <section class="mod-contact">
        <h2>{block.props.title}</h2>
        {block.props.body && <p>{block.props.body}</p>}
        <div class="mod-contact-actions">
          {block.props.email && <a class="mod-action" href={'mailto:' + block.props.email}>Email<span aria-hidden="true">↗</span></a>}
          {block.props.whatsapp && <a class="mod-action" href={'https://wa.me/' + block.props.whatsapp}>WhatsApp<span aria-hidden="true">↗</span></a>}
        </div>
      </section>;
  }
}

export function SiteContent({ store, links, page, offer }: {
  store: ModularStorefront; links: Links; page?: SitePage; offer?: OfferSummary;
}) {
  const { appearance } = store.config.site;
  const blocks = page?.blocks.filter(block => block.visible) ?? [];
  return <div class={`mod-store mod-accent-${store.config.theme.accent} mod-font-${appearance.typeface} mod-space-${appearance.spacing}`}>
    <div class="mod-inner">
      <SiteHeader store={store} links={links} current={page?.slug} />
      <div class="mod-body">
        {offer ? <article class="mod-offer-detail">
          <OfferArt offer={offer} />
          <div>
            <a class="mod-back" href={links.page(store.config.site.pages.find(item => item.blocks.some(block =>
              block.type === 'catalog' && block.visible))?.slug ?? 'home')}>← Kembali ke etalase</a>
            <p class="mod-tag">{categories[offer.type]}</p>
            <h1>{offer.name}</h1>
            <p>{offer.description}</p>
            <Price offer={offer} />
            <p class="mod-offer-note">Pemesanan belum tersedia di trial.</p>
          </div>
        </article> : <>
          {blocks[0]?.type !== 'hero' && <h1 class="mod-page-title">{page?.title ?? store.name}</h1>}
          {blocks.length === 0 && <p class="mod-empty">Konten halaman ini sedang disiapkan.</p>}
          {blocks.map((block, index) => <BlockView key={block.id} block={block} store={store} links={links} primary={index === 0} />)}
        </>}
      </div>
      <SiteFooter site={store.config.site} name={store.name} links={links} />
    </div>
  </div>;
}

export function ModularView({ store, links, page, offer }: {
  store: ModularStorefront; links: Links; page?: SitePage; offer?: OfferSummary;
}) {
  const hero = page?.blocks.find(block => block.type === 'hero' && block.visible);
  const title = offer?.name ?? (hero?.type === 'hero' ? hero.props.title : page?.title);
  const description = offer?.description ?? (hero?.type === 'hero' ? hero.props.body : '');
  return html`<!doctype html>${<html lang="id">
    <head>
      <meta charset="utf-8" />
      <meta name="viewport" content="width=device-width, initial-scale=1" />
      <meta name="robots" content="noindex, nofollow" />
      {description && <meta name="description" content={description} />}
      <title>{title ? title + ' · ' + store.name : store.name}</title>
      <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
      <link rel="stylesheet" href="/theme.css" />
      <link rel="stylesheet" href="/template.css" />
      <script type="module" src="/storefront.js"></script>
    </head>
    <body class="mod-document"><main><SiteContent store={store} links={links} page={page} offer={offer} /></main></body>
  </html>}`;
}
