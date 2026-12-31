import { useEffect, useId, useRef, useState } from 'react';

const AUTOPLAY_MS = 5600;

const scenes = [
  { name: 'Isi katalog', heading: 'Tambahkan penawaran', description: 'Tampilkan produk digital dan jasa dalam satu katalog yang jelas.', action: 'Atur tampilan' },
  { name: 'Atur tampilan', heading: 'Pilih warna etalase', description: 'Ganti aksen warna dan lihat hasilnya langsung di pratinjau.', action: 'Lanjut ke penerbitan' },
  { name: 'Terbitkan', heading: 'Bagikan etalase', description: 'Simulasikan penerbitan, lalu buka contoh etalase yang sudah live.', action: 'Simulasikan terbit' },
] as const;

const offers = [
  { name: 'Paket Vektor', type: 'Produk digital', price: 'Rp49.000', glyph: '✦' },
  { name: 'Desain Poster', type: 'Jasa desain', price: 'Rp180.000', glyph: '▧' },
] as const;

function Arrow() {
  return <svg className="kr-arrow" width="16" height="16" viewBox="0 0 20 20" fill="none" aria-hidden="true">
    <path d="M3.5 10h13m0 0-5-5m5 5-5 5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
  </svg>;
}

export function Simulator() {
  const headingId = useId();
  const frame = useRef<HTMLElement>(null);
  const [step, setStep] = useState(0);
  const [selectedTheme, setTheme] = useState<'violet' | 'lime' | null>(null);
  const [published, setPublished] = useState(false);
  const [hasMotionPreference, setHasMotionPreference] = useState(false);
  const [playing, setPlaying] = useState(true);
  const [visible, setVisible] = useState(false);
  const [pageVisible, setPageVisible] = useState(true);
  const [cycle, setCycle] = useState(0);
  const scene = scenes[step];
  const theme = selectedTheme ?? (step > 0 ? 'lime' : 'violet');
  const status = published ? 'Simulasi terbit' : step === 2 ? 'Siap terbit' : 'Draf';

  useEffect(() => {
    const preference = matchMedia('(prefers-reduced-motion: reduce)');
    function syncMotion() {
      setHasMotionPreference(true);
      if (preference.matches) setPlaying(false);
    }
    syncMotion();
    preference.addEventListener('change', syncMotion);
    return () => preference.removeEventListener('change', syncMotion);
  }, []);

  useEffect(() => {
    const node = frame.current;
    if (!node) return;
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { threshold: .25 });
    observer.observe(node);
    function syncVisibility() { setPageVisible(!document.hidden); }
    syncVisibility();
    document.addEventListener('visibilitychange', syncVisibility);
    return () => {
      observer.disconnect();
      document.removeEventListener('visibilitychange', syncVisibility);
    };
  }, []);

  useEffect(() => {
    if (!playing || !hasMotionPreference || !visible || !pageVisible) return;
    const timer = window.setInterval(() => {
      setStep(current => (current + 1) % scenes.length);
      setCycle(current => current + 1);
    }, AUTOPLAY_MS);
    return () => window.clearInterval(timer);
  }, [playing, hasMotionPreference, visible, pageVisible]);

  function selectStep(next: number) {
    setPlaying(false);
    setPublished(false);
    setStep(next);
    setCycle(current => current + 1);
  }

  function chooseTheme(next: 'violet' | 'lime') {
    setPlaying(false);
    setPublished(false);
    setTheme(next);
    setCycle(current => current + 1);
  }

  function togglePlayback() {
    setCycle(current => current + 1);
    if (!playing) {
      setPublished(false);
      setPlaying(true);
    } else {
      setPlaying(false);
    }
  }

  function advance() {
    setPlaying(false);
    setCycle(current => current + 1);
    if (step < scenes.length - 1) {
      setStep(step + 1);
    } else {
      setPublished(true);
    }
  }

  return <section className="simulator" ref={frame} aria-labelledby={headingId}
    onFocus={event => {
      if (!(event.target as HTMLElement).closest('.sim-play')) setPlaying(false);
    }}>
    <div className="sim-top">
      <h2 id={headingId} className="sim-title">
        <span className="sim-live-dot" aria-hidden="true" />
        Demo interaktif
        <span className="sim-badge">Data contoh</span>
      </h2>
      <button className="sim-play" type="button" aria-pressed={playing} onClick={togglePlayback}>
        <span aria-hidden="true">{playing ? 'Ⅱ' : '▶'}</span> {playing ? 'Jeda' : 'Putar'}
      </button>
    </div>

    <div className="sim-tabs" role="group" aria-label="Langkah demo">
      {scenes.map((item, index) => <button type="button" key={item.name} className="sim-tab"
        aria-pressed={step === index} onClick={() => selectStep(index)}>
        <span className="sim-tab-num" aria-hidden="true">0{index + 1}</span>
        <span className="sim-tab-label">{item.name}</span>
        {step === index && playing && <span key={`${step}-${cycle}`} className="sim-tab-progress" aria-hidden="true" />}
      </button>)}
    </div>

    <div className="sim-window">
      <div className="sim-window-bar">
        <span className="sim-dots" aria-hidden="true"><i /><i /><i /></span>
        <span className="sim-url">kreavo / t / studio-larik</span>
        <span className={'sim-status' + (published ? ' is-live' : step === 2 ? ' is-ready' : '')}>
          <i aria-hidden="true" /> {status}
        </span>
      </div>
      <div className="sim-body">
        <div className="sim-tools">
          <div className="sim-scene" key={step}>
            <p className="sim-scene-eyebrow">Langkah {step + 1} dari {scenes.length}</p>
            <h3>{scene.heading}</h3>
            <p>{scene.description}</p>
            {step === 0 && <ul className="sim-offers">
              {offers.map(offer => <li key={offer.name}>
                <span className="offer-symbol" aria-hidden="true">{offer.glyph}</span>
                <span className="sim-offer-info"><strong>{offer.name}</strong><small>{offer.type}</small></span>
                <span className="sim-offer-price">{offer.price}</span>
              </li>)}
            </ul>}
            {step === 1 && <div className="theme-options" role="group" aria-label="Warna pratinjau">
              <button type="button" aria-pressed={theme === 'violet'} onClick={() => chooseTheme('violet')}><i className="sample-violet" aria-hidden="true" /> Ungu</button>
              <button type="button" aria-pressed={theme === 'lime'} onClick={() => chooseTheme('lime')}><i className="sample-lime" aria-hidden="true" /> Lime</button>
            </div>}
            {step === 2 && <div className="sim-address">kreavo / t / studio-larik</div>}
          </div>
          {step === 2 && published
            ? <a className="sim-action" href="/t/studio-larik">Buka etalase live <Arrow /></a>
            : <button className="sim-action" type="button" onClick={advance}>{scene.action} <Arrow /></button>}
        </div>

        <div className={'sim-preview preview-' + theme} aria-label="Pratinjau etalase">
          <div className="sim-preview-top">
            <span className="sim-preview-badge">{published ? '✓ Simulasi terbit' : step === 2 ? 'Siap terbit' : 'Pratinjau'}</span>
            <span className="sim-preview-nav">Katalog · Tentang</span>
          </div>
          <div className="sim-preview-brand">Studio Larik<span>.</span></div>
          <div className="sim-preview-tags"><span>Produk digital</span><span>Jasa desain</span></div>
          <div className="sim-preview-offers">
            {offers.map(offer => <div className="sim-preview-offer" key={offer.name}>
              <span className="sim-preview-tile" aria-hidden="true">{offer.glyph}</span>
              <div><strong>{offer.name}</strong><small>{offer.type}</small></div>
              <b>{offer.price}</b>
            </div>)}
          </div>
        </div>
      </div>
    </div>

    <p className="sim-footnote">Simulasi memakai data contoh. Tidak ada data nyata yang diubah.</p>
    <span className="sr-only" role="status">{published ? 'Simulasi penerbitan selesai.' : ''}</span>
  </section>;
}
