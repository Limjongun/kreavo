import { createRoot } from 'react-dom/client';
import { Simulator } from './Simulator';
import './style.css';

const stores = [
  {
    slug: 'studio-larik', name: 'Studio Larik', type: 'Produk digital · Jasa desain',
    photo: '/media/studio-larik.webp', style: 'larik',
  },
  {
    slug: 'ruang-rakit', name: 'Ruang Rakit', type: 'Jasa konsultasi tata letak',
    photo: '/media/ruang-rakit.webp', style: 'rakit',
  },
];

const workflow = [
  { icon: '▤', title: 'Isi katalog', detail: 'Susun produk digital dan layananmu dengan nama, deskripsi, dan harga yang jelas.' },
  { icon: '◐', title: 'Atur tampilan', detail: 'Lihat bagaimana warna dan susunan katalog tampil dari sisi pelanggan.' },
  { icon: '↗', title: 'Bagikan etalase', detail: 'Arahkan pelanggan dari bio, portofolio, atau chat ke satu tautan toko.' },
];

function Brand() {
  return <a className="brand" href="/" aria-label="Kreavo, beranda"><span className="brand-mark" aria-hidden="true" />kreavo</a>;
}

function Header({ app }: { app: boolean }) {
  return <header className="container site-nav">
    <Brand />
    <nav aria-label="Navigasi utama">
      <a href="/#cara-kerja">Cara kerja</a>
      <a href="/#etalase">Contoh etalase</a>
    </nav>
    {app ? <a className="button button-outline" href="/">← Beranda</a>
      : <a className="button button-dark" href="/app">Coba demo <span aria-hidden="true">↗</span></a>}
  </header>;
}

function Footer() {
  return <footer className="container site-footer">
    <Brand />
    <p>Etalase digital untuk produk dan jasa.</p>
    <a href="/#etalase" className="quiet-link">Lihat etalase <span aria-hidden="true">↗</span></a>
  </footer>;
}

function StoreShowcase() {
  return <section className="container examples" id="etalase" aria-labelledby="examples-title">
    <div className="section-heading">
      <div><p className="eyebrow">Contoh etalase</p><h2 id="examples-title">Lihat dari sisi pembeli.</h2></div>
      <p>Dua contoh toko dengan katalog dan gaya yang berbeda. Buka etalasenya untuk melihat penawaran.</p>
    </div>
    <div className="store-grid">
      {stores.map(store => <a className={'store-card ' + store.style} key={store.slug} href={'/t/' + store.slug}>
        <div className="store-image">
          <img src={store.photo} alt="" width="960" height="540" loading="lazy" decoding="async" />
        </div>
        <div className="store-caption">
          <div><h3>{store.name}</h3><p>{store.type}</p></div>
          <span className="store-link" aria-hidden="true">↗</span>
        </div>
      </a>)}
    </div>
  </section>;
}

function LandingPage() {
  return <>
    <Header app={false} />
    <main>
      <section className="container hero" aria-labelledby="hero-title">
        <div className="hero-copy">
          <p className="eyebrow"><span /> Etalase digital untuk kreator</p>
          <h1 id="hero-title">Karyamu, siap <em>dijual.</em></h1>
          <p className="hero-intro">Pajang produk digital dan jasa dalam satu etalase. Pilih tampilannya, lalu bagikan satu tautan ke pelanggan.</p>
          <div className="hero-actions">
            <a className="button button-lime" href="/app">Coba demo <span aria-hidden="true">↗</span></a>
            <a className="button button-outline" href="#etalase">Lihat etalase</a>
          </div>
        </div>
        <Simulator compact />
      </section>

      <section className="container workflow" id="cara-kerja" aria-labelledby="steps-title">
        <div className="section-heading">
          <div><p className="eyebrow">Cara kerja</p><h2 id="steps-title">Dari katalog ke etalase.</h2></div>
          <a className="quiet-link" href="/app">Coba alurnya <span aria-hidden="true">↗</span></a>
        </div>
        <ol className="step-grid">
          {workflow.map(item => <li key={item.title}>
            <span aria-hidden="true" className="workflow-icon">{item.icon}</span>
            <h3>{item.title}</h3><p>{item.detail}</p>
          </li>)}
        </ol>
      </section>

      <StoreShowcase />

      <section className="container cta dark-surface" aria-labelledby="cta-title">
        <div><h2 id="cta-title">Coba bentuk etalasemu.</h2><p>Jelajahi alur katalog, tampilan, dan penerbitan di demo interaktif.</p></div>
        <a className="button button-lime" href="/app">Mulai demo <span aria-hidden="true">↗</span></a>
      </section>
    </main>
    <Footer />
  </>;
}

function DemoPage() {
  return <>
    <Header app />
    <main className="container app-page">
      <div className="app-intro">
        <a className="quiet-link" href="/">← Beranda</a>
        <h1>Coba rakit etalasemu.</h1>
        <p>Pilih langkah, ubah warna, dan simulasikan penerbitan Studio Larik. Perubahan hanya berlaku di pratinjau ini.</p>
      </div>
      <Simulator />
    </main>
    <Footer />
  </>;
}

const root = document.getElementById('root');
const demo = window.location.pathname === '/app';
if (demo) document.title = 'Demo interaktif | Kreavo';
if (root) createRoot(root).render(demo ? <DemoPage /> : <LandingPage />);
