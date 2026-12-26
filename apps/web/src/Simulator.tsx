import { useEffect, useId, useRef, useState } from 'react';

const scenes = [
  { name: 'Isi katalog', heading: 'Tambahkan penawaran', description: 'Tampilkan produk digital dan jasa dalam satu katalog.', action: 'Atur tampilan' },
  { name: 'Atur tampilan', heading: 'Pilih warna etalase', description: 'Ganti aksen warna dan lihat hasilnya di pratinjau.', action: 'Lihat cara terbit' },
  { name: 'Terbitkan', heading: 'Bagikan etalase', description: 'Simulasikan penerbitan, lalu buka contoh etalase yang sudah live.', action: 'Simulasikan terbit' },
] as const;

const offers = [
  { name: 'Paket Vektor', type: 'Produk digital', price: 'Rp49.000', glyph: '✦' },
  { name: 'Desain Poster', type: 'Jasa desain', price: 'Rp180.000', glyph: '▧' },
];

export function Simulator({ compact = false }: { compact?: boolean }) {
  const headingId = useId();
  const frame = useRef<HTMLElement>(null);
  const [step, setStep] = useState(0);
  const [selectedTheme, setTheme] = useState<'sky' | 'lime' | null>(null);
  const [published, setPublished] = useState(false);
  const [hasMotionPreference, setHasMotionPreference] = useState(false);
  const [playing, setPlaying] = useState(compact);
  const [visible, setVisible] = useState(false);
  const [pageVisible, setPageVisible] = useState(true);
  const scene = scenes[step];
  const theme = selectedTheme ?? (compact && step > 0 ? 'lime' : 'sky');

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
    const timer = window.setInterval(() => setStep(current => (current + 1) % scenes.length), 5600);
    return () => window.clearInterval(timer);
  }, [playing, hasMotionPreference, visible, pageVisible]);

  function selectStep(next: number) {
    setPlaying(false);
    setStep(next);
  }

  function togglePlayback() {
    if (!playing) setPublished(false);
    setPlaying(current => !current);
  }

  function advance() {
    setPlaying(false);
    if (step < scenes.length - 1) {
      setStep(step + 1);
    } else {
      setPublished(true);
    }
  }

  return <section className={'simulator dark-surface' + (compact ? ' simulator-compact' : '')}
    ref={frame} aria-labelledby={headingId}
    onFocus={event => {
      if (!event.target.closest('.play-button')) setPlaying(false);
    }}>
    <div className="simulator-top">
      <h2 id={headingId}><span className="indicator" /> Demo interaktif</h2>
      <button className="play-button" type="button" aria-pressed={playing} onClick={togglePlayback}>
        <span aria-hidden="true">{playing ? 'Ⅱ' : '▶'}</span> {playing ? 'Jeda' : 'Putar'}
      </button>
    </div>

    <div className="sim-tabs" role="group" aria-label="Langkah demo">
      {scenes.map((item, index) => <button type="button" key={item.name}
        aria-pressed={step === index} onClick={() => selectStep(index)}>
        {item.name}
      </button>)}
    </div>

    <div className="sim-window">
      <div className="window-bar">
        <span className="window-dots" aria-hidden="true"><i /><i /><i /></span>
        <span>Studio Larik <span aria-hidden="true">/</span> Etalase</span>
      </div>
      <div className="sim-body">
        <div className="sim-tools">
          <div className="sim-scene" key={step}>
            <h3>{scene.heading}</h3>
            <p>{scene.description}</p>
            {step === 0 && <ul className="sim-offers">
              {offers.map(offer => <li key={offer.name}>
                <span className="offer-symbol" aria-hidden="true">{offer.glyph}</span>
                <div><strong>{offer.name}</strong><small>{offer.type}</small></div>
              </li>)}
            </ul>}
            {step === 1 && <div className="theme-options" role="group" aria-label="Warna pratinjau">
              <button type="button" aria-pressed={theme === 'sky'} onClick={() => { setPlaying(false); setPublished(false); setTheme('sky'); }}><i className="sample-sky" /> Biru</button>
              <button type="button" aria-pressed={theme === 'lime'} onClick={() => { setPlaying(false); setPublished(false); setTheme('lime'); }}><i className="sample-lime" /> Lime</button>
            </div>}
            {step === 2 && <p className="publish-address">kreavo / t / studio-larik</p>}
          </div>
          {step === 2 && published
            ? <a className="sim-action" href="/t/studio-larik">Buka etalase live <span aria-hidden="true">↗</span></a>
            : <button className="sim-action" type="button" onClick={advance}>{scene.action} <span aria-hidden="true">↗</span></button>}
        </div>

        <div className={'sim-preview preview-' + theme} aria-label="Pratinjau etalase">
          <div className="preview-banner">
            <div className="preview-label">{published ? '✓ Simulasi terbit' : step === 2 ? 'Siap terbit' : 'Pratinjau'}</div>
            <div className="preview-signature">Studio<br />Larik<span>.</span></div>
            <span className="preview-star" aria-hidden="true">✦</span>
          </div>
          <div className="preview-catalog">
            {offers.map(offer => <div key={offer.name} className="preview-offer">
              <span className="preview-tile" aria-hidden="true">{offer.glyph}</span>
              <div><strong>{offer.name}</strong><small>{offer.price}</small></div>
            </div>)}
          </div>
        </div>
      </div>
    </div>

    <p className="sim-footnote">Simulasi menggunakan data contoh.</p>
    <span className="sr-only" role="status">{published ? 'Simulasi penerbitan selesai.' : ''}</span>
  </section>;
}
