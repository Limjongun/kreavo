import { html } from 'hono/html';
import type { PropsWithChildren } from 'hono/jsx';
import { personas } from './identity';
import { trialTerms, type SellerStore } from './stores';

type LoginMode = 'local' | 'google' | 'closed';
export type FormValues = { name?: string; slug?: string; description?: string; terms?: string };
export type FormErrors = Partial<Record<keyof FormValues, string>> & { general?: string };

function SellerLayout({ title, signedIn = false, children }: PropsWithChildren<{ title: string; signedIn?: boolean }>) {
  return html`<!doctype html>${<html lang="id">
    <head>
      <meta charset="utf-8" />
      <meta name="viewport" content="width=device-width, initial-scale=1" />
      <meta name="robots" content="noindex, nofollow" />
      <title>{title} | Kreavo</title>
      <link rel="stylesheet" href="/theme.css" />
      <link rel="stylesheet" href="/seller.css" />
    </head>
    <body>
      <header class="container site-nav">
        <a class="brand" href="/" aria-label="Kreavo, beranda"><span class="brand-mark" aria-hidden="true" />kreavo</a>
        {signedIn
          ? <form method="post" action="/auth/logout"><button class="button button-outline" type="submit">Keluar</button></form>
          : <a class="button button-outline" href="/app">Coba demo</a>}
      </header>
      <main class="container seller-main">{children}</main>
    </body>
  </html>}`;
}

export function SellerLogin({ mode, error }: { mode: LoginMode; error?: string }) {
  return <SellerLayout title="Masuk seller">
    <div class="seller-split">
      <div class="seller-intro dark-surface">
        <p class="seller-kicker">Ruang seller</p>
        <h1>Mulai dari tokomu.</h1>
        <p>Daftarkan etalase produk digital dan jasa untuk brand kamu.</p>
      </div>
      <section class="seller-panel" aria-labelledby="login-title">
        <h2 id="login-title">Masuk sebagai seller</h2>
        {error && <p class="seller-error" role="alert">{error}</p>}
        {mode === 'local' && <>
          <p>Pilih akun uji lokal untuk mencoba alur pembuatan toko.</p>
          <form class="seller-personas" method="post" action="/auth/local">
            {Object.entries(personas).map(([id, name]) =>
              <button key={id} class="button button-dark" type="submit" name="persona" value={id}>Masuk sebagai {name}</button>
            )}
          </form>
        </>}
        {mode === 'google' && <>
          <p>Gunakan akun Google yang terdaftar sebagai peserta trial Kreavo.</p>
          <form method="post" action="/auth/google/start">
            <button class="button button-dark" type="submit">Masuk dengan Google <span aria-hidden="true">↗</span></button>
          </form>
        </>}
        {mode === 'closed' && <p>Login seller belum dibuka untuk trial ini. Kamu bisa menjelajahi simulator dan etalase contoh.</p>}
      </section>
    </div>
  </SellerLayout>;
}

export function CreateStorePage({ values = {}, errors = {} }: { values?: FormValues; errors?: FormErrors }) {
  return <SellerLayout title="Buat toko" signedIn>
    <div class="seller-split">
      <div class="seller-intro dark-surface">
        <p class="seller-kicker">Ruang seller</p>
        <h1>Buat toko pertamamu.</h1>
        <p>Mulai dengan nama, alamat etalase, dan deskripsi singkat. Toko akan tersimpan sebagai draf.</p>
      </div>
      <section class="seller-panel" aria-labelledby="form-title">
        <h2 id="form-title">Profil toko</h2>
        {errors.general && <p class="seller-error" role="alert">{errors.general}</p>}
        <form class="seller-form" method="post" action="/seller/stores">
          <div class="seller-field">
            <label for="store-name">Nama toko</label>
            <input id="store-name" name="name" required maxLength={100} value={values.name ?? ''} aria-invalid={Boolean(errors.name)} aria-describedby={errors.name ? 'error-name' : undefined} />
            {errors.name && <span class="field-error" id="error-name">{errors.name}</span>}
          </div>
          <div class="seller-field">
            <label for="store-slug">Alamat etalase</label>
            <div class="slug-field"><span aria-hidden="true">/t/</span>
              <input id="store-slug" name="slug" required minLength={3} maxLength={48} value={values.slug ?? ''}
                pattern="[a-z0-9][a-z0-9\x2d]{1,46}[a-z0-9]" autoCapitalize="none" spellcheck={false}
                aria-invalid={Boolean(errors.slug)} aria-describedby={errors.slug ? 'hint-slug error-slug' : 'hint-slug'} />
            </div>
            <small id="hint-slug">3–48 karakter. Gunakan huruf kecil, angka, atau tanda hubung di tengah.</small>
            {errors.slug && <span class="field-error" id="error-slug">{errors.slug}</span>}
          </div>
          <div class="seller-field">
            <label for="store-description">Deskripsi singkat</label>
            <textarea id="store-description" name="description" required maxLength={500} rows={3}
              aria-invalid={Boolean(errors.description)} aria-describedby={errors.description ? 'error-description' : undefined}>{values.description ?? ''}</textarea>
            {errors.description && <span class="field-error" id="error-description">{errors.description}</span>}
          </div>
          <div class="seller-field">
            <label class="terms-check">
              <input type="checkbox" name="terms" value={trialTerms} required checked={values.terms === trialTerms}
                aria-invalid={Boolean(errors.terms)} aria-describedby={errors.terms ? 'error-terms' : undefined} />
              <span>Saya setuju memakai data contoh selama trial dan memahami bahwa toko ini belum menerima pesanan.</span>
            </label>
            {errors.terms && <span class="field-error" id="error-terms">{errors.terms}</span>}
          </div>
          <button class="button button-lime" type="submit">Buat toko <span aria-hidden="true">↗</span></button>
        </form>
      </section>
    </div>
  </SellerLayout>;
}

const storeStatuses: Record<SellerStore['status'], string> = {
  DRAFT: 'Draf', LIVE: 'Terbit', PAUSED: 'Dijeda', SUSPENDED: 'Ditangguhkan', CLOSED: 'Ditutup',
};

export function SellerDashboard({ store }: { store: SellerStore }) {
  return <SellerLayout title="Dashboard seller" signedIn>
    <section class="seller-intro dark-surface dashboard-heading">
      <p class="seller-kicker">Dashboard seller</p>
      <h1>{store.name}</h1>
      <span class="status-pill">{storeStatuses[store.status]}</span>
    </section>
    <section class="seller-panel dashboard-panel" aria-labelledby="profile-title">
      <h2 id="profile-title">Profil toko</h2>
      <dl class="store-facts">
        <div><dt>Alamat etalase</dt><dd>{store.status === 'LIVE' ? <a href={'/t/' + store.slug}>/t/{store.slug}</a> : '/t/' + store.slug}</dd></div>
        <div><dt>Status</dt><dd>{storeStatuses[store.status]}</dd></div>
      </dl>
      {store.status === 'DRAFT' && <p>Etalase bisa diakses pelanggan setelah diterbitkan.</p>}
    </section>
  </SellerLayout>;
}
