import type { PropsWithChildren } from 'hono/jsx';
import type { OfferSummary } from '../../../../packages/contracts/storefront';
import { StorefrontContent } from '../stores/view';
import { canEditStore, type SellerStore } from './stores';
import { FieldError, ModeChoices, SellerLayout, storeModes, type FormErrors, type FormValues } from './view';

const statuses: Record<SellerStore['status'], string> = {
  DRAFT: 'Draf', LIVE: 'Terbit', PAUSED: 'Dijeda', SUSPENDED: 'Ditangguhkan', CLOSED: 'Ditutup',
};
const sections = {
  overview: { label: 'Ringkasan', href: '', icon: '▦' },
  edit: { label: 'Edit etalase', href: '/edit', icon: '✎' },
  preview: { label: 'Pratinjau', href: '/preview', icon: '◫' },
  account: { label: 'Akun', href: '/account', icon: '◉' },
} as const;
const dateTime = new Intl.DateTimeFormat('id-ID', {
  dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Jakarta',
});

function Workspace({ store, current, children }: PropsWithChildren<{
  store: SellerStore; current: keyof typeof sections;
}>) {
  const base = '/seller/stores/' + store.id;
  return <SellerLayout title={sections[current].label + ' · ' + store.name} signedIn preview={current === 'preview'}>
    <div class="workbench-grid">
      <aside class="workbench-sidebar" aria-label="Ruang kerja toko">
        <div class="workbench-identity">
          <span class="store-avatar" aria-hidden="true">{Array.from(store.name)[0]?.toUpperCase()}</span>
          <div><strong>{store.name}</strong><small>/t/{store.slug}</small></div>
        </div>
        <nav aria-label="Menu seller" class="workbench-nav">
          {Object.entries(sections).map(([key, section]) =>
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

function PageTitle({ title, description }: { title: string; description: string }) {
  return <div class="seller-title"><h1>{title}</h1><p>{description}</p></div>;
}

export function SellerDashboard({ store }: { store: SellerStore }) {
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
        <a class="button button-lime" href={base + '/preview'}>Buka pratinjau <span aria-hidden="true">↗</span></a>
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
      <section class="seller-panel" aria-labelledby="store-address">
        <h2 id="store-address">Alamat etalase</h2>
        <p class="address-card">/t/{store.slug}</p>
        {store.status === 'LIVE'
          ? <a class="quiet-link panel-action" href={'/t/' + store.slug}>Buka halaman publik <span aria-hidden="true">↗</span></a>
          : <p>Pakai pratinjau privat untuk meninjau etalase sebelum dibagikan.</p>}
      </section>
    </div>
  </Workspace>;
}

export function EditStorePage({ store, values = {}, errors = {}, saved = false }: {
  store: SellerStore; values?: FormValues; errors?: FormErrors; saved?: boolean;
}) {
  const base = '/seller/stores/' + store.id;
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

export function StorePreview({ store, offers, mobile }: { store: SellerStore; offers: OfferSummary[]; mobile: boolean }) {
  const path = '/seller/stores/' + store.id + '/preview';
  return <Workspace store={store} current="preview">
    <div class="preview-toolbar">
      <PageTitle title="Pratinjau etalase" description="Pratinjau privat berdasarkan draf tersimpan." />
      <nav class="access-tabs preview-tabs" aria-label="Ukuran pratinjau">
        <a href={path} aria-current={mobile ? undefined : 'page'}>Desktop</a>
        <a href={path + '?device=mobile'} aria-current={mobile ? 'page' : undefined}>HP</a>
      </nav>
    </div>
    <div class="private-preview">
      <div class={'preview-device' + (mobile ? ' preview-mobile' : '')}>
        <div class="preview-address"><span aria-hidden="true">◉</span> /t/{store.slug}</div>
        <StorefrontContent store={{ slug: store.slug, name: store.name, config: store.config, offers }} preview />
      </div>
    </div>
  </Workspace>;
}

export function SellerAccount({ store, expiresAt, local }: { store: SellerStore; expiresAt: number; local: boolean }) {
  return <Workspace store={store} current="account">
    <PageTitle title="Akun seller" description="Informasi akun dan sesi yang sedang kamu gunakan." />
    <section class="seller-panel" aria-labelledby="account-status">
      <h2 id="account-status">Sesi masuk</h2>
      <dl class="store-facts">
        <div><dt>Metode masuk</dt><dd>{local ? 'Akun uji lokal' : 'Google'}</dd></div>
        <div><dt>Peran</dt><dd>Pemilik toko</dd></div>
        <div><dt>Berlaku sampai</dt><dd>{dateTime.format(expiresAt * 1000)} WIB</dd></div>
      </dl>
    </section>
  </Workspace>;
}
