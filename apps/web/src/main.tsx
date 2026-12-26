import { createRoot } from 'react-dom/client';
import './style.css';

function App() {
  return <>
    <header className="top"><a href="/">Kreavo</a></header>
    <main>
      <section className="intro">
        <p className="label">Demo baca saja</p>
        <h1>Etalase untuk produk digital dan jasa.</h1>
        <p>Buka dua contoh toko Kreavo untuk melihat perbedaan katalog dan tampilan.</p>
      </section>
      <nav aria-label="Toko demo" className="stores">
        <a href="/t/studio-larik" className="store violet">
          <span className="label">Produk digital dan jasa desain</span>
          <strong>Studio Larik <span aria-hidden="true">↗</span></strong>
        </a>
        <a href="/t/ruang-rakit" className="store forest">
          <span className="label">Jasa konsultasi tata letak</span>
          <strong>Ruang Rakit <span aria-hidden="true">↗</span></strong>
        </a>
      </nav>
    </main>
  </>;
}

const root = document.getElementById('root');
if (root) createRoot(root).render(<App />);
