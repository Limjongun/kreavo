import type { PropsWithChildren } from 'hono/jsx';
import type { OfferSummary } from '../../../../packages/contracts/storefront';
import type { SitePage } from '../../../../packages/contracts/site-builder';
import { SiteContent } from '../stores/site-view';
import { StorefrontContent } from '../stores/view';
import type { SellerAuthMethod } from './identity';
import { publicationChecks, type PublicationRevision } from './publication';
import { canEditStore, type SellerStore } from './stores';
import { FieldError, ModeChoices, SellerLayout, storeModes, type FormErrors, type FormValues } from './view';

const statuses: Record<SellerStore['status'], string> = {
  DRAFT: 'Draf', LIVE: 'Terbit', PAUSED: 'Dijeda', SUSPENDED: 'Ditangguhkan', CLOSED: 'Ditutup',
};
const sections = {
  overview: { label: 'Ringkasan', href: '', icon: '▦' },
  edit: { label: 'Edit etalase', href: '/edit', icon: '✎' },
  builder: { label: 'Template website', href: '/builder', icon: '▤' },
  preview: { label: 'Pratinjau', href: '/preview', icon: '◫' },
  publication: { label: 'Penerbitan', href: '/publish', icon: '↗' },
  account: { label: 'Akun', href: '/account', icon: '◉' },
} as const;
const dateTime = new Intl.DateTimeFormat('id-ID', {
  dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Jakarta',
});

export function Workspace({ store, current, children }: PropsWithChildren<{
  store: SellerStore; current: keyof typeof sections;
}>) {
  const base = '/seller/stores/' + store.id;
  return <SellerLayout title={sections[current].label + ' · ' + store.name} signedIn preview={current === 'preview'} builder={current === 'builder'}>
    <div class="workbench-grid">
      <aside class="workbench-sidebar" aria-label="Ruang kerja toko">
        <div class="workbench-identity">
          <span class="store-avatar" aria-hidden="true">{Array.from(store.name)[0]?.toUpperCase()}</span>
          <div><strong>{store.name}</strong><small>/t/{store.slug}</small></div>
        </div>
        <nav aria-label="Menu seller" class="workbench-nav">
          {Object.entries(sections).filter(([key]) => key !== 'edit' || store.config.schemaVersion === 1).map(([key, section]) =>
            <a key={key} href={base + section.href} aria-current={key === current ? 'page' : undefined}>
              <span aria-hidden="true">{section.icon}</span>{section.label}
            </a>
          )}
        </nav>
      </aside>
      <div class="workbench-content">{children}</div>
    </div>
  </SellerLayout>;
}

export function PageTitle({ title, description }: { title: string; description: string }) {
  return <div class="seller-title"><h1>{title}</h1><p>{description}</p></div>;
}

export function SellerDashboard({ store, publicUrl }: { store: SellerStore; publicUrl: string }) {
  const base = '/seller/stores/' + store.id;
  const focus = store.config.profile?.focus;
  return <Workspace store={store} current="overview">
    <header class="workspace-hero dark-surface">
      <div>
        <p class="seller-eyebrow">Ringkasan toko</p>
        <h1>{store.name}</h1>
        <p>/t/{store.slug}</p>
      </div>
      <div class="hero-tools">
        <span class="status-pill">{statuses[store.status]}</span>
        <a class="button button-lime" href={base + '/publish'}>{store.status === 'LIVE' && !store.draftChanged ? 'Bagikan etalase' : 'Siapkan penerbitan'} <span aria-hidden="true">↗</span></a>
        <a class="quiet-link" href={base + '/preview'}>Buka pratinjau</a>
      </div>
    </header>
    <div class="workspace-metrics">
      <article><b>{statuses[store.status]}</b><span>Status etalase</span></article>
      <article><b>{store.revision || '—'}</b><span>Versi draf</span></article>
      <article><b>{store.activeOffers}</b><span>Penawaran tayang</span></article>
    </div>
    <div class="dashboard-details">
      <section class="seller-panel" aria-labelledby="store-profile">
        <h2 id="store-profile">Profil toko</h2>
        <dl class="store-facts">
          <div><dt>Fokus toko</dt><dd>{focus ? storeModes[focus].label : 'Belum dipilih'}</dd></div>
          <div><dt>Pembaruan draf</dt><dd>{store.updatedAt ? dateTime.format(store.updatedAt * 1000) + ' WIB' : 'Belum ada draf'}</dd></div>
        </dl>
        {canEditStore(store.status) && <a class="quiet-link panel-action" href={base + '/edit'}>Edit profil dan tampilan <span aria-hidden="true">↗</span></a>}
      </section>
      {store.status === 'LIVE' ? <SharePanel url={publicUrl} /> : <section class="seller-panel" aria-labelledby="store-address">
        <h2 id="store-address">Alamat etalase</h2>
        <p class="address-card">/t/{store.slug}</p>
        <p>Terbitkan etalase agar alamat ini bisa dibuka oleh pelanggan.</p>
      </section>}
    </div>
  </Workspace>;
}

export function EditStorePage({ store, values = {}, errors = {}, saved = false }: {
  store: SellerStore; values?: FormValues; errors?: FormErrors; saved?: boolean;
}) {
  const base = '/seller/stores/' + store.id;
  if (store.config.schemaVersion === 2) return <Workspace store={store} current="builder">
    <p class="seller-feedback" role="status">Tampilan toko memakai template modular.</p>
    <a class="button button-dark" href={base + '/builder'}>Buka editor template</a>
  </Workspace>;
  const accent = values.accent ?? store.config.theme.accent;
  return <Workspace store={store} current="edit">
    <PageTitle title="Edit etalase" description="Atur profil, judul utama, dan tema toko di draf." />
    {saved && <p class="seller-feedback is-success" role="status">Draf berhasil disimpan. <a href={base + '/preview'}>Lihat pratinjau</a></p>}
    {errors.general && <p class="seller-feedback is-error" role="alert">{errors.general} <a href={base + '/edit'}>Muat ulang editor</a></p>}
    {canEditStore(store.status) ? <form class="seller-form" action={base + '/edit'} method="post">
      <input type="hidden" name="revision" value={values.revision ?? String(store.revision)} />
      <section class="seller-panel editor-panel" aria-labelledby="identity-title">
        <h2 id="identity-title">Identitas toko</h2>
        <div class="seller-field">
          <label for="edit-name">Nama toko</label>
          <input id="edit-name" name="name" required maxLength={100} value={values.name ?? store.name}
            aria-invalid={Boolean(errors.name)} aria-describedby={errors.name ? 'error-name' : undefined} />
          <FieldError field="name" errors={errors} />
        </div>
        <ModeChoices compact value={values.focus ?? store.config.profile?.focus} errors={errors} />
      </section>
      <section class="seller-panel editor-panel" aria-labelledby="appearance-title">
        <h2 id="appearance-title">Tampilan etalase</h2>
        <div class="seller-field">
          <label for="edit-title">Judul utama</label>
          <input id="edit-title" name="title" required maxLength={120} value={values.title ?? store.config.hero.title}
            aria-invalid={Boolean(errors.title)} aria-describedby={errors.title ? 'error-title' : undefined} />
          <FieldError field="title" errors={errors} />
        </div>
        <div class="seller-field">
          <label for="edit-description">Deskripsi etalase</label>
          <textarea id="edit-description" name="description" required maxLength={500} rows={4}
            aria-invalid={Boolean(errors.description)} aria-describedby={errors.description ? 'error-description' : undefined}>{values.description ?? store.config.hero.description}</textarea>
          <FieldError field="description" errors={errors} />
        </div>
        <fieldset class="mode-fieldset">
          <legend>Aksen warna</legend>
          <div class="theme-choices">
            <label class="mode-choice"><input type="radio" name="accent" value="violet" required checked={accent === 'violet'} /><span class="swatch sky" aria-hidden="true" />Biru</label>
            <label class="mode-choice"><input type="radio" name="accent" value="forest" required checked={accent === 'forest'} /><span class="swatch lime" aria-hidden="true" />Lime</label>
          </div>
          <FieldError field="accent" errors={errors} />
        </fieldset>
      </section>
      <div class="form-actions editor-actions">
        <button class="button button-lime" type="submit">Simpan draf <span aria-hidden="true">✓</span></button>
        <a class="button button-outline" href={base + '/preview'}>Lihat draf tersimpan</a>
      </div>
    </form> : <p class="seller-feedback">Pengeditan tersedia untuk toko dengan status Draf, Terbit, atau Dijeda.</p>}
  </Workspace>;
}

export function StorePreview({ store, offers, mobile, page, offer }: {
  store: SellerStore; offers: OfferSummary[]; mobile: boolean; page?: SitePage; offer?: OfferSummary;
}) {
  const path = '/seller/stores/' + store.id + '/preview';
  function previewUrl(small: boolean, slug?: string, offerSlug?: string) {
    const query = new URLSearchParams();
    if (small) query.set('device', 'mobile');
    if (slug && slug !== 'home') query.set('page', slug);
    if (offerSlug) query.set('offer', offerSlug);
    return query.size ? path + '?' + query.toString() : path;
  }
  return <Workspace store={store} current="preview">
    <div class="preview-toolbar">
      <PageTitle title="Pratinjau etalase" description="Pratinjau privat berdasarkan draf tersimpan." />
      <nav class="access-tabs preview-tabs" aria-label="Ukuran pratinjau">
        <a href={previewUrl(false, page?.slug, offer?.slug)} aria-current={mobile ? undefined : 'page'}>Desktop</a>
        <a href={previewUrl(true, page?.slug, offer?.slug)} aria-current={mobile ? 'page' : undefined}>HP</a>
      </nav>
    </div>
    <div class="form-actions">
      <a class="button button-dark" href={'/seller/stores/' + store.id + '/publish'}>Tinjau penerbitan <span aria-hidden="true">↗</span></a>
    </div>
    {store.config.schemaVersion === 2 && <nav class="access-tabs builder-preview-pages" aria-label="Halaman pratinjau">
      {store.config.site.pages.map(item => <a key={item.slug} href={previewUrl(mobile, item.slug)}
        aria-current={page?.slug === item.slug ? 'page' : undefined}>{item.title}</a>)}
    </nav>}
    <div class="private-preview">
      <div class={'preview-device' + (mobile ? ' preview-mobile' : '')}>
        <div class="preview-address"><span aria-hidden="true">◉</span> /t/{store.slug}{page && page.slug !== 'home' ? '/pages/' + page.slug : ''}{offer ? '/p/' + offer.slug : ''}</div>
        {store.config.schemaVersion === 2
          ? <SiteContent store={{ slug: store.slug, name: store.name, config: store.config, offers }} page={page} offer={offer}
            links={{ page: slug => previewUrl(mobile, slug), offer: slug => previewUrl(mobile, undefined, slug) }} />
          : <StorefrontContent store={{ slug: store.slug, name: store.name, config: store.config, offers }} preview />}
      </div>
    </div>
  </Workspace>;
}

export function SellerAccount({ store, expiresAt, method }: {
  store: SellerStore; expiresAt: number; method: SellerAuthMethod;
}) {
  const labels = { local: 'Akun uji lokal', google: 'Google', password: 'Email dan password' };
  return <Workspace store={store} current="account">
    <PageTitle title="Akun seller" description="Informasi akun dan sesi yang sedang kamu gunakan." />
    <section class="seller-panel" aria-labelledby="account-status">
      <h2 id="account-status">Sesi masuk</h2>
      <dl class="store-facts">
        <div><dt>Metode masuk</dt><dd>{labels[method]}</dd></div>
        <div><dt>Peran</dt><dd>Pemilik toko</dd></div>
        <div><dt>Berlaku sampai</dt><dd>{dateTime.format(expiresAt * 1000)} WIB</dd></div>
      </dl>
      {method !== 'local' && <a class="quiet-link" href="/seller/account/password">Pengaturan password</a>}
    </section>
  </Workspace>;
}

function SharePanel({ url }: { url: string }) {
  return <section class="seller-panel" aria-labelledby="share-heading">
    <h2 id="share-heading">Tautan publik</h2>
    <div class="seller-field share-controls" data-share>
      <label class="sr-only" for="public-store-link">Alamat publik etalase</label>
      <input id="public-store-link" type="url" value={url} readOnly data-share-url />
      <div class="form-actions">
        <button class="button button-lime" type="button" data-copy-link hidden>Salin tautan</button>
        <a class="button button-outline" href={url} target="_blank" rel="noopener">Buka etalase <span aria-hidden="true">↗</span></a>
      </div>
      <p class="small-text" data-copy-status role="status"></p>
    </div>
  </section>;
}

function PublicationNav({ base, history = false }: { base: string; history?: boolean }) {
  return <nav class="access-tabs publication-tabs" aria-label="Pengaturan penerbitan">
    <a href={base + '/publish'} aria-current={history ? undefined : 'page'}>Terbitkan &amp; bagikan</a>
    <a href={base + '/revisions'} aria-current={history ? 'page' : undefined}>Riwayat revisi</a>
  </nav>;
}

export function PublishPage({ store, publicUrl, success = false, error }: {
  store: SellerStore; publicUrl: string; success?: boolean; error?: string;
}) {
  const base = '/seller/stores/' + store.id;
  const checks = publicationChecks(store);
  const ready = checks.profile && checks.draft && checks.terms && checks.status && store.draftChanged;
  const checklist = [
    { ready: checks.profile, label: 'Nama, deskripsi, dan alamat toko valid' },
    { ready: checks.draft, label: 'Draf etalase tersimpan' },
    { ready: checks.terms, label: 'Ketentuan trial sudah disetujui' },
    { ready: checks.status, label: 'Status toko mengizinkan penerbitan' },
  ];
  return <Workspace store={store} current="publication">
    <PageTitle title="Terbitkan etalase" description="Tinjau draf sebelum membagikan etalase ke pelanggan." />
    <PublicationNav base={base} />
    {success && <p role="status" class="seller-feedback is-success">Etalase berhasil diterbitkan.</p>}
    {error && <p role="alert" class="seller-feedback is-error">{error}</p>}
    {store.status === 'LIVE' && <SharePanel url={publicUrl} />}
    <section class="seller-panel" aria-labelledby="publication-checklist">
      <h2 id="publication-checklist">Kesiapan etalase</h2>
      <ul class="publication-checks">
        {checklist.map(check => <li key={check.label}>
          <span class={check.ready ? 'check-ready' : 'check-pending'} aria-hidden="true">{check.ready ? '✓' : '–'}</span>
          <span><span class="sr-only">{check.ready ? 'Siap: ' : 'Perlu dilengkapi: '}</span>{check.label}</span>
        </li>)}
      </ul>
      {store.activeOffers === 0 && <p>Etalase akan tampil sebagai profil toko. Katalog akan muncul saat ada penawaran tayang.</p>}
      {store.status === 'LIVE' && <p>Revisi publik saat ini <strong>v{store.publishedVersion}</strong>{store.draftChanged ? ' · Ada perubahan di draf' : ' · Sudah sesuai draf'}</p>}
      {ready ? <form class="seller-form" method="post" action={base + '/publish'}>
        <input type="hidden" name="draft" value={String(store.revision)} />
        <input type="hidden" name="current" value={store.publishedId ?? ''} />
        <label class="terms-check">
          <input type="checkbox" name="confirm" value="yes" required />
          <span>Saya sudah meninjau draf dan siap menampilkan etalase ini kepada publik.</span>
        </label>
        <div class="form-actions">
          <button class="button button-lime" type="submit">Terbitkan <span aria-hidden="true">↗</span></button>
          <a class="button button-outline" href={base + '/preview'}>Lihat pratinjau</a>
        </div>
      </form> : <a class="quiet-link panel-action" href={base + '/preview'}>Lihat pratinjau draf</a>}
    </section>
  </Workspace>;
}

export function RevisionHistory({ store, revisions, next, older = false, restored = false, error }: {
  store: SellerStore; revisions: PublicationRevision[]; next: number | null;
  older?: boolean; restored?: boolean; error?: string;
}) {
  const base = '/seller/stores/' + store.id;
  const history = base + '/revisions';
  const canRestore = store.status === 'LIVE' && store.publishedId && store.termsAccepted;
  return <Workspace store={store} current="publication">
    <PageTitle title="Riwayat revisi" description="Lihat versi yang pernah terbit atau pulihkan salah satunya sebagai versi publik baru." />
    <PublicationNav base={base} history />
    {restored && <p role="status" class="seller-feedback is-success">Versi dipulihkan sebagai revisi publik baru. <a href={'/t/' + store.slug}>Buka etalase</a></p>}
    {error && <p role="alert" class="seller-feedback is-error">{error}</p>}
    {revisions.length === 0
      ? <section class="seller-panel"><h2>{older ? 'Tidak ada revisi lebih lama' : 'Belum ada revisi terbit'}</h2>
        <a class="quiet-link panel-action" href={older ? history : base + '/publish'}>{older ? 'Lihat revisi terbaru' : 'Siapkan penerbitan pertama'}</a>
      </section>
      : <ol class="revision-list" aria-label="Daftar revisi terbit">
        {revisions.map(item => {
          const active = item.id === store.publishedId && store.status === 'LIVE';
          return <li class="seller-panel revision-row" key={item.id}>
            <div class="revision-top">
              <div>
                <p class="small-text">Versi {item.number} · {dateTime.format(item.createdAt * 1000)} WIB</p>
                <h2>{item.title || item.name}</h2>
              </div>
              {active && <span class="status-pill">Sedang tayang</span>}
            </div>
            {canRestore && !active && <details class="restore-control">
              <summary>Pulihkan versi {item.number}</summary>
              <form class="seller-form" method="post" action={base + '/restore'}>
                <input type="hidden" name="source" value={item.id} />
                <input type="hidden" name="current" value={store.publishedId ?? ''} />
                <label class="terms-check">
                  <input type="checkbox" name="confirm" value="yes" required />
                  <span>Jadikan versi {item.number} sebagai revisi publik baru. Draf tersimpan tetap tersedia untuk diedit.</span>
                </label>
                <div class="form-actions"><button class="button button-dark" type="submit">Konfirmasi pulihkan</button></div>
              </form>
            </details>}
          </li>;
        })}
      </ol>}
    {(older || next !== null) && <nav class="form-actions" aria-label="Halaman riwayat">
      {older && <a class="button button-outline" href={history}>Revisi terbaru</a>}
      {next !== null && <a class="button button-outline" href={history + '?before=' + next}>Revisi lebih lama <span aria-hidden="true">→</span></a>}
    </nav>}
  </Workspace>;
}
