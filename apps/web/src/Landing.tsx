import { useEffect, useRef, useState } from 'react';
import { Simulator } from './Simulator';

const navLinks = [
  { href: '#cara-kerja', label: 'Cara kerja' },
  { href: '#fitur', label: 'Fitur' },
  { href: '#etalase', label: 'Etalase' },
  { href: '#faq', label: 'FAQ' },
];

const tickerItems = [
  'Produk digital', 'Template desain', 'Kelas & ebook', 'Jasa desain', 'Konsultasi',
  'Pengembangan web', 'Editing video', 'Fotografi', 'Ikon & ilustrasi', 'Paket layanan',
  'Akses komunitas', 'Jasa kustom',
];

const stores = [
  {
    slug: 'studio-larik',
    name: 'Studio Larik',
    tagline: 'Produk digital & jasa desain untuk kerja kreatif.',
    badge: '2 penawaran',
    photo: '/media/studio-larik.webp',
  },
  {
    slug: 'ruang-rakit',
    name: 'Ruang Rakit',
    tagline: 'Konsultasi tata letak untuk ruang yang lebih rapi.',
    badge: '1 penawaran',
    photo: '/media/ruang-rakit.webp',
  },
];

const personas = [
  { icon: '✦', title: 'Desainer', detail: 'Jual template dan aset, atau terima pesanan desain custom.' },
  { icon: '◈', title: 'Penjual aset digital', detail: 'Kemas ebook, preset, dan file digital dalam katalog yang rapi.' },
  { icon: '◐', title: 'Freelancer software & IT', detail: 'Tawarkan paket jasa dan konsultasi dengan lingkup yang jelas.' },
  { icon: '✳', title: 'Studio kecil', detail: 'Satukan produk dan layanan tim dalam satu tautan.' },
];

const faqs = [
  {
    q: 'Apakah Kreavo sudah bisa menerima pembayaran?',
    a: 'Belum. Checkout, pembayaran, dan fulfillment masih dalam roadmap. Saat ini Kreavo berfokus pada etalase, katalog, pratinjau, dan publikasi di trial.',
  },
  {
    q: 'Apa saja yang bisa dijual?',
    a: 'Produk digital, akses digital, jasa paket, dan jasa custom. Kreavo tidak ditujukan untuk logistik barang fisik seperti stok gudang, ongkir, atau COD.',
  },
  {
    q: 'Bagaimana pelanggan menemukan toko saya?',
    a: 'Kamu membagikan tautan toko sendiri dari WhatsApp, Instagram, TikTok, atau portofolio. Kreavo bukan marketplace discovery — pelanggan datang dari kanal milikmu.',
  },
  {
    q: 'Apakah ada paket berbayar?',
    a: 'Paket Free, Creator, dan Business masih berupa usulan dan belum diaktifkan. Trial berjalan di kuota gratis Cloudflare Workers dan D1.',
  },
  {
    q: 'Bagaimana cara mulai?',
    a: 'Masuk dengan Google di halaman seller, buat toko pertamamu, pilih template Digital Store di menu Template website, lalu sunting draf dan terbitkan.',
  },
];

function IconArrow({ diagonal = false, size = 18 }: { diagonal?: boolean; size?: number }) {
  return <svg className="kr-arrow" width={size} height={size} viewBox="0 0 20 20" fill="none" aria-hidden="true">
    {diagonal
      ? <path d="M5.5 14.5 14.5 5.5M7 5.5h7.5V13" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      : <path d="M3.5 10h13m0 0-5-5m5 5-5 5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />}
  </svg>;
}

function IconCheck() {
  return <svg viewBox="0 0 16 16" fill="none" aria-hidden="true">
    <path d="M3.2 8.3 6.4 11.4 12.8 4.8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>;
}

function IconShield() {
  return <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path d="M12 3 5.2 5.9v5.2c0 4.3 2.8 8.1 6.8 9.4 4-1.3 6.8-5.1 6.8-9.4V5.9L12 3Z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
    <path d="m9.1 11.9 2.1 2.1 3.9-3.9" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
  </svg>;
}

function IconLayers() {
  return <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path d="m12 3.8 8.4 4.5L12 12.8 3.6 8.3 12 3.8Z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
    <path d="m4.2 12 7.8 4.2 7.8-4.2M4.2 15.7l7.8 4.2 7.8-4.2" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
  </svg>;
}

function IconHistory() {
  return <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path d="M3.8 12a8.2 8.2 0 1 0 2.5-5.9" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    <path d="M3.6 4.6v4h4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M12 7.9V12l2.8 1.7" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
  </svg>;
}

export function useReveal() {
  useEffect(() => {
    const nodes = Array.from(document.querySelectorAll<HTMLElement>('[data-reveal]'));
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce || !('IntersectionObserver' in window)) {
      nodes.forEach(node => node.classList.add('is-in'));
      return;
    }
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add('is-in');
        observer.unobserve(entry.target);
      }
    }, { threshold: 0.12, rootMargin: '0px 0px -7% 0px' });
    nodes.forEach(node => observer.observe(node));
    return () => observer.disconnect();
  }, []);
}

function Brand() {
  return <a className="kr-brand" href="/" aria-label="Kreavo, beranda">
    <span className="kr-brand-mark" aria-hidden="true" />
    <span>kreavo</span>
  </a>;
}

function SiteHeader({ home = true }: { home?: boolean }) {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [theme, setTheme] = useState<'light' | 'dark'>(() => document.documentElement.dataset.theme === 'light' ? 'light' : 'dark');
  const progress = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    function syncTheme() { setTheme(document.documentElement.dataset.theme === 'light' ? 'light' : 'dark'); }
    syncTheme();
    window.addEventListener('kreavo-theme-change', syncTheme);
    return () => window.removeEventListener('kreavo-theme-change', syncTheme);
  }, []);

  useEffect(() => {
    function onScroll() {
      setScrolled(window.scrollY > 16);
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const ratio = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      if (progress.current) progress.current.style.transform = 'scaleX(' + ratio.toFixed(4) + ')';
    }
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    function onKey(event: KeyboardEvent) { if (event.key === 'Escape') setMenuOpen(false); }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [menuOpen]);

  function resolve(href: string) { return home ? href : '/' + href; }

  return <header className={'kr-nav' + (scrolled || menuOpen ? ' is-scrolled' : '')}>
    <div className="kr-container kr-nav-inner">
      <Brand />
      <nav className="kr-nav-links" aria-label="Navigasi utama">
        {navLinks.map(link => <a key={link.href} href={resolve(link.href)}>{link.label}</a>)}
      </nav>
      <div className="kr-nav-actions">
        <button className="kr-theme-toggle" type="button" data-theme-toggle aria-pressed={theme === 'light'}
          aria-label={theme === 'light' ? 'Aktifkan mode gelap' : 'Aktifkan mode terang'}
          title={theme === 'light' ? 'Mode gelap' : 'Mode terang'}>
          <span className="kr-theme-icon" aria-hidden="true" />
        </button>
        <a className="kr-btn kr-btn-ghost kr-btn-sm kr-nav-login" href="/seller">Masuk</a>
        <a className="kr-btn kr-btn-lime kr-btn-sm" href="/seller/register">Mulai gratis <IconArrow size={16} /></a>
        <button className="kr-menu-btn" type="button" aria-expanded={menuOpen} aria-controls="kr-mobile-menu"
          aria-label={menuOpen ? 'Tutup menu' : 'Buka menu'} onClick={() => setMenuOpen(open => !open)}>
          <span className={'kr-menu-icon' + (menuOpen ? ' is-open' : '')} aria-hidden="true"><i /><i /></span>
        </button>
      </div>
    </div>
    {menuOpen && <div className="kr-mobile-menu" id="kr-mobile-menu">
      <nav className="kr-container" aria-label="Navigasi seluler">
        {navLinks.map(link => <a key={link.href} href={resolve(link.href)} onClick={() => setMenuOpen(false)}>
          {link.label}<IconArrow diagonal size={17} />
        </a>)}
        <a className="kr-btn kr-btn-lime" href="/seller/register" onClick={() => setMenuOpen(false)}>Mulai gratis <IconArrow /></a>
      </nav>
    </div>}
    <span className="kr-progress" ref={progress} aria-hidden="true" />
  </header>;
}

function BackToTop() {
  const [show, setShow] = useState(false);
  useEffect(() => {
    function onScroll() { setShow(window.scrollY > 720); }
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);
  return <a className={'kr-top' + (show ? ' is-visible' : '')} href="#konten"
    aria-label="Kembali ke atas" tabIndex={show ? 0 : -1}>
    <IconArrow size={18} />
  </a>;
}

function SiteFooter() {
  return <footer className="kr-footer">
    <div className="kr-container">
      <div className="kr-footer-top">
        <div className="kr-footer-brand">
          <Brand />
          <p>Etalase digital untuk produk dan jasa. Satu tautan untuk semua karyamu.</p>
        </div>
        <nav className="kr-footer-cols" aria-label="Tautan footer">
          <div>
            <h3>Produk</h3>
            <a href="/seller">Ruang seller</a>
            <a href="/app">Demo interaktif</a>
            <a href="/templates/digital-store">Template Digital Store</a>
          </div>
          <div>
            <h3>Contoh etalase</h3>
            <a href="/t/studio-larik">Studio Larik</a>
            <a href="/t/ruang-rakit">Ruang Rakit</a>
            <a href="/#etalase">Semua contoh</a>
          </div>
          <div>
            <h3>Jelajahi</h3>
            <a href="/#cara-kerja">Cara kerja</a>
            <a href="/#fitur">Fitur</a>
            <a href="/#faq">FAQ</a>
            <a href="/seller/register">Daftar seller</a>
          </div>
        </nav>
      </div>
      <div className="kr-footer-bottom">
        <p>© 2026 Kreavo. Etalase digital untuk produk dan jasa.</p>
        <p>Dibangun di Cloudflare Workers &amp; D1.</p>
      </div>
    </div>
  </footer>;
}

function HeroMock() {
  return <div className="kr-stage" aria-hidden="true">
    <div className="kr-stage-glow" />
    <div className="kr-laptop">
      <div className="kr-laptop-screen">
        <div className="kr-browser-bar">
          <span className="kr-browser-dots"><i /><i /><i /></span>
          <span className="kr-browser-url">kreavo / t / studio-larik</span>
          <span className="kr-browser-live"><i /> Live</span>
        </div>
        <div className="kr-mock-store">
          <div className="kr-mock-nav">
            <span className="kr-mock-brand">Studio Larik<span>.</span></span>
            <span className="kr-mock-links"><b>Katalog</b><i>Tentang</i><i>Kontak</i></span>
            <span className="kr-mock-cta">Lihat katalog</span>
          </div>
          <div className="kr-mock-hero">
            <div className="kr-mock-copy">
              <span className="kr-mock-tag">PRODUK DIGITAL &amp; JASA DESAIN</span>
              <h3>Desain untuk kerja kreatif.</h3>
              <p>Template, aset, dan jasa desain yang siap dipakai untuk proyekmu.</p>
              <span className="kr-mock-pill">Lihat katalog <IconArrow size={14} /></span>
              <div className="kr-mock-meta"><span><b>2</b> penawaran</span><span><b>1</b> tautan</span></div>
            </div>
            <div className="kr-mock-visual">
              <img src="/media/studio-larik.webp" alt="" width="960" height="540" />
              <div className="kr-mock-chip kr-chip-a">
                <span>✦</span>
                <div><b>Paket Vektor</b><small>Rp49.000</small></div>
              </div>
              <div className="kr-mock-chip kr-chip-b">
                <span>▧</span>
                <div><b>Desain Poster</b><small>Rp180.000</small></div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="kr-laptop-base" />
    </div>
    <div className="kr-phone">
      <div className="kr-phone-notch" />
      <div className="kr-phone-screen">
        <div className="kr-phone-top"><span>9:41</span><span className="kr-phone-dots"><i /><i /><i /></span></div>
        <div className="kr-phone-brand">Studio Larik<span>.</span></div>
        <img className="kr-phone-cover" src="/media/studio-larik.webp" alt="" width="960" height="540" />
        <div className="kr-phone-offer">
          <b>Paket Vektor</b>
          <small>Produk digital</small>
          <span>Rp49.000</span>
        </div>
        <span className="kr-phone-btn">Lihat katalog</span>
      </div>
    </div>
  </div>;
}

function Hero() {
  return <section className="kr-hero" aria-labelledby="hero-title">
    <div className="kr-hero-bg" aria-hidden="true">
      <span className="kr-orb kr-orb-a" />
      <span className="kr-orb kr-orb-b" />
      <span className="kr-orb kr-orb-c" />
    </div>
    <div className="kr-container kr-hero-copy">
      <p className="kr-eyebrow kr-rise kr-d1">Etalase digital untuk kreator Indonesia</p>
      <h1 id="hero-title" className="kr-hero-title kr-rise kr-d2">Satu etalase untuk semua <em>karya</em> &amp; jasa.</h1>
      <p className="kr-hero-lead kr-rise kr-d3">Pajang produk digital dan jasa dalam satu tautan yang rapi. Pilih tampilannya, terbitkan, lalu bagikan ke pelanggan.</p>
      <div className="kr-hero-cta kr-rise kr-d4">
        <a className="kr-btn kr-btn-lime kr-btn-lg" href="/app">Coba demo <IconArrow /></a>
        <a className="kr-btn kr-btn-outline kr-btn-lg" href="/seller">Buka ruang seller</a>
      </div>
      <p className="kr-hero-note kr-rise kr-d5">Template Digital Store · Login dengan Google</p>
      <a className="kr-scroll-cue kr-rise kr-d6" href="#fitur" aria-label="Gulir ke bagian fitur">
        <span className="kr-scroll-mouse" aria-hidden="true"><i /></span>
        <span className="kr-scroll-text" aria-hidden="true">Gulir</span>
      </a>
    </div>
    <div className="kr-container">
      <HeroMock />
    </div>
  </section>;
}

function Ticker() {
  return <section className="kr-ticker" aria-label="Jenis karya yang bisa dijual di Kreavo">
    <div className="kr-ticker-track">
      {[0, 1].map(copy => <div className="kr-ticker-group" key={copy} aria-hidden={copy === 1}>
        {tickerItems.map(item => <span className="kr-ticker-item" key={item + copy}><i aria-hidden="true">✦</i>{item}</span>)}
      </div>)}
    </div>
  </section>;
}

function FeatureBento() {
  return <section className="kr-section kr-features" id="fitur" aria-labelledby="fitur-title">
    <div className="kr-container">
      <div className="kr-section-head kr-center" data-reveal>
        <p className="kr-eyebrow">Fitur</p>
        <h2 id="fitur-title">Mulai dari jualan pertama hingga <span>siap membesar.</span></h2>
        <p className="kr-lead">Semua yang dibutuhkan untuk mengubah katalog menjadi etalase yang layak dibagikan.</p>
      </div>

      <div className="kr-bento">
        <article className="kr-bento-card kr-bento-catalog" data-reveal>
          <div className="kr-bento-copy">
            <span className="kr-card-kicker">Katalog</span>
            <h3>Penawaran tersusun rapi, siap dilihat pembeli.</h3>
            <p>Produk digital dan jasa tampil dengan harga IDR, jenis, dan deskripsi yang jelas — dibaca langsung dari penawaran yang sudah terbit.</p>
          </div>
          <div className="kr-bento-visual" aria-hidden="true">
            <div className="kr-offer-stack">
              <div className="kr-offer-row">
                <span className="kr-offer-tile">✦</span>
                <span className="kr-offer-info"><b>Paket Vektor</b><small>Produk digital</small></span>
                <span className="kr-offer-price">Rp49.000</span>
              </div>
              <div className="kr-offer-row">
                <span className="kr-offer-tile kr-offer-tile-lime">▧</span>
                <span className="kr-offer-info"><b>Desain Poster</b><small>Jasa desain</small></span>
                <span className="kr-offer-price">Rp180.000</span>
              </div>
              <div className="kr-offer-row">
                <span className="kr-offer-tile kr-offer-tile-violet">◈</span>
                <span className="kr-offer-info"><b>Konsultasi Layout</b><small>Jasa paket</small></span>
                <span className="kr-offer-price">Sesuai penawaran</span>
              </div>
            </div>
            <span className="kr-offer-count">3 penawaran · tampil di katalog publik</span>
          </div>
        </article>

        <article className="kr-bento-card kr-bento-builder" data-reveal>
          <span className="kr-sparkle" aria-hidden="true" />
          <div className="kr-bento-copy">
            <span className="kr-card-kicker">Builder modular</span>
            <h3>Susun halaman tanpa menulis kode.</h3>
            <p>Atur header, footer, navigasi, tema, dan blok tiap halaman dari satu panel.</p>
          </div>
          <div aria-hidden="true">
            <div className="kr-builder-head"><span className="kr-builder-dot" />Builder Digital Store</div>
            <div className="kr-builder-rows">
              <div className="kr-builder-row"><span>Tambah blok hero</span><i>→</i></div>
              <div className="kr-builder-row"><span>Susun ulang halaman FAQ</span><i>→</i></div>
              <div className="kr-builder-row"><span>Ganti aksen jadi lime</span><i>→</i></div>
            </div>
          </div>
        </article>

        <article className="kr-bento-card kr-bento-small" data-reveal>
          <div className="kr-bento-copy">
            <span className="kr-card-kicker">Pratinjau</span>
            <h3>Lihat dulu, terbitkan kemudian.</h3>
            <p>Cek tampilan desktop dan HP privat sebelum pengunjung melihatnya.</p>
          </div>
          <div className="kr-bento-visual" aria-hidden="true">
            <div className="kr-mini-frames">
              <div className="kr-mini-frame">
                <span className="kr-mini-bar"><i /><i /><i /></span>
                <div className="kr-mini-lines"><b /><b /><b /></div>
              </div>
              <div className="kr-mini-frame kr-mini-phone">
                <span className="kr-mini-phone-top" />
                <div className="kr-mini-lines"><b /><b /><b /></div>
                <span className="kr-mini-btn" />
              </div>
            </div>
          </div>
        </article>

        <article className="kr-bento-card kr-bento-small" data-reveal>
          <div className="kr-bento-copy">
            <span className="kr-card-kicker">Riwayat</span>
            <h3>Setiap terbit tersimpan.</h3>
            <p>Kembali ke versi sebelumnya lewat pemulihan revisi.</p>
          </div>
          <div className="kr-bento-visual" aria-hidden="true">
            <div className="kr-mini-timeline">
              <div className="kr-mini-rev is-current"><span className="kr-mini-dot" /><div><b>Revisi 3</b><small>Revisi publik aktif</small></div><em>Terbit</em></div>
              <div className="kr-mini-rev"><span className="kr-mini-dot" /><div><b>Revisi 2</b><small>Snapshot tersimpan</small></div><em>Pulihkan</em></div>
              <div className="kr-mini-rev"><span className="kr-mini-dot" /><div><b>Revisi 1</b><small>Snapshot tersimpan</small></div><em>Pulihkan</em></div>
            </div>
          </div>
        </article>

        <article className="kr-bento-card kr-bento-small" data-reveal>
          <div className="kr-bento-copy">
            <span className="kr-card-kicker">Penerbitan</span>
            <h3>Satu klik untuk live.</h3>
            <p>Draf dan publik terpisah — pengunjung hanya melihat revisi yang ditunjuk.</p>
          </div>
          <div className="kr-bento-visual" aria-hidden="true">
            <div className="kr-mini-publish">
              <span className="kr-mini-url">kreavo / t / studio-larik</span>
              <span className="kr-mini-publish-btn">Terbitkan</span>
              <span className="kr-mini-status"><i />Publik · Live</span>
            </div>
          </div>
        </article>
      </div>
    </div>
  </section>;
}

function SimulatorSection() {
  return <section className="kr-section kr-demo" id="cara-kerja" aria-labelledby="demo-title">
    <div className="kr-container">
      <div className="kr-section-head kr-center" data-reveal>
        <p className="kr-eyebrow">Cara kerja</p>
        <h2 id="demo-title">Dari katalog ke etalase dalam <span>tiga langkah.</span></h2>
        <p className="kr-lead">Isi katalog, atur warna, lalu simulasikan penerbitan. Semua bisa dicoba langsung di halaman ini.</p>
      </div>
      <div data-reveal><Simulator /></div>
      <p className="kr-demo-more"><a className="kr-textlink" href="/app">Buka halaman demo penuh <IconArrow diagonal size={17} /></a></p>
    </div>
  </section>;
}

function StoreShowcase() {
  return <section className="kr-section kr-stores" id="etalase" aria-labelledby="etalase-title">
    <div className="kr-container">
      <div className="kr-section-head kr-center" data-reveal>
        <p className="kr-eyebrow">Contoh etalase</p>
        <h2 id="etalase-title">Lihat dari sisi pembeli.</h2>
        <p className="kr-lead">Dua contoh toko dengan katalog dan gaya berbeda, dibuat dengan Kreavo.</p>
      </div>
      <div className="kr-store-grid">
        {stores.map(store => <a className="kr-store-card" href={'/t/' + store.slug} key={store.slug} data-reveal>
          <div className="kr-store-media">
            <img src={store.photo} alt={'Tangkapan layar etalase ' + store.name} width="960" height="540" loading="lazy" decoding="async" />
            <span className="kr-store-badge">{store.badge}</span>
          </div>
          <div className="kr-store-body">
            <div>
              <h3>{store.name}</h3>
              <p>{store.tagline}</p>
            </div>
            <span className="kr-store-arrow" aria-hidden="true"><IconArrow diagonal size={20} /></span>
          </div>
        </a>)}
      </div>
    </div>
  </section>;
}

function Personas() {
  return <section className="kr-section kr-personas" id="untuk-siapa" aria-labelledby="personas-title">
    <div className="kr-container">
      <div className="kr-personas-head" data-reveal>
        <div>
          <p className="kr-eyebrow">Untuk siapa</p>
          <h2 id="personas-title">Dibangun untuk kreator yang sudah punya audiens.</h2>
        </div>
        <p className="kr-lead">Pelangganmu datang dari kanal sendiri. Kreavo merapikan tempat memajang produk dan jasamu.</p>
      </div>
      <div className="kr-persona-grid">
        {personas.map(persona => <article className="kr-persona" key={persona.title} data-reveal>
          <span className="kr-persona-icon" aria-hidden="true">{persona.icon}</span>
          <h3>{persona.title}</h3>
          <p>{persona.detail}</p>
        </article>)}
      </div>
    </div>
  </section>;
}

function TrustStrip() {
  return <section className="kr-trust" aria-label="Keamanan dan kontrol">
    <div className="kr-container kr-trust-grid">
      <article className="kr-trust-item" data-reveal>
        <span className="kr-trust-icon" aria-hidden="true"><IconShield /></span>
        <div><h3>Draf dan publik terpisah</h3><p>Pengunjung hanya membaca revisi yang sudah diterbitkan, bukan draf kerja.</p></div>
      </article>
      <article className="kr-trust-item" data-reveal>
        <span className="kr-trust-icon" aria-hidden="true"><IconLayers /></span>
        <div><h3>Isolasi tenant di server</h3><p>Sesi dan kepemilikan toko diverifikasi di setiap permintaan.</p></div>
      </article>
      <article className="kr-trust-item" data-reveal>
        <span className="kr-trust-icon" aria-hidden="true"><IconHistory /></span>
        <div><h3>Riwayat yang bisa dipulihkan</h3><p>Setiap penerbitan menyimpan snapshot; versi lama bisa dikembalikan.</p></div>
      </article>
    </div>
  </section>;
}

function Faq() {
  return <section className="kr-faq" id="faq" aria-labelledby="faq-title">
    <div className="kr-container kr-faq-grid">
      <div className="kr-faq-intro" data-reveal>
        <p className="kr-eyebrow">Pertanyaan umum</p>
        <h2 id="faq-title">Masih ada yang ingin diketahui?</h2>
        <p>Jawaban singkat tentang fitur yang sudah tersedia dan arah pengembangan Kreavo.</p>
        <a className="kr-textlink" href="/seller">Buka ruang seller <IconArrow diagonal size={17} /></a>
      </div>
      <div className="kr-faq-list">
        {faqs.map((item, index) => <details className="kr-faq-item" key={item.q} open={index === 0} data-reveal>
          <summary>
            <span>{item.q}</span>
            <span className="kr-faq-icon" aria-hidden="true" />
          </summary>
          <p>{item.a}</p>
        </details>)}
      </div>
    </div>
  </section>;
}

function FinalCta() {
  return <section className="kr-final" id="mulai" aria-labelledby="cta-title">
    <div className="kr-container">
      <div className="kr-final-panel" data-reveal>
        <div className="kr-final-glow" aria-hidden="true" />
        <div className="kr-final-copy">
          <p className="kr-eyebrow">Siap dimulai?</p>
          <h2 id="cta-title">Satu tautan untuk semua karyamu.</h2>
          <p className="kr-lead">Bangun etalase, atur tampilannya, dan bagikan ke pelanggan — mulai dari template Digital Store yang sudah tersedia.</p>
          <ul className="kr-checks">
            <li><span className="kr-check"><IconCheck /></span>Editor modular untuk header, footer, navigasi, dan blok halaman.</li>
            <li><span className="kr-check"><IconCheck /></span>Lima halaman siap pakai: Beranda, Produk, Tentang, FAQ, dan Kontak.</li>
            <li><span className="kr-check"><IconCheck /></span>Terbitkan, bagikan tautan, dan pulihkan revisi kapan saja.</li>
          </ul>
          <div className="kr-final-actions">
            <a className="kr-btn kr-btn-lime kr-btn-lg" href="/seller">Mulai di ruang seller <IconArrow /></a>
            <a className="kr-btn kr-btn-outline kr-btn-lg" href="/app">Coba demo dulu</a>
          </div>
        </div>
        <div className="kr-final-visual" aria-hidden="true">
          <div className="kr-link-card">
            <div className="kr-link-top">
              <span className="kr-link-avatar">S</span>
              <div><b>Studio Larik</b><small>kreavo / t / studio-larik</small></div>
              <span className="kr-link-live">Live</span>
            </div>
            <div className="kr-link-preview">
              <img src="/media/studio-larik.webp" alt="" width="960" height="540" loading="lazy" />
            </div>
            <div className="kr-link-share"><span>WhatsApp</span><span>Instagram</span><span>TikTok</span></div>
          </div>
        </div>
      </div>
    </div>
  </section>;
}

export function Landing() {
  useReveal();
  return <div className="kr-site">
    <a className="kr-skip" href="#konten">Lewati ke konten utama</a>
    <SiteHeader />
    <main id="konten">
      <Hero />
      <Ticker />
      <FeatureBento />
      <SimulatorSection />
      <StoreShowcase />
      <Personas />
      <TrustStrip />
      <Faq />
      <FinalCta />
    </main>
    <BackToTop />
    <SiteFooter />
  </div>;
}

export function DemoPage() {
  useReveal();
  return <div className="kr-site kr-site-app">
    <a className="kr-skip" href="#konten">Lewati ke konten utama</a>
    <SiteHeader home={false} />
    <main className="kr-app" id="konten">
      <div className="kr-container">
        <div className="kr-app-intro" data-reveal>
          <a className="kr-back" href="/"><span aria-hidden="true">←</span> Beranda</a>
          <p className="kr-eyebrow">Demo interaktif</p>
          <h1>Coba rakit etalasemu.</h1>
          <p>Pilih langkah, ubah warna, dan simulasikan penerbitan Studio Larik. Perubahan hanya berlaku di pratinjau ini.</p>
        </div>
        <div data-reveal><Simulator /></div>
      </div>
    </main>
    <SiteFooter />
  </div>;
}
