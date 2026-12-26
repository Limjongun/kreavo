import { html } from 'hono/html';
import type { PropsWithChildren } from 'hono/jsx';
import { personas } from './identity';
import { trialTerms } from './stores';

type LoginMode = 'local' | 'google' | 'closed';
export type AuthIntent = 'login' | 'register';
export type FormValues = Partial<Record<'name' | 'slug' | 'description' | 'terms' | 'focus' | 'title' | 'accent' | 'revision', string>>;
export type FormErrors = FormValues & { general?: string };

export const storeModes = {
  digital: { label: 'Produk digital', icon: '✦', hint: 'Template, aset desain, dan karya digital.' },
  services: { label: 'Jasa', icon: '↗', hint: 'Konsultasi, desain, dan layanan keahlian.' },
  hybrid: { label: 'Produk dan jasa', icon: '◒', hint: 'Gabungkan keduanya dalam satu etalase.' },
} as const;

export function SellerLayout({ title, signedIn = false, preview = false, builder = false, children }: PropsWithChildren<{
  title: string; signedIn?: boolean; preview?: boolean; builder?: boolean;
}>) {
  return html`<!doctype html>${<html lang="id">
    <head>
      <meta charset="utf-8" />
      <meta name="viewport" content="width=device-width, initial-scale=1" />
      <meta name="robots" content="noindex, nofollow" />
      <title>{title} | Kreavo</title>
      <link rel="stylesheet" href="/theme.css" />
      <link rel="stylesheet" href="/seller.css" />
      {preview && <>
        <link rel="stylesheet" href="/storefront.css" />
        <link rel="stylesheet" href="/template.css" />
        <script type="module" src="/storefront.js"></script>
      </>}
      {builder && <script type="module" src="/builder.js"></script>}
      <script type="module" src="/seller.js"></script>
    </head>
    <body class="seller-shell">
      <a class="seller-skip" href="#seller-main">Ke konten utama</a>
      <header class="seller-topbar">
        <div class="container seller-topbar-inner">
          <a class="brand" href="/" aria-label="Kreavo, beranda"><span class="brand-mark" aria-hidden="true" />kreavo</a>
          {signedIn
            ? <form method="post" action="/auth/logout"><button class="button button-outline" type="submit">Keluar <span aria-hidden="true">↗</span></button></form>
            : <a class="button button-outline" href="/app">Coba demo <span aria-hidden="true">↗</span></a>}
        </div>
      </header>
      <main class="container seller-main" id="seller-main">{children}</main>
    </body>
  </html>}`;
}

export function SellerLogin({ mode, intent = 'login', error }: { mode: LoginMode; intent?: AuthIntent; error?: string }) {
  const register = intent === 'register';
  return <SellerLayout title={register ? 'Daftar seller' : 'Masuk seller'}>
    <div class="access-grid">
      <section class="access-art dark-surface" aria-labelledby="access-value">
        <div>
          <p class="seller-eyebrow">Kreavo untuk seller</p>
          <h2 id="access-value">{register ? 'Bangun etalasemu.' : 'Karyamu punya tempat.'}</h2>
          <p>Siapkan etalase produk digital dan jasa dalam satu tautan.</p>
        </div>
        <div class="access-cover">
          <img src="/media/studio-larik.webp" alt="" width="1120" height="630" />
          <div><strong>Studio Larik</strong><a href="/t/studio-larik">Lihat contoh <span aria-hidden="true">↗</span></a></div>
        </div>
      </section>
      <section class="seller-panel access-form">
        <nav class="access-tabs" aria-label="Akses akun seller">
          <a href="/seller/login" aria-current={register ? undefined : 'page'}>Masuk</a>
          <a href="/seller/register" aria-current={register ? 'page' : undefined}>Daftar</a>
        </nav>
        <div class="seller-title">
          <h1>{register ? 'Daftar sebagai seller' : 'Masuk sebagai seller'}</h1>
          <p>{register ? 'Hubungkan akun Google, lalu isi profil toko pertama.' : 'Buka ruang kerja untuk menyiapkan dan mengelola tokomu.'}</p>
        </div>
        {error && <p class="seller-feedback is-error" role="alert">{error}</p>}
        {mode === 'local' && <>
          <p>Pilih akun uji lokal.</p>
          <form class="seller-personas" method="post" action="/auth/local">
            <input type="hidden" name="intent" value={intent} />
            {Object.entries(personas).map(([id, name]) =>
              <button key={id} class="button button-dark" type="submit" name="persona" value={id}>Masuk sebagai {name}</button>
            )}
          </form>
        </>}
        {mode === 'google' && <form class="google-form" method="post" action="/auth/google/start">
          <input type="hidden" name="intent" value={intent} />
          <button class="button button-dark" type="submit">{register ? 'Daftar dengan Google' : 'Masuk dengan Google'} <span aria-hidden="true">↗</span></button>
          <p class="small-text">Akses trial tersedia untuk akun Google yang diundang.</p>
        </form>}
        {mode === 'closed' && <p>Login seller belum dibuka untuk trial ini. Kamu bisa menjelajahi simulator dan etalase contoh.</p>}
      </section>
    </div>
  </SellerLayout>;
}

export function FieldError({ field, errors }: { field: keyof FormValues; errors: FormErrors }) {
  return errors[field] ? <span class="field-error" id={'error-' + field}>{errors[field]}</span> : null;
}

export function ModeChoices({ value, errors, compact = false }: { value?: string; errors: FormErrors; compact?: boolean }) {
  return <fieldset class={'mode-fieldset' + (compact ? ' compact-modes' : '')}>
    <legend>{compact ? 'Fokus toko' : 'Apa yang akan kamu tawarkan?'}</legend>
    <div class="mode-grid">
      {compact && <label class="mode-choice">
        <input type="radio" name="focus" value="" checked={!value} required />
        <span><strong>Belum dipilih</strong></span>
      </label>}
      {Object.entries(storeModes).map(([key, mode]) =>
        <label class="mode-choice" key={key}>
          <input type="radio" name="focus" value={key} checked={(value ?? (compact ? '' : 'hybrid')) === key} required aria-describedby={errors.focus ? 'error-focus' : undefined} />
          <span class="mode-icon" aria-hidden="true">{mode.icon}</span>
          <span><strong>{mode.label}</strong>{!compact && <small>{mode.hint}</small>}</span>
        </label>
      )}
    </div>
    <FieldError field="focus" errors={errors} />
  </fieldset>;
}

export function CreateStorePage({ values = {}, errors = {} }: { values?: FormValues; errors?: FormErrors }) {
  const focus = values.focus && Object.hasOwn(storeModes, values.focus) ? values.focus as keyof typeof storeModes : 'hybrid';
  const initialStep = errors.focus ? 0 : errors.name || errors.slug || errors.description || errors.general ? 1 : errors.terms ? 2 : 0;
  return <SellerLayout title="Buat toko" signedIn>
    <div class="onboard-grid">
      <aside class="onboard-aside dark-surface">
        <p class="seller-eyebrow">Pendaftaran toko</p>
        <h1>Buat toko pertamamu.</h1>
        <p>Selesaikan profil awal untuk mendapatkan alamat etalase.</p>
        <ol class="setup-progress" aria-label="Urutan pendaftaran">
          <li data-step-dot><span aria-hidden="true">1</span> Model toko</li>
          <li data-step-dot><span aria-hidden="true">2</span> Profil toko</li>
          <li data-step-dot><span aria-hidden="true">3</span> Tinjau</li>
        </ol>
      </aside>
      <section class="seller-panel onboarding-panel" aria-label="Formulir pendaftaran toko">
        {errors.general && <p class="seller-feedback is-error" role="alert">{errors.general}</p>}
        <form class="seller-form" method="post" action="/seller/stores" data-onboarding data-initial-step={initialStep}>
          <section class="onboard-step" data-step aria-label="Model toko">
            <ModeChoices value={values.focus} errors={errors} />
          </section>
          <section class="onboard-step" data-step aria-labelledby="profile-step">
            <h2 id="profile-step" tabindex={-1}>Profil toko</h2>
            <div class="seller-field">
              <label for="store-name">Nama toko</label>
              <input id="store-name" name="name" required maxLength={100} value={values.name ?? ''} placeholder="Contoh Studio Larik" aria-invalid={Boolean(errors.name)} aria-describedby={errors.name ? 'error-name' : undefined} />
              <FieldError field="name" errors={errors} />
            </div>
            <div class="seller-field">
              <label for="store-slug">Alamat etalase</label>
              <div class="slug-field"><span aria-hidden="true">/t/</span>
                <input id="store-slug" name="slug" required minLength={3} maxLength={48} value={values.slug ?? ''}
                  pattern="[a-z0-9][a-z0-9\x2d]{1,46}[a-z0-9]" autoCapitalize="none" spellcheck={false}
                  aria-invalid={Boolean(errors.slug)} aria-describedby={errors.slug ? 'hint-slug error-slug' : 'hint-slug'} />
              </div>
              <small id="hint-slug">3–48 karakter. Gunakan huruf kecil, angka, atau tanda hubung di tengah.</small>
              <FieldError field="slug" errors={errors} />
            </div>
            <div class="seller-field">
              <label for="store-description">Deskripsi singkat</label>
              <textarea id="store-description" name="description" required maxLength={500} rows={3}
                aria-invalid={Boolean(errors.description)} aria-describedby={errors.description ? 'error-description' : undefined}>{values.description ?? ''}</textarea>
              <FieldError field="description" errors={errors} />
            </div>
          </section>
          <section class="onboard-step" data-step aria-labelledby="review-step">
            <h2 id="review-step" tabindex={-1}>Tinjau profil toko</h2>
            <dl class="review-summary" aria-label="Ringkasan pendaftaran">
              <div><dt>Nama</dt><dd data-review-name>{values.name || 'Isi nama toko'}</dd></div>
              <div><dt>Alamat</dt><dd data-review-slug>{values.slug ? '/t/' + values.slug : 'Pilih alamat'}</dd></div>
              <div><dt>Fokus</dt><dd data-review-focus>{storeModes[focus].label}</dd></div>
            </dl>
            <label class="terms-check">
              <input type="checkbox" name="terms" value={trialTerms} required checked={values.terms === trialTerms}
                aria-invalid={Boolean(errors.terms)} aria-describedby={errors.terms ? 'error-terms' : undefined} />
              <span>Saya setuju memakai data contoh selama trial. Toko dibuat sebagai draf.</span>
            </label>
            <FieldError field="terms" errors={errors} />
          </section>
          <div class="form-actions">
            <button class="button button-outline" type="button" data-back hidden>Kembali</button>
            <button class="button button-dark" type="button" data-next hidden>Lanjut <span aria-hidden="true">→</span></button>
            <button class="button button-lime" type="submit" data-create>Buat toko <span aria-hidden="true">↗</span></button>
          </div>
        </form>
      </section>
    </div>
  </SellerLayout>;
}
