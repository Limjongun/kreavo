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
| `packages/contracts` | Validasi konfigurasi versi 1 serta tipe etalase publik. |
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
| `/seller`, `/seller/login`, `/seller/register` | Masuk atau daftar dengan Google di trial, atau akun uji di localhost. Seller baru melanjutkan pendaftaran toko. |
| `/seller/stores/:id/edit` | Editor nama, judul, deskripsi, fokus, dan aksen warna. Penyimpanan memeriksa versi draf. |
| `/seller/stores/:id/preview` | Pratinjau draf privat, dengan ukuran desktop dan HP. |
| `/seller/stores/:id/publish` | Checklist publikasi, tombol Terbitkan, dan tautan etalase. |
| `/seller/stores/:id/revisions` | Riwayat revisi publik dan pemulihan versi melalui revisi baru. |
| `/seller/stores/:id/account` | Metode login dan waktu kedaluwarsa sesi. |
| `/seller/stores/:id` | Dashboard toko yang hanya dapat dibuka pemilik dengan session aktif. |
| `/api/v1/health` | Pemeriksaan proses Worker tanpa kueri D1. |
| `/api/v1/ready` | Pemeriksaan akses Worker ke skema D1. |
| `/t/:slug` | Etalase SSR dari revisi yang telah terbit. |
| `/t/:slug/p/:offer` | Detail penawaran terbit dalam toko tersebut. |
| `/api/v1/public/stores/:slug` | DTO etalase dengan kolom publik saja. |

D1 menyimpan toko, keanggotaan, draf, revisi dan katalog. Routing publik mencari toko berstatus `LIVE`, mengikuti pointer revisi milik toko tersebut, lalu membaca penawaran `PUBLISHED` yang dibatasi ID toko. Dashboard seller memeriksa session dan keanggotaan pemilik di D1. Pembuatan toko, keanggotaan pemilik, draf awal, dan persetujuan ketentuan trial disimpan dalam satu transaksi. Pendaftaran toko terdiri dari pemilihan fokus, profil, dan tinjauan. Editor memperbarui draf yang terpisah dari revisi publik. Penerbitan menyimpan snapshot dan mengaktifkannya dalam satu transaksi D1. Pemulihan menyalin snapshot terdahulu menjadi revisi publik baru sehingga versi sebelumnya tetap bisa ditinjau. Trial mendukung etalase profil tanpa penawaran. Pemesanan, pembayaran, dan fulfillment berada di fase berikutnya.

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

Di localhost, buka `/seller` dan masuk sebagai Seller A atau Seller B. Login ini memakai akun sintetis dan hanya tersedia ketika `APP_ENV=local` dengan host loopback.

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
