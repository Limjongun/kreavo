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
      <meta name="theme-color" content="#000000" />
      <title>{title} | Kreavo</title>
      <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
      <script src="/theme.js"></script>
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
          <div class="seller-topbar-actions">
            <button class="kr-theme-toggle" type="button" data-theme-toggle aria-label="Ganti mode warna" title="Ganti mode warna"><span class="kr-theme-icon" aria-hidden="true"></span></button>
            {signedIn
              ? <form method="post" action="/auth/logout"><button class="button button-outline" type="submit">Keluar <span aria-hidden="true">↗</span></button></form>
              : <a class="button button-outline" href="/app">Coba demo <span aria-hidden="true">↗</span></a>}
          </div>
        </div>
      </header>
      <main class="container seller-main" id="seller-main">{children}</main>
    </body>
  </html>}`;
}

export type AuthView = 'login' | 'register' | 'forgot';
export type AuthValues = { name?: string; email?: string; remember?: boolean; terms?: boolean };
export type AuthErrors = Partial<Record<'name' | 'email' | 'password' | 'confirm' | 'terms' | 'general', string>>;

function AuthShell({ title, children }: PropsWithChildren<{ title: string }>) {
  return html`<!doctype html>${<html lang="id">
    <head>
      <meta charset="utf-8" />
      <meta name="viewport" content="width=device-width, initial-scale=1" />
      <meta name="robots" content="noindex, nofollow" />
      <meta name="theme-color" content="#000000" />
      <title>{title} | Kreavo</title>
      <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
      <script src="/theme.js"></script>
      <link rel="stylesheet" href="/theme.css" />
      <link rel="stylesheet" href="/auth.css" />
      <script type="module" src="/seller.js"></script>
    </head>
    <body class="auth-shell">
      <div class="auth-bg" aria-hidden="true"><span class="auth-orb auth-orb-a" /><span class="auth-orb auth-orb-b" /></div>
      <header class="auth-topbar">
        <a class="auth-brand" href="/" aria-label="Kreavo, beranda"><span class="brand-mark" aria-hidden="true" />kreavo</a>
        <nav class="auth-nav" aria-label="Navigasi akun">
          <button class="kr-theme-toggle" type="button" data-theme-toggle aria-label="Ganti mode warna" title="Ganti mode warna"><span class="kr-theme-icon" aria-hidden="true"></span></button>
          <a href="/">Beranda</a>
          <a href="/app">Demo</a>
          <a class="auth-nav-pill" href="/seller">Ruang seller</a>
        </nav>
      </header>
      {children}
      <footer class="auth-foot">
        <span>© 2026 Kreavo. Etalase digital untuk produk dan jasa.</span>
        <span>Dibangun di Cloudflare Workers &amp; D1.</span>
      </footer>
    </body>
  </html>}`;
}

export function SellerLogin({ mode, intent = 'login', error, passwordEnabled = false, view = 'login', values = {}, errors = {}, notice }: {
  mode: LoginMode;
  intent?: AuthIntent;
  error?: string;
  passwordEnabled?: boolean;
  view?: AuthView;
  values?: AuthValues;
  errors?: AuthErrors;
  notice?: string;
}) {
  const register = view === 'register' || (view === 'login' && intent === 'register');
  const forgot = view === 'forgot';
  const pageTitle = forgot ? 'Lupa password' : register ? 'Daftar seller' : 'Masuk seller';
  const heading = forgot ? 'Lupa password?' : register ? 'Daftar sebagai seller' : 'Masuk sebagai seller';
  const sub = forgot
    ? mode === 'google' ? 'Masuk dengan Google, lalu atur password baru dari akun seller.' : 'Masukkan email yang kamu pakai untuk akun Kreavo.'
    : register
      ? 'Buat akun untuk mulai menyiapkan etalase pertamamu.'
      : 'Buka ruang kerja untuk menyiapkan dan mengelola tokomu.';
  const showcaseTitle = register
    ? <>Mulai dari <em>etalase</em> pertamamu.</>
    : forgot
      ? <>Kembali ke <em>etalasemu</em>.</>
      : <>Karyamu punya <em>tempat.</em></>;
  const showcaseLead = register
    ? 'Satu akun untuk membuat toko, memilih template Digital Store, dan membagikan tautan ke pelanggan.'
    : forgot
      ? 'Setelah masuk dengan Google, buka pengaturan password di ruang seller.'
      : 'Masuk untuk melanjutkan menyiapkan etalase, katalog, dan penerbitan tokomu.';
  const generalError = errors.general ?? error;
  const googleLabel = forgot ? 'Pulihkan dengan Google' : register ? 'Daftar dengan Google' : 'Masuk dengan Google';

  return <AuthShell title={pageTitle}>
    <main class="auth-main">
      <section class="auth-showcase" aria-labelledby="auth-showcase-title">
        <div class="auth-showcase-copy">
          <p class="auth-eyebrow">{forgot ? 'Pemulihan akun' : 'Ruang seller Kreavo'}</p>
          <h1 id="auth-showcase-title" class="auth-headline">{showcaseTitle}</h1>
          <p class="auth-lead">{showcaseLead}</p>
        </div>
        <ul class="auth-points">
          <li><span class="auth-point-icon" aria-hidden="true">✓</span>Template Digital Store dengan lima halaman siap pakai.</li>
          <li><span class="auth-point-icon" aria-hidden="true">✓</span>Pratinjau privat, penerbitan, dan riwayat revisi.</li>
          <li><span class="auth-point-icon" aria-hidden="true">✓</span>Masuk dengan Google atau email dan password.</li>
        </ul>
        <div class="auth-preview" aria-hidden="true">
          <div class="auth-preview-top">
            <span class="auth-preview-dots"><i /><i /><i /></span>
            <span class="auth-preview-url">kreavo / t / studio-larik</span>
            <span class="auth-preview-live"><i /> Live</span>
          </div>
          <div class="auth-preview-body">
            <img src="/media/studio-larik.webp" alt="" width="960" height="540" />
            <div class="auth-preview-card">
              <span class="auth-preview-thumb" aria-hidden="true">✦</span>
              <div><strong>Studio Larik</strong><small>Produk digital &amp; jasa desain</small></div>
              <span class="auth-preview-pill">Terbit</span>
            </div>
          </div>
        </div>
      </section>

      <section class="auth-panel" aria-labelledby="auth-heading">
        {!forgot && <nav class="auth-tabs" aria-label="Pilihan akun">
          <a href="/seller/login" aria-current={!register ? 'page' : undefined}>Masuk</a>
          <a href="/seller/register" aria-current={register ? 'page' : undefined}>Daftar</a>
        </nav>}
        {forgot && <a class="auth-back" href="/seller/login"><span aria-hidden="true">←</span> Kembali ke halaman masuk</a>}

        <div class="auth-heading">
          <h2 id="auth-heading">{heading}</h2>
          <p>{sub}</p>
        </div>

        {notice && <p class="auth-feedback is-notice" role="status">{notice}</p>}
        {generalError && <p class="auth-feedback" role="alert">{generalError}</p>}

        {mode === 'google' && <form class="auth-google-form" method="post" action="/auth/google/start">
          <input type="hidden" name="intent" value={intent} />
          <button class="auth-google" type="submit"><span class="auth-google-mark" aria-hidden="true" />{googleLabel}</button>
        </form>}

        {mode === 'google' && passwordEnabled && !register && !forgot && <div class="auth-divider"><span>atau lanjutkan dengan email</span></div>}

        {passwordEnabled && !forgot && !register && <form class="auth-form" method="post" action="/auth/password/login">
          <div class="auth-field">
            <label for="auth-email">Email</label>
            <input id="auth-email" name="email" type="email" inputmode="email" autocomplete="email" autocapitalize="none" spellcheck={false}
              required maxLength={254} value={values.email ?? ''} placeholder="nama@email.com"
              aria-invalid={Boolean(errors.email)} aria-describedby={errors.email ? 'auth-error-email' : undefined} />
            {errors.email && <span class="field-error" id="auth-error-email">{errors.email}</span>}
          </div>
          <div class="auth-field">
            <div class="auth-label-row"><label for="auth-password">Password</label><a class="auth-link" href="/seller/forgot">Lupa password?</a></div>
            <div class="auth-password">
              <input id="auth-password" name="password" type="password" autocomplete="current-password" required maxLength={128}
                placeholder="Masukkan password" aria-invalid={Boolean(errors.password)} aria-describedby={errors.password ? 'auth-error-password' : undefined} />
              <button class="auth-eye" type="button" data-toggle-password="auth-password" aria-label="Tampilkan password" aria-pressed="false"><span class="auth-eye-icon" aria-hidden="true" /></button>
            </div>
            {errors.password && <span class="field-error" id="auth-error-password">{errors.password}</span>}
          </div>
          <div class="auth-row">
            <label class="auth-check"><input type="checkbox" name="remember" value="1" checked={Boolean(values.remember)} /><span>Ingat saya selama 30 hari</span></label>
          </div>
          <button class="auth-submit" type="submit">Masuk ke ruang seller <span aria-hidden="true">→</span></button>
        </form>}

        {mode === 'local' && register && <form class="auth-form" method="post" action="/auth/password/register">
          <div class="auth-field">
            <label for="auth-name">Nama lengkap</label>
            <input id="auth-name" name="name" type="text" autocomplete="name" required minLength={2} maxLength={80}
              value={values.name ?? ''} placeholder="Nama kamu"
              aria-invalid={Boolean(errors.name)} aria-describedby={errors.name ? 'auth-error-name' : undefined} />
            {errors.name && <span class="field-error" id="auth-error-name">{errors.name}</span>}
          </div>
          <div class="auth-field">
            <label for="auth-email">Email</label>
            <input id="auth-email" name="email" type="email" inputmode="email" autocomplete="email" autocapitalize="none" spellcheck={false}
              required maxLength={254} value={values.email ?? ''} placeholder="nama@email.com"
              aria-invalid={Boolean(errors.email)} aria-describedby={errors.email ? 'auth-error-email' : undefined} />
            {errors.email && <span class="field-error" id="auth-error-email">{errors.email}</span>}
          </div>
          <div class="auth-field">
            <label for="auth-password">Password</label>
            <div class="auth-password">
              <input id="auth-password" name="password" type="password" autocomplete="new-password" required minLength={8} maxLength={128}
                placeholder="Minimal 8 karakter" data-password-strength
                aria-invalid={Boolean(errors.password)} aria-describedby={errors.password ? 'auth-error-password' : 'auth-password-hint'} />
              <button class="auth-eye" type="button" data-toggle-password="auth-password" aria-label="Tampilkan password" aria-pressed="false"><span class="auth-eye-icon" aria-hidden="true" /></button>
            </div>
            <div class="auth-meter" data-password-meter data-score="0" aria-hidden="true"><i /><i /><i /><i /></div>
            {errors.password
              ? <span class="field-error" id="auth-error-password">{errors.password}</span>
              : <small class="auth-hint" id="auth-password-hint" data-password-hint>Minimal 8 karakter, berisi huruf dan angka.</small>}
          </div>
          <div class="auth-field">
            <label for="auth-confirm">Konfirmasi password</label>
            <div class="auth-password">
              <input id="auth-confirm" name="confirm" type="password" autocomplete="new-password" required maxLength={128}
                placeholder="Ulangi password" data-password-confirm
                aria-invalid={Boolean(errors.confirm)} aria-describedby={errors.confirm ? 'auth-error-confirm' : 'auth-confirm-hint'} />
            </div>
            {errors.confirm
              ? <span class="field-error" id="auth-error-confirm">{errors.confirm}</span>
              : <small class="auth-hint" id="auth-confirm-hint" data-confirm-hint />}
          </div>
          <div class="auth-terms">
            <label class="auth-check auth-check-top"><input id="auth-terms" type="checkbox" name="terms" value={trialTerms} required checked={Boolean(values.terms)}
              aria-invalid={Boolean(errors.terms)} aria-describedby={errors.terms ? 'auth-error-terms' : undefined} /><span>Saya setuju dengan ketentuan trial Kreavo dan data contoh dipakai selama masa trial.</span></label>
            {errors.terms && <span class="field-error" id="auth-error-terms">{errors.terms}</span>}
          </div>
          <div class="auth-row">
            <label class="auth-check"><input type="checkbox" name="remember" value="1" checked={Boolean(values.remember)} /><span>Ingat saya selama 30 hari</span></label>
          </div>
          <button class="auth-submit" type="submit">Buat akun seller <span aria-hidden="true">→</span></button>
        </form>}

        {mode === 'local' && forgot && <form class="auth-form" method="post" action="/auth/password/forgot">
          <div class="auth-field">
            <label for="auth-email">Email</label>
            <input id="auth-email" name="email" type="email" inputmode="email" autocomplete="email" autocapitalize="none" spellcheck={false}
              required maxLength={254} value={values.email ?? ''} placeholder="nama@email.com"
              aria-invalid={Boolean(errors.email)} aria-describedby={errors.email ? 'auth-error-email' : undefined} />
            {errors.email && <span class="field-error" id="auth-error-email">{errors.email}</span>}
          </div>
          <button class="auth-submit" type="submit">Lanjutkan <span aria-hidden="true">→</span></button>
          <p class="auth-legal">Untuk memulihkan akses lokal, gunakan akun uji di halaman masuk atau hubungi pengelola.</p>
        </form>}

        {mode === 'local' && !forgot && <>
          <div class="auth-divider"><span>akun uji lokal</span></div>
          <p class="auth-demo-note">Login cepat tanpa password untuk pengujian di localhost.</p>
          <form class="auth-personas" method="post" action="/auth/local">
            <input type="hidden" name="intent" value={intent} />
            {Object.entries(personas).map(([id, name]) =>
              <button key={id} class="auth-persona" type="submit" name="persona" value={id}>
                <span>Masuk sebagai {name}</span><span class="auth-persona-arrow" aria-hidden="true">→</span>
              </button>)}
          </form>
        </>}

        {!passwordEnabled && mode === 'closed' && <p class="auth-feedback is-notice">Login seller belum dibuka untuk trial ini. Kamu bisa menjelajahi simulator dan etalase contoh.</p>}

        {!forgot && <p class="auth-switch">{register
          ? <>Sudah punya akun? <a href="/seller/login">Masuk</a></>
          : <>Belum punya akun? <a href="/seller/register">Daftar sekarang</a></>}</p>}
        {mode === 'google' && <p class="auth-legal">Akses trial dibatasi untuk email yang diundang. Dengan melanjutkan, kamu menyetujui ketentuan trial Kreavo.</p>}
      </section>
    </main>
  </AuthShell>;
}

export function SellerPasswordPage({ email, saved = false, errors = {} }: {
  email: string | null; saved?: boolean; errors?: AuthErrors;
}) {
  return <SellerLayout title="Pengaturan password" signedIn>
    <section class="seller-panel editor-panel" aria-labelledby="password-heading">
      <h1 id="password-heading">Pengaturan password</h1>
      <a class="quiet-link" href="/seller">Kembali ke ruang seller</a>
      {email ? <>
        <p>Atur password untuk <strong>{email}</strong>.</p>
        {saved && <p class="seller-feedback is-success" role="status">Password sudah disimpan.</p>}
        {errors.general && <p class="seller-feedback is-error" role="alert">{errors.general}</p>}
        <form class="seller-form" method="post" action="/seller/account/password">
          {(['password', 'confirm'] as const).map(field => <div class="seller-field">
            <label for={'seller-new-' + field}>{field === 'password' ? 'Password baru' : 'Konfirmasi password'}</label>
            <input id={'seller-new-' + field} name={field} type="password" autocomplete="new-password"
              minLength={8} maxLength={128} required aria-invalid={Boolean(errors[field])}
              aria-describedby={errors[field] ? 'seller-error-' + field : undefined} />
            {errors[field] && <span class="field-error" id={'seller-error-' + field}>{errors[field]}</span>}
          </div>)}
          <div><button class="button button-lime" type="submit">Simpan password</button></div>
        </form>
      </> : <p>Keluar, lalu masuk dengan akun Google yang terdaftar untuk mengatur password.</p>}
    </section>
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
