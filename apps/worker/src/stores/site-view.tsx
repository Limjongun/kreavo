import { html } from 'hono/html';
import type { BlockProps, SiteBlock, SitePage, StoreSite } from '../../../../packages/contracts/site-builder';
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
  const { header, pages, announcement } = store.config.site;
  const brand = header.brand || store.name;
  const initial = Array.from(brand.trim())[0]?.toUpperCase() ?? '✦';
  return <>
    {announcement?.text && <div class={'mod-announce mod-announce-' + announcement.tone}>
      <span>{announcement.text}</span>
      <Action label={announcement.buttonLabel} link={announcement.buttonLink} links={links} />
    </div>}
    <header class={'mod-header' + (header.sticky ? ' is-sticky' : '')}>
      <a class="mod-brand" href={links.page('home')}>
        {header.style === 'mark' && <span aria-hidden="true">{initial}</span>}{brand}
      </a>
      {header.links && pages.some(page => page.showInNav) && <nav class="mod-nav" aria-label="Menu toko">
        <PageLinks pages={pages} links={links} current={current} />
      </nav>}
      <Action label={header.buttonLabel} link={header.buttonLink} links={links} />
    </header>
  </>;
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
  const kind = offer.type === 'DIGITAL' ? 'has-art-digital' : 'has-art-service';
  if (offer.image) {
    return <div class={'mod-offer-art has-photo ' + kind}>
      <img src={offer.image} alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer" />
    </div>;
  }
  return <div class={'mod-offer-art ' + kind} aria-hidden="true">
    <span>{offer.type === 'DIGITAL' ? '✳' : '◒'}</span>
  </div>;
}

function Catalog({ props, offers, links, id }: {
  props: BlockProps<'catalog'>; offers: OfferSummary[]; links: Links; id: string;
}) {
  const items = props.category === 'all' ? offers : offers.filter(offer =>
    props.category === 'digital' ? offer.type === 'DIGITAL' : offer.type !== 'DIGITAL');
  const kinds = Array.from(new Set(items.map(offer => offer.type === 'DIGITAL' ? 'digital' : 'services')));
  const tools = (props.search || props.sort || (props.filters && kinds.length > 1)) && items.length > 0;
  return <section class={'mod-catalog mod-catalog-' + props.layout + ' mod-catalog-card-' + props.card} aria-labelledby={id + '-heading'} data-catalog>
    <div class="mod-catalog-head">
      <div><h2 id={id + '-heading'}>{props.title}</h2>{props.body && <p>{props.body}</p>}</div>
      {tools && <div class="mod-catalog-tools" data-catalog-tools hidden>
        {props.filters && kinds.length > 1 && <div class="mod-filters" role="group" aria-label="Filter jenis penawaran">
          <button type="button" class="mod-filter" data-filter="all" aria-pressed="true">Semua</button>
          {kinds.includes('digital') && <button type="button" class="mod-filter" data-filter="digital" aria-pressed="false">Produk digital</button>}
          {kinds.includes('services') && <button type="button" class="mod-filter" data-filter="services" aria-pressed="false">Jasa</button>}
        </div>}
        {props.search && <label class="mod-search" data-catalog-search>
          <span>Cari penawaran</span><input type="search" placeholder="Nama atau jenis penawaran" data-catalog-input />
        </label>}
        {props.sort && <label class="mod-sort">
          <span>Urutkan</span><select data-catalog-sort>
            <option value="default">Pilihan toko</option>
            <option value="name-asc">Nama A–Z</option>
            <option value="name-desc">Nama Z–A</option>
            <option value="price-asc">Harga terendah</option>
            <option value="price-desc">Harga tertinggi</option>
          </select>
        </label>}
      </div>}
    </div>
    {items.length === 0 && <p class="mod-empty">Belum ada penawaran yang ditampilkan.</p>}
    <ul class={'mod-offers mod-offers-' + props.layout + ' mod-card-' + props.card + ' mod-cols-' + props.columns}>
      {items.map(offer => {
        const kind = offer.type === 'DIGITAL' ? 'digital' : 'services';
        return <li key={offer.slug} data-offer data-kind={kind}
          data-price={offer.priceIdr === null ? '' : String(offer.priceIdr)} data-name={offer.name.toLocaleLowerCase('id-ID')}>
          <a href={links.offer(offer.slug)} class="mod-offer">
            <OfferArt offer={offer} />
            <div class="mod-offer-copy">
              <span class="mod-tag">{categories[offer.type]}</span>
              <h3>{offer.name}</h3><p>{offer.description}</p>
              <div class="mod-offer-foot">
                <Price offer={offer} />
                <span class="mod-offer-go" aria-hidden="true">Lihat detail <i>↗</i></span>
              </div>
            </div>
          </a>
        </li>;
      })}
    </ul>
    <p class="mod-empty" data-catalog-empty role="status" hidden>Tidak ada penawaran yang cocok.</p>
  </section>;
}

function HeroArt({ artwork, title }: { artwork: BlockProps<'hero'>['artwork']; title: string }) {
  if (artwork === 'stack') return <div class="mod-hero-art mod-art-stack" aria-hidden="true">
    <span class="mod-art-card mod-art-back" /><span class="mod-art-card mod-art-mid" />
    <span class="mod-art-card mod-art-front"><i>✳</i></span>
  </div>;
  if (artwork === 'bento') return <div class="mod-hero-art mod-hero-art-bento" aria-hidden="true">
    <span class="mod-bento-tile mod-bento-a"><i>Aa</i></span>
    <span class="mod-bento-tile mod-bento-b"><i>◐</i></span>
    <span class="mod-bento-tile mod-bento-c"><i>▦</i></span>
    <span class="mod-bento-tile mod-bento-d"><i>↗</i></span>
  </div>;
  if (artwork === 'orbit') return <div class="mod-hero-art mod-hero-art-orbit" aria-hidden="true">
    <span class="mod-orbit-ring mod-orbit-1" /><span class="mod-orbit-ring mod-orbit-2" /><span class="mod-orbit-ring mod-orbit-3" />
    <span class="mod-orbit-core"><i>✳</i></span>
    <span class="mod-orbit-dot mod-orbit-dot-a" /><span class="mod-orbit-dot mod-orbit-dot-b" />
  </div>;
  if (artwork === 'words') {
    const words = title.trim().split(/\s+/);
    const word = (words[words.length - 1] ?? title).replace(/[.,!?;:]+$/u, '');
    return <div class="mod-hero-art mod-hero-art-words" aria-hidden="true"><span>{word.slice(0, 10)}</span></div>;
  }
  if (artwork === 'cards') return <div class="mod-hero-art mod-hero-art-cards" aria-hidden="true">
    <span class="mod-fan-card mod-fan-back"><i>◆</i></span>
    <span class="mod-fan-card mod-fan-mid"><i>✦</i></span>
    <span class="mod-fan-card mod-fan-front"><i>★</i><b /><b /><b /></span>
  </div>;
  if (artwork === 'window') return <div class="mod-hero-art mod-hero-art-window" aria-hidden="true">
    <span class="mod-win-bar"><i /><i /><i /></span>
    <span class="mod-win-side"><i /><i /><i /><i /></span>
    <span class="mod-win-main">
      <i class="mod-win-line is-strong" /><i class="mod-win-line" /><i class="mod-win-line is-short" />
      <span class="mod-win-tiles"><i /><i /><i /></span>
    </span>
  </div>;
  if (artwork === 'route') return <div class="mod-hero-art mod-hero-art-route" aria-hidden="true">
    <span class="mod-route-loop" />
    <span class="mod-route-pin mod-route-pin-a"><i>1</i></span>
    <span class="mod-route-pin mod-route-pin-b"><i>2</i></span>
    <span class="mod-route-pin mod-route-pin-c"><i>3</i></span>
    <span class="mod-route-compass"><i>✦</i></span>
  </div>;
  if (artwork === 'meter') return <div class="mod-hero-art mod-hero-art-meter" aria-hidden="true">
    <span class="mod-meter-dial"><i>82</i></span>
    <span class="mod-meter-bars"><i /><i /><i /><i /></span>
  </div>;
  if (artwork === 'wave') return <div class="mod-hero-art mod-hero-art-wave" aria-hidden="true">
    <span class="mod-wave-bars">{[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13].map(index => <i key={index} />)}</span>
    <span class="mod-vinyl"><b /></span>
  </div>;
  if (artwork === 'journal') return <div class="mod-hero-art mod-hero-art-journal" aria-hidden="true">
    <span class="mod-journal-page mod-journal-left"><i /><i /><i /><i /><i /><i /></span>
    <span class="mod-journal-page mod-journal-right"><i /><i /><i /><i /><b /></span>
    <span class="mod-journal-ribbon" />
  </div>;
  if (artwork === 'bloom') return <div class="mod-hero-art mod-hero-art-bloom" aria-hidden="true">
    <span /><span /><span /><span /><span /><i>✳</i>
  </div>;
  if (artwork === 'timeline') return <div class="mod-hero-art mod-hero-art-timeline" aria-hidden="true">
    <span class="mod-tl-bar"><i /><i /><i /></span>
    <span class="mod-tl-track mod-tl-a"><i /><i /><i /><i /></span>
    <span class="mod-tl-track mod-tl-b"><i /><i /></span>
    <span class="mod-tl-track mod-tl-c"><i /></span>
    <span class="mod-tl-playhead" />
  </div>;
  if (artwork === 'pattern') return <div class="mod-hero-art mod-hero-art-pattern" aria-hidden="true">
    <span /><span /><span /><span />
  </div>;
  if (artwork === 'chat') return <div class="mod-hero-art mod-hero-art-chat" aria-hidden="true">
    <span class="mod-bubble mod-bubble-a"><i>Halo!</i><b /></span>
    <span class="mod-bubble mod-bubble-b"><i>Hello!</i><b /></span>
    <span class="mod-bubble mod-bubble-c"><i>¡Hola!</i><b /></span>
  </div>;
  if (artwork === 'sheet') return <div class="mod-hero-art mod-hero-art-sheet" aria-hidden="true">
    <span class="mod-sticker s1">★</span><span class="mod-sticker s2">●</span><span class="mod-sticker s3">✦</span>
    <span class="mod-sticker s4">♥</span><span class="mod-sticker s5">◆</span><span class="mod-sticker s6">☺</span>
  </div>;
  if (artwork === 'sprout') return <div class="mod-hero-art mod-hero-art-sprout" aria-hidden="true">
    <span class="mod-sprout-pot" /><span class="mod-sprout-soil" />
    <span class="mod-sprout-stem" /><span class="mod-sprout-leaf mod-sprout-leaf-a" /><span class="mod-sprout-leaf mod-sprout-leaf-b" /><span class="mod-sprout-leaf mod-sprout-leaf-c" />
    <span class="mod-sprout-drop mod-sprout-drop-a" /><span class="mod-sprout-drop mod-sprout-drop-b" />
  </div>;
  if (artwork === 'dripper') return <div class="mod-hero-art mod-hero-art-dripper" aria-hidden="true">
    <span class="mod-drip-steam"><i /><i /><i /></span>
    <span class="mod-drip-cone" /><span class="mod-drip-collar" />
    <span class="mod-drip-drop" />
    <span class="mod-drip-server"><i /></span>
    <span class="mod-drip-base" />
  </div>;
  if (artwork === 'aperture') return <div class="mod-hero-art mod-hero-art-aperture" aria-hidden="true">
    <span class="mod-aperture-ring"><i /></span>
    <span class="mod-aperture-dot" />
    <span class="mod-aperture-label">f/1.8</span>
  </div>;
  if (artwork === 'constellation') return <div class="mod-hero-art mod-hero-art-constellation" aria-hidden="true">
    <svg class="mod-const-lines" viewBox="0 0 200 200">
      <polyline points="30,84 74,48 120,76 154,44 172,104 128,146 84,164 46,132 30,84" />
      <circle cx="30" cy="84" r="3.2" /><circle cx="74" cy="48" r="4.4" /><circle cx="120" cy="76" r="3.2" />
      <circle cx="154" cy="44" r="4.8" /><circle cx="172" cy="104" r="3" /><circle cx="128" cy="146" r="3.6" />
      <circle cx="84" cy="164" r="3" /><circle cx="46" cy="132" r="4" />
    </svg>
    <span class="mod-star-shape mod-star-s1">✦</span><span class="mod-star-shape mod-star-s2">✦</span><span class="mod-star-shape mod-star-s3">✦</span>
    <span class="mod-moon" />
  </div>;
  if (artwork === 'chess') return <div class="mod-hero-art mod-hero-art-chess" aria-hidden="true">
    <span class="mod-chess-board" />
    <span class="mod-chess-piece mod-chess-knight">♞</span>
    <span class="mod-chess-piece mod-chess-pawn">♟</span>
    <span class="mod-chess-rank">A · B · C · D</span>
  </div>;
  if (artwork === 'chalkboard') return <div class="mod-hero-art mod-hero-art-chalkboard" aria-hidden="true">
    <span class="mod-chalk-board">
      <i class="mod-chalk-title">Hari ini</i>
      <i class="mod-chalk-line" /><i class="mod-chalk-line is-short" />
      <b>2 + 3 = 5</b>
    </span>
    <span class="mod-chalk-stick" /><span class="mod-chalk-eraser" />
  </div>;
  if (artwork === 'script') return <div class="mod-hero-art mod-hero-art-script" aria-hidden="true">
    <span class="mod-script-page">
      <i class="mod-script-slug">INT. KAFE — MALAM</i>
      <i class="mod-script-line" /><i class="mod-script-line" /><i class="mod-script-line is-short" />
      <i class="mod-script-action">RINA</i>
      <i class="mod-script-line" /><i class="mod-script-line is-mid" />
    </span>
    <span class="mod-clapper-small" />
  </div>;
  if (artwork === 'plank') return <div class="mod-hero-art mod-hero-art-plank" aria-hidden="true">
    <span class="mod-plank-board"><i /><i /><i /><i /></span>
    <span class="mod-plank-ruler"><i /><i /><i /><i /><i /><i /><i /></span>
  </div>;
  if (artwork === 'tank') return <div class="mod-hero-art mod-hero-art-tank" aria-hidden="true">
    <span class="mod-tank-light" />
    <span class="mod-tank-glass">
      <span class="mod-tank-sand" />
      <span class="mod-tank-plant p1" /><span class="mod-tank-plant p2" /><span class="mod-tank-plant p3" />
      <span class="mod-tank-fish f1" /><span class="mod-tank-fish f2" />
      <span class="mod-tank-bubble b1" /><span class="mod-tank-bubble b2" /><span class="mod-tank-bubble b3" /><span class="mod-tank-bubble b4" />
    </span>
  </div>;
  if (artwork === 'spool') return <div class="mod-hero-art mod-hero-art-spool" aria-hidden="true">
    <span class="mod-spool-top" />
    <span class="mod-spool-thread"><i /><i /><i /><i /><i /></span>
    <span class="mod-spool-bottom" />
    <span class="mod-spool-needle" />
    <span class="mod-spool-stitch" />
  </div>;
  if (artwork === 'fretboard') return <div class="mod-hero-art mod-hero-art-fretboard" aria-hidden="true">
    <span class="mod-fret-board">
      <span class="mod-fret-strings"><i /><i /><i /><i /><i /><i /></span>
      <span class="mod-fret-wires"><i /><i /><i /><i /><i /></span>
      <span class="mod-fret-dot d1" /><span class="mod-fret-dot d2" /><span class="mod-fret-dot d3" />
    </span>
  </div>;
  if (artwork === 'omr') return <div class="mod-hero-art mod-hero-art-omr" aria-hidden="true">
    <span class="mod-omr-sheet">
      <span class="mod-omr-head"><i /><i /></span>
      <span class="mod-omr-rows">
        {[0, 1, 2, 3].map(row => <span class="mod-omr-row">
          {[0, 1, 2, 3, 4].map(col => <i class={((row === 1 && col === 2) || (row === 2 && col === 4) || (row === 3 && col === 0)) ? 'is-fill' : ''} />)}
        </span>)}
      </span>
    </span>
    <span class="mod-omr-pencil" />
  </div>;
  if (artwork === 'icons') return <div class="mod-hero-art mod-hero-art-icons" aria-hidden="true">
    <span class="mod-icon-panel">
      <span class="mod-icon-search"><i>cari ikon…</i></span>
      <span class="mod-icon-grid">
        <span><i>★</i></span><span><i>⚡</i></span><span><i>♥</i></span>
        <span><i>✉</i></span><span><i>☁</i></span><span><i>⌂</i></span>
        <span><i>▶</i></span><span><i>✦</i></span><span><i>⚙</i></span>
      </span>
    </span>
  </div>;
  if (artwork === 'slides') return <div class="mod-hero-art mod-hero-art-slides" aria-hidden="true">
    <span class="mod-slide s-back" /><span class="mod-slide s-mid" />
    <span class="mod-slide s-front">
      <i class="mod-slide-title" /><i class="mod-slide-line" /><i class="mod-slide-line is-short" />
      <span class="mod-slide-bars"><b /><b /><b /></span>
    </span>
  </div>;
  if (artwork === 'calligraphy') return <div class="mod-hero-art mod-hero-art-calligraphy" aria-hidden="true">
    <span class="mod-call-sheet">
      <i class="mod-call-guide g1" /><i class="mod-call-guide g2" /><i class="mod-call-guide g3" />
      <b>Aa</b><em>abcdefg</em>
    </span>
    <span class="mod-nib" /><span class="mod-ink-drop" />
  </div>;
  if (artwork === 'paw') return <div class="mod-hero-art mod-hero-art-paw" aria-hidden="true">
    <span class="mod-paw"><i class="mod-toe t1" /><i class="mod-toe t2" /><i class="mod-toe t3" /><i class="mod-toe t4" /><b class="mod-pad" /></span>
    <span class="mod-bone" /><span class="mod-paw-badge">♥</span>
    <span class="mod-paw-dot d1" /><span class="mod-paw-dot d2" />
  </div>;
  if (artwork === 'ornament') return <div class="mod-hero-art mod-hero-art-ornament" aria-hidden="true">
    <span class="mod-orn-panel">
      <span class="mod-orn-star"><i /><i /></span>
      <span class="mod-orn-dots"><i /><i /><i /></span>
    </span>
    <span class="mod-orn-base" />
  </div>;
  if (artwork === 'manuscript') return <div class="mod-hero-art mod-hero-art-manuscript" aria-hidden="true">
    <span class="mod-manu-page p-back"><i /><i /><i /><i /></span>
    <span class="mod-manu-page p-front">
      <i class="mod-manu-head" /><i /><i /><i /><i class="is-short" /><b />
    </span>
    <span class="mod-manu-pen" /><span class="mod-manu-clip" />
  </div>;
  if (artwork === 'mic') return <div class="mod-hero-art mod-hero-art-mic" aria-hidden="true">
    <span class="mod-mic-ring r1" /><span class="mod-mic-ring r2" />
    <span class="mod-mic-capsule"><i /><i /><i /><i /><i /></span>
    <span class="mod-mic-yoke" /><span class="mod-mic-stem" /><span class="mod-mic-base" />
    <span class="mod-onair">ON AIR</span>
  </div>;
  if (artwork === 'envelope') return <div class="mod-hero-art mod-hero-art-envelope" aria-hidden="true">
    <span class="mod-env-flap" />
    <span class="mod-env-back" />
    <span class="mod-env-card"><b>Selamat!</b><i /><i /></span>
    <span class="mod-env-front" />
    <span class="mod-env-confetti"><i /><i /><i /><i /><i /><i /><i /></span>
  </div>;
  if (artwork === 'ladder') return <div class="mod-hero-art mod-hero-art-ladder" aria-hidden="true">
    <span class="mod-ladder-bar b1"><i>01</i></span><span class="mod-ladder-bar b2"><i>02</i></span>
    <span class="mod-ladder-bar b3"><i>03</i></span><span class="mod-ladder-bar b4"><i>04</i></span>
    <span class="mod-ladder-flag"><i>★</i></span>
  </div>;
  if (artwork === 'stamp') return <div class="mod-hero-art mod-hero-art-stamp" aria-hidden="true">
    <span class="mod-doc-sheet s-back"><i /><i /><i /></span>
    <span class="mod-doc-sheet s-front"><i class="mod-doc-head" /><i /><i /><i /><i class="is-short" /></span>
    <span class="mod-stamp-seal"><i>✓</i></span>
    <span class="mod-paperclip" />
  </div>;
  if (artwork === 'yarn') return <div class="mod-hero-art mod-hero-art-yarn" aria-hidden="true">
    <span class="mod-yarn-trail" />
    <span class="mod-yarn-ball"><i /><i /><i /></span>
    <span class="mod-crochet-hook" />
    <span class="mod-yarn-small" />
  </div>;
  if (artwork === 'makeup') return <div class="mod-hero-art mod-hero-art-makeup" aria-hidden="true">
    <span class="mod-lipstick"><b /><i /></span>
    <span class="mod-compact"><b class="c1" /><b class="c2" /><b class="c3" /></span>
    <span class="mod-brush" />
    <span class="mod-swatch s1" /><span class="mod-swatch s2" /><span class="mod-swatch s3" />
  </div>;
  return null;
}

function SectionHead({ eyebrow, title, body, id }: { eyebrow?: string; title: string; body?: string; id?: string }) {
  return <div class="mod-section-head">
    {eyebrow && <span class="mod-tag">{eyebrow}</span>}
    <h2 id={id}>{title}</h2>
    {body && <p>{body}</p>}
  </div>;
}

function Steps({ props }: { props: BlockProps<'steps'> }) {
  return <section class={'mod-steps mod-steps-' + props.style}>
    <SectionHead eyebrow={props.eyebrow} title={props.title} body={props.body} />
    {props.items.length > 0 && <ol class="mod-step-list">
      {props.items.map((item, index) => <li class="mod-step" key={index}>
        <span class="mod-step-no" aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
        <div><h3>{item.title}</h3>{item.body && <p>{item.body}</p>}</div>
      </li>)}
    </ol>}
  </section>;
}

function Perks({ props }: { props: BlockProps<'perks'> }) {
  return <section class={'mod-perks mod-perks-' + props.style + ' mod-perks-cols-' + props.columns}>
    <SectionHead eyebrow={props.eyebrow} title={props.title} body={props.body} />
    {props.items.length > 0 && <ul class="mod-perk-list">
      {props.items.map((item, index) => <li class="mod-perk" key={index}>
        <span class="mod-perk-mark" aria-hidden="true">✓</span>
        <div><h3>{item.title}</h3>{item.body && <p>{item.body}</p>}</div>
      </li>)}
    </ul>}
  </section>;
}

function Testimonials({ props }: { props: BlockProps<'testimonials'> }) {
  return <section class={'mod-testimonials mod-tone-' + props.tone}>
    <SectionHead eyebrow={props.eyebrow} title={props.title} body={props.body} />
    {props.items.length > 0 && <ul class="mod-quote-list">
      {props.items.map((item, index) => <li class="mod-quote" key={index}>
        <blockquote>“{item.quote}”</blockquote>
        <footer><strong>{item.name}</strong>{item.role && <span>{item.role}</span>}</footer>
      </li>)}
    </ul>}
  </section>;
}

function Gallery({ props }: { props: BlockProps<'gallery'> }) {
  return <section class={'mod-gallery mod-gallery-' + props.style}>
    <SectionHead eyebrow={props.eyebrow} title={props.title} body={props.body} />
    {props.items.length > 0 && <ul class="mod-gallery-list">
      {props.items.map((item, index) => <li class="mod-gallery-item" key={index}>
        <div class={'mod-gallery-art' + (item.image ? ' has-photo' : '')} aria-hidden={item.image ? undefined : 'true'}>
          <span>{String(index + 1).padStart(2, '0')}</span>
          {item.image
            ? <img src={item.image} alt={item.title} loading="lazy" decoding="async" referrerpolicy="no-referrer" />
            : <i />}
        </div>
        <div class="mod-gallery-copy"><h3>{item.title}</h3>{item.caption && <p>{item.caption}</p>}</div>
      </li>)}
    </ul>}
  </section>;
}

function Stats({ props }: { props: BlockProps<'stats'> }) {
  return <section class={'mod-stats mod-tone-' + props.tone}>
    {props.title && <h2>{props.title}</h2>}
    {props.items.length > 0 && <ul class="mod-stat-list">
      {props.items.map((item, index) => <li class="mod-stat" key={index}>
        <strong>{item.value}</strong><span>{item.label}</span>
      </li>)}
    </ul>}
  </section>;
}

function Chapters({ props }: { props: BlockProps<'chapters'> }) {
  return <section class={'mod-chapters mod-chapters-' + props.style}>
    <SectionHead eyebrow={props.eyebrow} title={props.title} body={props.body} />
    {props.items.length > 0 && <ol class="mod-chapter-list">
      {props.items.map((item, index) => <li class="mod-chapter" key={index}>
        <span class="mod-chapter-no" aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
        <div><h3>{item.title}</h3>{item.body && <p>{item.body}</p>}</div>
      </li>)}
    </ol>}
  </section>;
}

function Quote({ props }: { props: BlockProps<'quote'> }) {
  return <figure class={'mod-pullquote mod-tone-' + props.tone}>
    <span class="mod-pullquote-mark" aria-hidden="true">“</span>
    <blockquote>{props.quote}</blockquote>
    {(props.name || props.role) && <figcaption>
      {props.name && <strong>{props.name}</strong>}{props.role && <span>{props.role}</span>}
    </figcaption>}
  </figure>;
}

function Spotlight({ props, offers, links, id }: {
  props: BlockProps<'spotlight'>; offers: OfferSummary[]; links: Links; id: string;
}) {
  const offer = (props.offer && offers.find(item => item.slug === props.offer)) || offers[0];
  const action = {
    label: props.buttonLabel || 'Lihat detail',
    link: props.buttonLink || (offer ? links.offer(offer.slug) : ''),
  };
  return <section class={'mod-spotlight mod-tone-' + props.tone} aria-labelledby={id + '-heading'}>
    <div class="mod-spotlight-copy">
      {props.eyebrow && <span class="mod-tag">{props.eyebrow}</span>}
      <h2 id={id + '-heading'}>{props.title || offer?.name || 'Penawaran unggulan'}</h2>
      <p>{props.body || offer?.description || 'Tambahkan penawaran tayang agar blok ini menampilkan produk unggulan.'}</p>
      {props.features.length > 0 && <ul class="mod-spotlight-features">
        {props.features.map((item, index) => <li key={index}><span aria-hidden="true">✓</span>{item.text}</li>)}
      </ul>}
    </div>
    <div class="mod-spotlight-card">
      {offer ? <>
        {offer.image && <img class="mod-spotlight-photo" src={offer.image} alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer" />}
        <span class="mod-tag">{categories[offer.type]}</span>
        <h3>{offer.name}</h3>
        <Price offer={offer} />
        <Action label={action.label} link={action.link} links={links} />
      </> : <p class="mod-empty">Belum ada penawaran tayang.</p>}
    </div>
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
      const photoSrc = props.image || '/media/studio-larik.webp';
      const immersive = props.layout === 'immersive';
      const showBg = Boolean(props.image) && (immersive || (props.artwork !== 'photo' && props.layout !== 'minimal'));
      return <section class={`mod-hero mod-hero-${props.layout} mod-art-${props.artwork}`} aria-labelledby={id + '-heading'}>
        {showBg && <img class="mod-hero-bg" src={props.image} alt="" loading="eager" decoding="async" referrerpolicy="no-referrer" />}
        <div class="mod-hero-copy">
          {props.eyebrow && <span class="mod-tag">{props.eyebrow}</span>}
          <Heading id={id + '-heading'}>{props.title}</Heading>
          {props.body && <p>{props.body}</p>}
          <Action label={props.buttonLabel} link={props.buttonLink} links={links} />
        </div>
        {!immersive && (props.artwork === 'photo'
          ? <img class="mod-hero-photo" src={photoSrc} alt="" loading="eager" decoding="async" referrerpolicy="no-referrer" />
          : <HeroArt artwork={props.artwork} title={props.title} />)}
      </section>;
    }
    case 'catalog':
      return <Catalog props={block.props} offers={store.offers} links={links} id={id} />;
    case 'feature':
      return <section class={'mod-feature mod-feature-' + block.props.layout + ' mod-tone-' + block.props.tone}>
        <div>
          {block.props.eyebrow && <span class="mod-tag">{block.props.eyebrow}</span>}
          <h2>{block.props.title}</h2>{block.props.body && <p>{block.props.body}</p>}
        </div>
        <Action label={block.props.buttonLabel} link={block.props.buttonLink} links={links} />
      </section>;
    case 'text':
      return <section class={'mod-text mod-text-' + block.props.align + ' mod-tone-' + block.props.tone}>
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
    case 'steps':
      return <Steps props={block.props} />;
    case 'perks':
      return <Perks props={block.props} />;
    case 'testimonials':
      return <Testimonials props={block.props} />;
    case 'spotlight':
      return <Spotlight props={block.props} offers={store.offers} links={links} id={id} />;
    case 'gallery':
      return <Gallery props={block.props} />;
    case 'stats':
      return <Stats props={block.props} />;
    case 'chapters':
      return <Chapters props={block.props} />;
    case 'quote':
      return <Quote props={block.props} />;
  }
}

export function SiteContent({ store, links, page, offer }: {
  store: ModularStorefront; links: Links; page?: SitePage; offer?: OfferSummary;
}) {
  const { appearance } = store.config.site;
  const blocks = page?.blocks.filter(block => block.visible) ?? [];
  const root = [
    'mod-store',
    'mod-accent-' + store.config.theme.accent,
    'mod-palette-' + appearance.palette,
    'mod-font-' + appearance.typeface,
    'mod-space-' + appearance.spacing,
    'mod-radius-' + appearance.radius,
    'mod-motion-' + appearance.motion,
    'mod-template-' + store.config.site.template,
  ].join(' ');
  return <div class={root}>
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
            <p class="mod-offer-desc">{offer.description}</p>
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
