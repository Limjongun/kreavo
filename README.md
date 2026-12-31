# Kreavo

Kreavo adalah platform etalase untuk kreator dan penyedia jasa. Fondasi P0 menjalankan dua etalase sintetis dalam satu Cloudflare Worker. Katalog dan revisi terbit dibaca dari D1. Demo publik memakai data sintetis. Simulator interaktif memperagakan katalog, pilihan warna, dan penerbitan di browser.

## Jalankan lokal

Gunakan Node.js 24 dan pnpm versi yang dipatok di `package.json`.

```sh
pnpm install --frozen-lockfile
pnpm db:migrate
pnpm db:seed
pnpm build
pnpm dev
```

Buka `http://127.0.0.1:8787`. Jalankan `pnpm typecheck` dan `pnpm test` untuk memeriksa build, migrasi D1 bersih, seed yang bisa dijalankan ulang, routing, serta batas data publik antar toko. Smoke test memakai penyimpanan lokal sementara.

## Arsitektur

| Bagian | Tanggung jawab |
| --- | --- |
| `apps/web` | React dan Vite untuk halaman demo dan shell di `/app`. |
| `apps/worker` | Hono untuk API dan SSR etalase. Data publik dibaca melalui repository D1. |
| `packages/contracts` | Validasi konfigurasi etalase lama dan modular, tipe blok, serta batas draf. |
| `migrations` dan `seeds` | Skema D1 dan data sintetis. Foreign key gabungan menjaga pointer revisi berada dalam toko yang sama. |

```mermaid
flowchart TB
    Browser --> Edge[Workers routing]
    Edge --> Assets[Static Assets]
    Edge --> Hono[Hono Worker]
    Hono --> D1[(D1)]
```

| Rute | Fungsi |
| --- | --- |
| `/` | Landing page dan demo dengan animasi otomatis yang dapat dijeda. |
| `/app` | Simulator interaktif untuk katalog, pilihan warna, dan penerbitan. |
| `/seller`, `/seller/login`, `/seller/register`, `/seller/forgot` | Masuk atau daftar dengan Google di trial, email + password (dibatasi allowlist trial), atau akun uji di localhost. Seller baru melanjutkan pendaftaran toko. |
| `/seller/stores/:id/edit` | Editor etalase lama. Toko yang memakai template masuk ke editor modular. |
| `/seller/stores/:id/builder` | Pilih template dan atur bagian, halaman, header, footer, serta tema. |
| `/seller/stores/:id/preview` | Pratinjau draf privat per halaman, dengan ukuran desktop dan HP. |
| `/seller/stores/:id/publish` | Checklist publikasi, tombol Terbitkan, dan tautan etalase. |
| `/seller/stores/:id/revisions` | Riwayat revisi publik dan pemulihan versi melalui revisi baru. |
| `/seller/stores/:id/account` | Metode login dan waktu kedaluwarsa sesi. |
| `/seller/stores/:id` | Dashboard toko yang hanya dapat dibuka pemilik dengan session aktif. |
| `/api/v1/health` | Pemeriksaan proses Worker tanpa kueri D1. |
| `/api/v1/ready` | Pemeriksaan akses Worker ke skema D1. |
| `/t/:slug` | Etalase SSR dari revisi yang telah terbit. |
| `/t/:slug/pages/:page` | Halaman template dari revisi yang telah terbit. |
| `/t/:slug/p/:offer` | Detail penawaran terbit dalam toko tersebut. |
| `/templates/digital-store` | Demo lengkap template Digital Store dengan data sintetis. |
| `/api/v1/public/stores/:slug` | DTO etalase dengan kolom publik saja. |

D1 menyimpan toko, keanggotaan, draf, revisi dan katalog. Routing publik mencari toko berstatus `LIVE`, mengikuti pointer revisi milik toko tersebut, lalu membaca penawaran `PUBLISHED` yang dibatasi ID toko. Dashboard seller memeriksa session dan keanggotaan pemilik di D1. Pembuatan toko, keanggotaan pemilik, draf awal, dan persetujuan ketentuan trial disimpan dalam satu transaksi. Pendaftaran toko terdiri dari pemilihan fokus, profil, dan tinjauan. Editor memperbarui draf yang terpisah dari revisi publik. Penerbitan menyimpan snapshot dan mengaktifkannya dalam satu transaksi D1. Pemulihan menyalin snapshot terdahulu menjadi revisi publik baru sehingga versi sebelumnya tetap bisa ditinjau. Trial mendukung etalase profil tanpa penawaran. Pemesanan, pembayaran, dan fulfillment berada di fase berikutnya.

## Template modular

Digital Store menyediakan Beranda, Produk, Tentang, FAQ, dan Kontak. Seller dapat mengubah judul halaman, visibilitas menu, susunan bagian, tipe tampilan katalog, tombol, dan pengaturan global. Tautan internal memakai format `page:produk` dan editor memberi saran alamat halaman yang tersedia. Katalog dan detail penawaran membaca D1 berdasarkan toko yang sedang dibuka.

Untuk memakai template, buka **Template website** dari ruang kerja seller, pilih **Gunakan template**, lalu simpan perubahan dan periksa setiap halaman di **Pratinjau**. Aktivasi mengisi draf dari profil dan aksen yang ada. Halaman publik beralih ke template ketika seller menerbitkan draf. Riwayat menerima snapshot etalase lama dan modular sehingga versi keduanya dapat dipulihkan.

Untuk template berikutnya, buat preset dalam daftar `templates` di `apps/worker/src/stores/templates.ts`. Definisikan identitas unik, komposisi halaman dan blok awal, serta demo sintetis. Preset memakai blok yang sudah terdaftar di `blockLibrary`. Tambahkan jenis blok hanya bila dibutuhkan, dengan schema di `packages/contracts/site-builder.ts`, metadata editor di `blockLibrary`, dan renderer di `apps/worker/src/stores/site-view.tsx`. Renderer yang sama dipakai untuk demo, pratinjau privat, dan halaman terbit. Konfigurasi trial dibatasi lima halaman, 20 blok per halaman, dan 64 KiB per snapshot. Tidak ada migrasi D1 untuk konfigurasi modular.

## Cloudflare trial

`wrangler.local.jsonc` menggunakan D1 lokal. `wrangler.jsonc` menggunakan Worker dan database `kreavo-trial` yang terpisah. Trial dirancang untuk Workers Free dan memakai subdomain `workers.dev`. Resource yang dibutuhkan hanya Worker, Static Assets dan D1. Seluruh tenant memakai deployment yang sama.

Jalankan dari akun Cloudflare yang memiliki database trial dan kuota Free yang tersedia.

```sh
pnpm trial:migrate
pnpm trial:seed
pnpm trial:deploy
```

CI menjalankan verifikasi lokal. Deployment dapat dijalankan dengan Wrangler atau dihubungkan melalui Workers Builds dengan deploy command `pnpm trial:deploy`.

## Login seller di trial

Halaman `/seller`, `/seller/login`, `/seller/register`, dan `/seller/forgot` memakai tema gelap yang sama dengan landing. Seller dapat memakai Google atau email + password. Pendaftaran dan login email + password di trial dibatasi oleh allowlist `SELLER_GOOGLE_ALLOWED_EMAILS`; email tambahan dapat dimasukkan ke tabel `seller_invites` (migrasi `0004_seller_invites.sql`) untuk menjadi tester tanpa menimpa secret tersebut. Di localhost tidak ada allowlist dan akun uji Seller A/B tetap tersedia. Password disimpan sebagai hash PBKDF2-SHA256 (100.000 iterasi, salt acak) di tabel `seller_credentials` (migrasi `0003_seller_password.sql`). Opsi "Ingat saya" memperpanjang sesi dari 8 jam menjadi 30 hari. Jika akun email + password memakai email Google yang sama, login Google akan menautkan identitas ke akun yang sama sehingga Google dapat dipakai untuk memulihkan akses. Belum ada pengiriman email reset password di trial.

Untuk mengaktifkan Google di Cloudflare trial, buat Google OAuth Client tipe **Web application** dengan pengguna uji yang disetujui. Daftarkan callback berikut.

```text
https://kreavo-trial.ekoalem55.workers.dev/auth/google/callback
```

Gunakan secrets untuk empat pengaturan Worker berikut.

| Secret | Isi |
| --- | --- |
| `SELLER_GOOGLE_CLIENT_ID` | Client ID OAuth Google. |
| `SELLER_GOOGLE_CLIENT_SECRET` | Client secret OAuth Google. |
| `SELLER_GOOGLE_ALLOWED_EMAILS` | Daftar email peserta yang dipisahkan koma. |
| `SELLER_OAUTH_COOKIE_KEY` | Kunci acak tersendiri, minimal 32 karakter. |

```sh
pnpm exec wrangler secret put SELLER_GOOGLE_CLIENT_ID -c wrangler.jsonc
pnpm exec wrangler secret put SELLER_GOOGLE_CLIENT_SECRET -c wrangler.jsonc
pnpm exec wrangler secret put SELLER_GOOGLE_ALLOWED_EMAILS -c wrangler.jsonc
pnpm exec wrangler secret put SELLER_OAUTH_COOKIE_KEY -c wrangler.jsonc
```

Halaman `/seller` mengaktifkan login Google jika keempat pengaturan tersedia pada origin trial. Setelah aktivasi, uji login reviewer, penolakan akun di luar allowlist, dan pemisahan kedua toko di Cloudflare.
