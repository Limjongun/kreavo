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
| `/api/v1/health` | Pemeriksaan proses Worker tanpa kueri D1. |
| `/api/v1/ready` | Pemeriksaan akses Worker ke skema D1. |
| `/t/:slug` | Etalase SSR dari revisi yang telah terbit. |
| `/t/:slug/p/:offer` | Detail penawaran terbit dalam toko tersebut. |
| `/api/v1/public/stores/:slug` | DTO etalase dengan kolom publik saja. |

D1 menyimpan toko, keanggotaan, draf, revisi dan katalog. Routing publik mencari toko berstatus `LIVE`, mengikuti pointer revisi milik toko tersebut, lalu membaca penawaran `PUBLISHED` yang dibatasi ID toko. Uji fondasi ini mencakup batas baca publik. Otorisasi seller, editor/publish, pembayaran, fulfillment dan KC adalah fase berikutnya.

## Cloudflare trial

`wrangler.local.jsonc` menggunakan D1 lokal. `wrangler.jsonc` menggunakan Worker dan database `kreavo-trial` yang terpisah. Trial dirancang untuk Workers Free dan memakai subdomain `workers.dev`. Resource yang dibutuhkan hanya Worker, Static Assets dan D1. Seluruh tenant memakai deployment yang sama.

Jalankan dari akun Cloudflare yang memiliki database trial dan kuota Free yang tersedia.

```sh
pnpm trial:migrate
pnpm trial:seed
pnpm trial:deploy
```

CI menjalankan verifikasi lokal. Deployment dapat dijalankan dengan Wrangler atau dihubungkan melalui Workers Builds dengan deploy command `pnpm trial:deploy`.
