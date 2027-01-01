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
| `/seller/stores/:id/builder` | Pilih template dan atur halaman, bagian, header, footer, pengumuman, serta tampilan toko. |
| `/seller/stores/:id/builder/templates` | Galeri template untuk mengganti template draf modular. |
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
| `/templates` | Galeri publik seluruh template toko digital. |
| `/templates/:template` | Demo lengkap template dengan data sintetis. |
| `/api/v1/public/stores/:slug` | DTO etalase dengan kolom publik saja. |

D1 menyimpan toko, keanggotaan, draf, revisi dan katalog. Routing publik mencari toko berstatus `LIVE`, mengikuti pointer revisi milik toko tersebut, lalu membaca penawaran `PUBLISHED` yang dibatasi ID toko. Dashboard seller memeriksa session dan keanggotaan pemilik di D1. Pembuatan toko, keanggotaan pemilik, draf awal, dan persetujuan ketentuan trial disimpan dalam satu transaksi. Pendaftaran toko terdiri dari pemilihan fokus, profil, dan tinjauan. Editor memperbarui draf yang terpisah dari revisi publik. Penerbitan menyimpan snapshot dan mengaktifkannya dalam satu transaksi D1. Pemulihan menyalin snapshot terdahulu menjadi revisi publik baru sehingga versi sebelumnya tetap bisa ditinjau. Trial mendukung etalase profil tanpa penawaran. Pemesanan, pembayaran, dan fulfillment berada di fase berikutnya.

## Template modular

Template toko digital berjalan di atas satu skema modular (`schemaVersion: 2`, `site`) yang sama untuk demo, pratinjau privat, dan etalase terbit. Ada 65 preset orisinal di `apps/worker/src/stores/templates.ts` untuk berbagai jenis produk digital, semuanya dapat dilihat di `/templates`:

| Template | Jenis produk | Palet & tipografi | Karakter |
| --- | --- | --- | --- |
| Digital Store | Serbaguna | Langit, modern, lembut | Etalase produk digital dan jasa. |
| Ruang Kelas | Kelas online | Koral, modern, membulat | Kurikulum, testimoni, penawaran unggulan. |
| Arsip Studio | Template & preset visual | Kertas, editorial, tegas | Katalog editorial bergaya majalah. |
| Volt Market | Preset & tool | Volt, teknis, tegas | Neo-brutal, kartu tiket, filter katalog. |
| Vault Nada | Audio & 3D | Midnight, editorial, membulat | Tema gelap, kartu kaca, orbit. |
| Lembar | Ebook & lembar kerja | Samudra, editorial, tegas | Hero minimal, katalog daftar. |
| Sprint Kit | Kit UI & SaaS | Rimba, modern, lembut | Header lengket, pengumuman, 3 kolom. |
| Lingkar | Membership & komunitas | Beri, lembut, membulat | Hero tengah, testimoni, langkah gabung. |
| Arena Akun | Akun game & top-up | Neon, berat (display), tegas | Kartu penggemar, angka kepercayaan, kartu poster, garis neon. |
| Rak Buku | Ebook & novel | Mawar, editorial, lembut | Sampul buku 3:4, serif hangat, kata pembaca. |
| Kanvas | Template desain | Lila, modern, membulat | Katalog bento, galeri bingkai, kartu poster. |
| Rapi | Template Notion & planner | Mint, lembut, membulat | Mockup jendela aplikasi, galeri strip, daftar centang. |
| Huruf Supply | Font & ikon | Noir, teknis, tegas | Monokrom Swiss, katalog spesimen, galeri bingkai. |
| Grain | Preset foto & LUT | Bara, modern, tegas | Gelap hangat, hero minimal, galeri tile, kartu poster. |
| Toolbox | Software & lisensi | Sabak, teknis, tegas | Mockup jendela, tiket lisensi, angka versi. |
| Kodek | Voucher & top-up | Permen, lembut, membulat | Katalog 4 kolom, orbit koin, linimasa redeem. |
| Prompt Lab | Paket prompt AI | Kobalt, modern, lembut | Jendela prompt, galeri contoh, panduan bertahap. |
| Dapur Resep | Ebook resep & kuliner | Paprika, editorial, lembut | Indeks resep bernomor, galeri masakan, bab bergaya buku masakan keluarga. |
| Atlas Nusantara | Panduan perjalanan digital | Nusantara, modern, tegas | Artwork rute, katalog showcase, strip tempat, angka perjalanan. |
| Latihan Fisik | Program latihan & nutrisi | Sinyal, berat, tegas | Cincin progres, band kuning sinyal, katalog tabel program. |
| Kelas Bahasa | Kelas bahasa & audio | Flashcard, lembut, membulat | Kartu flashcard miring, gelembung sapaan, linimasa kelas. |
| Undangan Digital | Template undangan digital | Botani, klasik, lembut | Foto lengkung, kartu poster arch, tipografi serif klasik. |
| Aset 3D | Aset 3D & AR | Cetak biru, teknis, tegas | Tile bento wireframe, kisi teknis, struktur folder. |
| Jurnal Kalma | Jurnal & refleksi digital | Tenang, modern, lembut | Buku terbuka, kutipan tipis, ritual menulis 10 menit. |
| Panel Zine | Komik & zine digital | Riso, berat, tegas | Rak geser horizontal, bingkai komik tebal, cetak riso. |
| Bingkai Stok | Foto stok & ilustrasi | Galeri, modern, tegas | Hero imersif, katalog masonry tanpa bingkai, label kurator. |
| Lisensi Beat | Beat & lisensi musik | Vinil, berat, tegas | Piringan vinyl, waveform, kartu album horizontal. |
| CV & Portofolio | Template CV & portofolio | Klasifikasi, klasik, tegas | Iklan dua kolom, garis ganda koran, kartu minimal. |
| Tenang | Audio meditasi & mindfulness | Fajar, lembut, membulat | Hero tengah, kelopak bloom bernapas, kartu bulat. |
| Dinding | Wallpaper & poster digital | Pop, editorial, tegas | Hero imersif, masonry miring berbingkai tebal. |
| Kelas Finansial | Ebook & kelas finansial | Buku kas, modern, tegas | Angka serif, katalog tabel, aksen hijau-emas. |
| Grid Kerja | Template spreadsheet & dasbor | Lembar, modern, tegas | Jendela spreadsheet, kisi sel, angka monospace. |
| Potong Video | Aset editing video | Linimasa, teknis, tegas | Artwork linimasa, strip galeri bertombol putar, kartu klapper. |
| Rutin Kulit | Ebook & planner skincare | Blush, lembut, membulat | Foto blob organik, kartu lembut, planner 30 hari. |
| Denah Interior | Template denah & renovasi | Draft, modern, tegas | Kisi drafting, crop mark, kartu denah. |
| Cerita Anak | Ebook & aktivitas anak | Krayon, lembut, membulat | Bingkai tebal ceria, tile warna, lembar printable. |
| Strategi Konten | Playbook marketing digital | Headline, modern, tegas | Hero banner, katalog bento, headline kapital. |
| Stiker Cetak | Printable stiker & planner | Stiker, lembut, membulat | Lembar stiker, garis potong putus-putus, warna pastel. |
| Mockup Studio | Mockup & presentasi desain | Bone, modern, tegas | Papan presentasi netral, kartu matte, label tipis. |
| Motif Pola | Motif & tekstur digital | Motif, modern, tegas | Tile pattern, katalog poster 4 kolom, aksen tinta. |
| Naskah Acara | Template naskah & acara | Panggung, editorial, tegas | Kartu cue klasik, bingkai emas, daftar naskah. |
| Kebun Rumah | Panduan berkebun & tanaman | Kebun, editorial, lembut | Tunas, linimasa menanam, galeri tanaman berfoto. |
| Kopi Rumahan | Panduan kopi & manual brew | Espresso, klasik, tegas | Hero gelap, dripper, kartu menu, serif miring. |
| Fotografi Dasar | Kelas fotografi & preset | Darkroom, teknis, tegas | Diafragma kamera, kartu poster merah, suasana darkroom. |
| Rasi Langit | Panduan astronomi & jurnal langit | Langit, editorial, lembut | Rasi bintang, peta bulanan, jurnal pengamatan. |
| Papan Catur | Buku & latihan catur | Catur, berat, tegas | Papan catur, kartu poster berbingkai, kutipan emas. |
| Lembar Guru | Perangkat ajar guru | Kapur, lembut, lembut | Papan tulis kapur, kartu bersudut lembut, modul ajar. |
| Naskah Film | Template naskah & produksi film | Sinema, teknis, tegas | Halaman naskah, klapper, kartu bergaya skenario. |
| Kriya Kayu | Rencana kayu & pertukangan | Kayu, modern, tegas | Papan & penggaris, skala gambar, tahapan proyek. |
| Aquascape | Panduan aquascape & ikan hias | Aqua, modern, membulat | Akuarium mini, linimasa tank, strip ikan hias. |
| Meja Jahit | Pola jahit & kelas menjahit | Atelier, editorial, tegas | Gelendong benang, garis jahit, kartu atelier. |
| Gitar Pemula | Kursus gitar & chord sheet | Sunburst, berat, tegas | Fretboard, kartu poster sunburst, kutipan gelap. |
| Kelas Ujian | Persiapan ujian & try out | Ujian, modern, lembut | Lembar jawaban OMR, angka biru, stabilo kuning. |
| Pustaka Ikon | Ikon & ilustrasi digital | Ikon, teknis, tegas | Panel ikon, katalog poster 4 kolom, feature biru. |
| Deck Slide | Template presentasi & pitch deck | Presentasi, modern, lembut | Tumpukan slide, kartu 16:9, galeri bingkai. |
| Latih Tulisan | Kaligrafi & worksheet menulis | Tinta, klasik, tegas | Lembar kaligrafi, serif miring, kertas bergaris. |
| Rumah Pet | Panduan hewan peliharaan | Pet, lembut, membulat | Jejak kaki & tulang, kartu membulat, galeri pet. |
| Tajwid Mudah | Panduan tajwid & workbook | Zamrud, klasik, lembut | Panel ornamen, hero melengkung, kartu berbingkai emas. |
| Kelas Menulis | Kelas menulis & buku kerja | Manuskrip, editorial, tegas | Naskah & pena, kartu bergaris buku, kutipan pena merah. |
| Podcast Kit | Kit peluncuran podcast | Siaran, teknis, tegas | Mikrofon ON AIR, kartu berbingkai, kutipan magenta. |
| Kartu Ucapan | Kartu ucapan digital | Kartu, lembut, membulat | Amplop & konfeti, kartu poster warna, galeri pesta. |
| Kelas Karier | Kelas karier & persiapan kerja | Karier, modern, lembut | Tangga karier, kartu bergaris amber, kutipan kuning. |
| Surat Rapi | Template surat & dokumen kantor | Kantor, modern, tegas | Dokumen & stempel, kartu berkepala biru, angka biru. |
| Benang Rajut | Pola rajut & amigurumi | Rajut, lembut, membulat | Bola benang & hakpen, kartu bergaris putus-putus. |
| Rias Wajah | Kelas makeup & panduan warna | Glam, berat, tegas | Lipstik & palet, kartu poster hitam, kutipan fuchsia. |

Semua preset memakai blok dan pengaturan yang sama, sehingga seller bebas merombaknya:

- **Tampilan**: 65 palet warna (17 palet awal, 24 palet gelombang kedua, dan 24 palet gelombang ketiga: `kebun`, `espresso`, `darkroom`, `langit`, `catur`, `kapur`, `sinema`, `kayu`, `aqua`, `atelier`, `sunburst`, `ujian`, `ikon`, `presentasi`, `tinta`, `pet`, `zamrud`, `manuskrip`, `siaran`, `kartu`, `karier`, `kantor`, `rajut`, `glam`) dengan aksen utama/alternatif, tipografi (`modern`, `editorial`, `classic`, `tech`, `soft`, `heavy`), kerapatan (`relaxed`, `compact`), sudut elemen (`soft`, `sharp`, `round`), dan intensitas animasi (`full`, `subtle`). Setiap template juga punya gaya khas lewat kelas `mod-template-<id>` (mis. garis neon Arena, sampul buku Rak Buku, katalog bento Kanvas, tiket lisensi Toolbox). Semua animasi menghormati `prefers-reduced-motion`.
- **Header, footer, pengumuman**: bilah pengumuman di atas header (teks, warna, tombol), header lengket, monogram atau nama saja, navigasi, serta tombol aksi.
- **Blok**: `hero` (susunan terbelah, tengah, banner, imersif, minimal editorial; ilustrasi kartu bertumpuk, bento, orbit, kartu penggemar, mockup jendela aplikasi, rute, cincin progres, waveform vinyl, buku jurnal, kelopak bloom, linimasa video, pola, gelembung obrolan, lembar stiker, tunas tanaman, dripper kopi, diafragma kamera, rasi bintang, papan catur, papan tulis kapur, halaman naskah, papan kayu, akuarium mini, gelendong benang, fretboard gitar, lembar jawaban ujian, panel ikon, tumpukan slide, lembar kaligrafi, jejak kaki, panel ornamen, naskah & pena, mikrofon siaran, amplop kartu, tangga karier, dokumen & stempel, bola benang, lipstik & palet, tipografi, foto, atau tanpa gambar), `catalog` (grid, daftar, showcase, bento, rak geser, masonry, indeks, tabel; kartu sampul, minimal, tiket, kaca, atau poster; 2–4 kolom; filter jenis, pencarian, dan urutan harga/nama yang berjalan di `storefront.js`), `feature`, `text`, `faq`, `contact`, `steps` (kartu, linimasa, ringkas), `perks` (kartu atau daftar centang), `chapters` (daftar, split, atau kartu untuk daftar isi/modul), `quote` (kutipan dengan nama dan peran), `testimonials`, `spotlight` yang membaca penawaran nyata dari D1, `gallery` (tile, bingkai, atau strip geser berfoto untuk cuplikan isi produk), dan `stats` (deretan angka kepercayaan). Blok daftar (`steps`, `perks`, `testimonials`, `chapters`, `spotlight.features`, `gallery`, `stats`) memakai editor baris berulang dengan batas enam item.
- **Halaman kustom**: seller dapat menambah halaman (mulai dari halaman kosong, katalog, tentang, tanya jawab, kontak, langkah, atau penawaran unggulan), mengganti judul dan menu, menggeser urutan halaman, serta menghapus halaman yang tidak dipakai tautan tombol. Alamat halaman dibuat otomatis dari judul dan divalidasi unik. Batas tetap lima halaman termasuk Beranda, 20 blok per halaman, dan 64 KiB per snapshot.
- **Foto Unsplash**: setiap preset membawa foto nyata dari Unsplash untuk latar hero (atau foto samping pada hero bergaya Foto), foto produk di katalog dan spotlight, serta item galeri. Seller dapat mengganti URL gambar HTTPS di editor untuk hero dan item galeri; gambar penawaran disimpan di kolom `offers.image_url` (migrasi `0005_offer_images.sql`). CSP Worker mengizinkan `img-src 'self' https:` sehingga gambar Unsplash tampil di demo, pratinjau, dan etalase terbit. Semua gambar memakai `loading="lazy"` kecuali hero.
- **Ganti template**: draf modular dapat berpindah template lewat **Ganti template** → `/seller/stores/:id/builder/templates`. Komposisi halaman diganti dengan preset baru sementara profil, merek header, dan aksen toko dipertahankan. Perubahan hanya tampil publik setelah diterbitkan; riwayat revisi tetap dapat dipulihkan.

Field baru pada `schemaVersion: 2` bersifat opsional dengan nilai bawaan di Zod, sehingga draf modular lama tetap dapat dibaca tanpa migrasi D1. Untuk menambah template, daftarkan preset baru di `templates`; definisikan metadata galeri, komposisi halaman, dan demo sintetisnya. Template baru selain Digital Store memakai empat halaman agar seller langsung memiliki ruang untuk halaman kustom. Untuk menambah jenis blok, perbarui schema di `packages/contracts/site-builder.ts`, metadata editor di `blockLibrary`, renderer di `apps/worker/src/stores/site-view.tsx`, dan gaya di `apps/web/public/template.css`.

Untuk memakai template, buka **Template website** dari ruang kerja seller, pilih **Gunakan template**, lalu simpan perubahan dan periksa setiap halaman di **Pratinjau**. Aktivasi mengisi draf dari profil dan aksen yang ada. Halaman publik beralih ke template ketika seller menerbitkan draf. Riwayat menerima snapshot etalase lama dan modular sehingga versi keduanya dapat dipulihkan. Semua template adalah preset orisinal Kreavo; tidak memakai aset, logo, atau merek pihak ketiga.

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
