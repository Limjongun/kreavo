import {
  siteBlock, siteLimits, type BlockProps, type BlockType, type PaletteId, type SiteBlock, type SitePage, type StoreSite,
} from '../../../../packages/contracts/site-builder';
import { storefrontConfig, type ModularStorefront, type OfferSummary, type StorefrontConfig } from '../../../../packages/contracts/storefront';

type Choice = readonly [string, string];
export type EditorField = {
  key: string;
  label: string;
  max?: number;
  multiline?: boolean;
  required?: boolean;
  choices?: readonly Choice[];
  check?: boolean;
  hint?: string;
  input?: 'email' | 'tel';
  kind?: 'list';
  itemFields?: readonly EditorField[];
  itemDefaults?: Record<string, string>;
  maxItems?: number;
  minItems?: number;
};

const title = { key: 'title', label: 'Judul', max: 120, required: true } as const;
const body = { key: 'body', label: 'Isi', max: 500, multiline: true } as const;
const eyebrow = { key: 'eyebrow', label: 'Label pendek', max: 40 } as const;
const tone = { key: 'tone', label: 'Warna kartu', choices: [['white', 'Terang'], ['blue', 'Biru tua'], ['lime', 'Lime']] } as const;
const listField = (
  key: string, label: string, itemFields: readonly EditorField[], itemDefaults: Record<string, string>,
  options: { hint?: string; maxItems?: number; minItems?: number } = {},
): EditorField => ({
  key, label, kind: 'list', itemFields, itemDefaults,
  maxItems: options.maxItems ?? siteLimits.listItems, minItems: options.minItems ?? 0, hint: options.hint,
});
const linkField = { key: 'buttonLink', label: 'Tujuan tombol', max: 512, hint: 'Contoh: page:produk atau https://alamat.example' } as const;

export const actionFields = [
  { key: 'buttonLabel', label: 'Teks tombol', max: 40 },
  linkField,
] satisfies EditorField[];

export const blockLibrary = {
  hero: {
    label: 'Hero',
    fields: [eyebrow, title, body,
      { key: 'artwork', label: 'Ilustrasi', choices: [['stack', 'Kartu bertumpuk'], ['bento', 'Bento tile'], ['orbit', 'Orbit'], ['words', 'Tipografi besar'], ['photo', 'Foto studio'], ['none', 'Tanpa gambar']] },
      { key: 'layout', label: 'Susunan hero', choices: [['split', 'Terbelah'], ['center', 'Tengah'], ['banner', 'Banner'], ['minimal', 'Minimal editorial']] },
      ...actionFields],
    defaults: { eyebrow: '', title: 'Selamat datang', body: '', artwork: 'stack', layout: 'split', buttonLabel: '', buttonLink: '' },
  },
  catalog: {
    label: 'Katalog',
    fields: [title, body,
      { key: 'layout', label: 'Susunan', choices: [['grid', 'Grid'], ['list', 'Daftar'], ['showcase', 'Showcase']] },
      { key: 'card', label: 'Gaya kartu', choices: [['cover', 'Sampul'], ['minimal', 'Minimal'], ['ticket', 'Tiket'], ['glass', 'Kaca']] },
      { key: 'columns', label: 'Kolom grid', choices: [['auto', 'Otomatis'], ['2', '2 kolom'], ['3', '3 kolom']] },
      { key: 'category', label: 'Jenis penawaran', choices: [['all', 'Semua'], ['digital', 'Produk digital'], ['services', 'Jasa']] },
      { key: 'search', label: 'Tampilkan pencarian katalog', check: true },
      { key: 'sort', label: 'Tampilkan urutan katalog', check: true },
      { key: 'filters', label: 'Tampilkan filter jenis penawaran', check: true }],
    defaults: {
      title: 'Katalog', body: '', layout: 'grid', card: 'cover', columns: 'auto',
      category: 'all', search: true, sort: false, filters: false,
    },
  },
  feature: {
    label: 'Kartu spesial',
    fields: [eyebrow, title, body, tone,
      { key: 'layout', label: 'Susunan', choices: [['row', 'Baris'], ['center', 'Tengah'], ['stack', 'Bertumpuk']] },
      ...actionFields],
    defaults: { eyebrow: '', title: 'Sorotan toko', body: '', tone: 'lime', layout: 'row', buttonLabel: '', buttonLink: '' },
  },
  text: {
    label: 'Teks',
    fields: [title, { ...body, max: 1000, required: true }, tone,
      { key: 'align', label: 'Perataan', choices: [['left', 'Kiri'], ['center', 'Tengah']] }],
    defaults: { title: 'Tentang toko', body: 'Ceritakan yang perlu diketahui pelanggan.', tone: 'white', align: 'left' },
  },
  faq: {
    label: 'Tanya jawab',
    fields: [{ key: 'question', label: 'Pertanyaan', max: 120, required: true },
      { key: 'answer', label: 'Jawaban', max: 600, required: true, multiline: true }],
    defaults: { question: 'Tulis pertanyaan pelanggan', answer: 'Tambahkan jawaban di sini.' },
  },
  contact: {
    label: 'Kontak',
    fields: [title, body, { key: 'email', label: 'Email', input: 'email', max: 120 },
      { key: 'whatsapp', label: 'Nomor WhatsApp', input: 'tel', max: 15, hint: 'Gunakan kode negara dan angka saja, misalnya 628123456789.' }],
    defaults: { title: 'Hubungi kami', body: '', email: '', whatsapp: '' },
  },
  steps: {
    label: 'Langkah / cara akses',
    fields: [eyebrow, title, body,
      { key: 'style', label: 'Gaya langkah', choices: [['cards', 'Kartu bernomor'], ['timeline', 'Linimasa'], ['compact', 'Ringkas']] },
      listField('items', 'Langkah', [
        { key: 'title', label: 'Judul langkah', max: 80, required: true },
        { key: 'body', label: 'Penjelasan', max: 240, multiline: true },
      ], { title: 'Langkah baru', body: 'Tambahkan penjelasan singkat untuk langkah ini.' }, { hint: 'Maksimal 6 langkah. Kosongkan jika belum perlu.' })],
    defaults: {
      eyebrow: 'Cara akses', title: 'Dari pesanan ke file kamu', body: 'Tiga langkah singkat sebelum kamu bisa memakai produknya.', style: 'cards',
      items: [
        { title: 'Pilih produk', body: 'Buka detail penawaran dan periksa isi paketnya.' },
        { title: 'Ikuti langkah pemesanan', body: 'Gunakan tombol di halaman produk untuk memesan.' },
        { title: 'Akses materimu', body: 'File atau tautan akses dikirim sesuai petunjuk produk.' },
      ],
    },
  },
  perks: {
    label: 'Keunggulan / isi paket',
    fields: [eyebrow, title, body,
      { key: 'style', label: 'Gaya daftar', choices: [['cards', 'Kartu'], ['list', 'Daftar centang']] },
      { key: 'columns', label: 'Kolom', choices: [['3', '3 kolom'], ['2', '2 kolom']] },
      listField('items', 'Poin keunggulan', [
        { key: 'title', label: 'Judul poin', max: 60, required: true },
        { key: 'body', label: 'Penjelasan', max: 200, multiline: true },
      ], { title: 'Poin baru', body: 'Jelaskan manfaatnya dalam satu kalimat.' })],
    defaults: {
      eyebrow: 'Yang kamu dapat', title: 'Dibuat untuk langsung dipakai', body: '', style: 'cards', columns: '3',
      items: [
        { title: 'File siap pakai', body: 'Struktur rapi dan mudah disesuaikan.' },
        { title: 'Panduan singkat', body: 'Langkah penggunaan yang tidak bertele-tele.' },
        { title: 'Pembaruan', body: 'Perbaikan kecil menyusul tanpa biaya tambahan.' },
      ],
    },
  },
  testimonials: {
    label: 'Kata pembeli',
    fields: [eyebrow, title, body, tone,
      listField('items', 'Testimoni', [
        { key: 'quote', label: 'Kutipan', max: 220, multiline: true, required: true },
        { key: 'name', label: 'Nama', max: 60, required: true },
        { key: 'role', label: 'Peran atau usaha', max: 80 },
      ], { quote: 'Tulis pengalaman pembeli di sini.', name: 'Nama pembeli', role: 'Peran atau usaha' })],
    defaults: {
      eyebrow: 'Kata pembeli', title: 'Dipercaya kreator lain', body: '', tone: 'white',
      items: [
        { quote: 'Pakainya gampang dan hasilnya langsung terlihat rapi di portofolio saya.', name: 'Rani P.', role: 'Desainer lepas' },
        { quote: 'Penjelasannya jelas, jadi tidak butuh waktu lama untuk mulai memakainya.', name: 'Dimas A.', role: 'Pemilik studio kecil' },
      ],
    },
  },
  spotlight: {
    label: 'Penawaran unggulan',
    fields: [eyebrow,
      { key: 'title', label: 'Judul (opsional)', max: 120, hint: 'Kosongkan untuk memakai nama penawaran dari katalog.' },
      body,
      { key: 'offer', label: 'Slug penawaran', max: 80, hint: 'Contoh: paket-ilustrasi. Kosongkan untuk memakai penawaran pertama yang tayang.' },
      tone,
      listField('features', 'Poin yang didapat', [{ key: 'text', label: 'Poin', max: 120, required: true }],
        { text: 'Poin baru' }, { hint: 'Tampil sebagai daftar centang di samping harga.' }),
      ...actionFields],
    defaults: {
      eyebrow: 'Pilihan utama', title: '', body: '', offer: '', tone: 'blue',
      features: [{ text: 'Akses file digital' }, { text: 'Panduan penggunaan' }, { text: 'Pembaruan gratis' }],
      buttonLabel: '', buttonLink: '',
    },
  },
} satisfies { [T in BlockType]: { label: string; fields: EditorField[]; defaults: BlockProps<T> } };

function section<T extends BlockType>(type: T, id: string, props: Partial<BlockProps<T>> = {}) {
  return siteBlock.parse({ id, type, version: 1, visible: true, props: { ...blockLibrary[type].defaults, ...props } });
}

function page(slug: string, title: string, ...blocks: SiteBlock[]): SitePage {
  return { slug, title, showInNav: true, blocks };
}
function quiet(page: SitePage): SitePage {
  return { ...page, showInNav: false };
}

export const pageBlueprints: ReadonlyArray<{ id: string; label: string; blocks: SiteBlock[] }> = [
  { id: 'blank', label: 'Halaman kosong', blocks: [] },
  { id: 'catalog', label: 'Katalog produk', blocks: [section('catalog', 'katalog-halaman', { title: 'Katalog', body: '' })] },
  { id: 'about', label: 'Tentang / cerita', blocks: [section('text', 'tentang-halaman', {
    title: 'Tentang', body: 'Ceritakan latar belakang dan alasan kamu membuat produk ini.', tone: 'white',
  })] },
  { id: 'faq', label: 'Tanya jawab', blocks: [section('faq', 'faq-halaman')] },
  { id: 'contact', label: 'Kontak', blocks: [section('contact', 'kontak-halaman')] },
  { id: 'steps', label: 'Langkah / cara akses', blocks: [section('steps', 'langkah-halaman')] },
  { id: 'spotlight', label: 'Penawaran unggulan', blocks: [section('spotlight', 'unggulan-halaman')] },
];

export function blueprintPage(id: string, title: string): SitePage {
  const blueprint = pageBlueprints.find(item => item.id === id) ?? pageBlueprints[0];
  return { slug: '', title, showInNav: true, blocks: blueprint.blocks };
}

export type Template = {
  id: string;
  name: string;
  tagline: string;
  description: string;
  category: string;
  tags: readonly string[];
  palette: PaletteId;
  typeface: 'modern' | 'editorial' | 'tech' | 'soft';
  vibe: 'light' | 'dark' | 'bold' | 'warm' | 'cool';
  create: (content: { title: string; description: string }) => StoreSite;
  demo: () => ModularStorefront;
};

const digitalStore: Template = {
  id: 'digital-store',
  name: 'Digital Store',
  tagline: 'Etalase serbaguna untuk produk digital dan jasa.',
  description: 'Etalase produk digital dan jasa dengan katalog, halaman profil, FAQ, dan kontak. Cocok sebagai titik awal sebelum kamu menyesuaikan warna, tipografi, dan bagian halaman.',
  category: 'Studio kreatif',
  tags: ['Katalog', 'Jasa', 'Serbaguna'],
  palette: 'sky',
  typeface: 'modern',
  vibe: 'cool',
  create({ title, description }): StoreSite {
    return {
      template: 'digital-store',
      appearance: { typeface: 'modern', spacing: 'relaxed', palette: 'sky', radius: 'soft', motion: 'full' },
      header: { brand: '', style: 'mark', links: true, sticky: false, buttonLabel: 'Lihat katalog', buttonLink: 'page:produk' },
      footer: { title: '', body: '', links: true, email: '', buttonLabel: '', buttonLink: '' },
      pages: [
        page('home', 'Beranda',
          section('hero', 'hero-utama', { title, body: description, buttonLabel: 'Jelajahi katalog', buttonLink: 'page:produk' }),
          section('catalog', 'katalog-beranda', { title: 'Jelajahi katalog', search: false })),
        page('produk', 'Produk', section('catalog', 'katalog-produk', { title: 'Semua penawaran' })),
        page('tentang', 'Tentang', section('text', 'profil-toko', { title, body: description })),
        page('faq', 'FAQ'),
        page('kontak', 'Kontak', section('contact', 'kontak-toko')),
      ].map(item => item.slug === 'faq' || item.slug === 'kontak' ? { ...item, showInNav: false } : item),
    };
  },
  demo(): ModularStorefront {
    const site = digitalStore.create({ title: 'Desain siap pakai untuk ide berikutnya.',
      description: 'Paket ilustrasi, aset merek, dan layanan desain dari satu studio kreatif.' });
    site.header.brand = 'Studio Setara';
    site.footer = { title: 'Studio Setara', body: 'Aset desain digital dan layanan kreatif.', links: true,
      email: '', buttonLabel: 'Tentang studio', buttonLink: 'page:tentang' };
    site.pages[0].blocks.splice(1, 0, section('feature', 'pilihan-studio', { eyebrow: 'Pilihan studio', title: 'Bangun identitas visualmu',
      body: 'Jelajahi aset yang bisa dipakai untuk proyek personal dan bisnis.', buttonLabel: 'Lihat produk', buttonLink: 'page:produk' }));
    site.pages[2].blocks.push(section('feature', 'jasa-studio', { title: 'Butuh desain sesuai brief?',
      body: 'Lihat layanan desain Studio Setara.', tone: 'blue', buttonLabel: 'Buka katalog', buttonLink: 'page:produk' }));
    site.pages[3].blocks.push(
      section('faq', 'faq-produk', { question: 'Jenis aset apa yang tersedia?', answer: 'Koleksi contoh berisi paket ilustrasi dan kit identitas visual.' }),
      section('faq', 'faq-jasa', { question: 'Apakah studio menerima desain kustom?', answer: 'Buka katalog untuk melihat layanan konsultasi dan desain.' }),
    );
    site.pages[3].showInNav = true;
    site.pages[4].showInNav = true;
    site.pages[4].blocks = [section('contact', 'kontak-toko', { title: 'Mari bicarakan proyekmu',
      body: 'Halaman contoh ini menunjukkan di mana email dan WhatsApp toko dapat ditampilkan.' })];
    return {
      slug: 'digital-store', name: 'Studio Setara', config: { schemaVersion: 2, theme: { accent: 'violet' }, site },
      offers: [
        { slug: 'paket-ilustrasi', name: 'Paket Ilustrasi Bentuk', description: 'Koleksi ilustrasi vektor untuk presentasi dan media sosial.', type: 'DIGITAL', priceIdr: 49000 },
        { slug: 'kit-identitas', name: 'Kit Identitas Visual', description: 'Set komponen merek yang bisa disesuaikan untuk proyek baru.', type: 'DIGITAL', priceIdr: 89000 },
        { slug: 'konsultasi-desain', name: 'Konsultasi Desain', description: 'Sesi untuk merapikan brief dan menentukan arah visual.', type: 'FIXED_SERVICE', priceIdr: 150000 },
      ],
    };
  },
};

const studioArsip: Template = {
  id: 'studio-arsip',
  name: 'Arsip Studio',
  tagline: 'Katalog editorial untuk template, preset, dan kit visual.',
  description: 'Tampilan majalah kertas dengan tipografi serif, kartu katalog minimal, dan halaman cerita. Pas untuk toko template, preset, atau edisi terbatas.',
  category: 'Studio kreatif',
  tags: ['Editorial', 'Template', 'Preset'],
  palette: 'paper',
  typeface: 'editorial',
  vibe: 'warm',
  create({ title, description }): StoreSite {
    return {
      template: 'studio-arsip',
      appearance: { typeface: 'editorial', spacing: 'relaxed', palette: 'paper', radius: 'sharp', motion: 'full' },
      header: { brand: '', style: 'text', links: true, sticky: false, buttonLabel: 'Belanja arsip', buttonLink: 'page:katalog' },
      footer: { title: '', body: 'Template, preset, dan kit visual untuk kreator mandiri.', links: true, email: '', buttonLabel: '', buttonLink: '' },
      pages: [
        page('home', 'Beranda',
          section('hero', 'hero-arsip', { eyebrow: 'Arsip edisi terbaru', title, body: description, artwork: 'words', layout: 'split', buttonLabel: 'Belanja arsip', buttonLink: 'page:katalog' }),
          section('catalog', 'katalog-beranda', { title: 'Edisi terbaru', body: 'Pilihan template dan preset yang paling sering dipakai ulang.', layout: 'showcase', card: 'minimal', search: false }),
          section('perks', 'keunggulan-arsip', { style: 'list', columns: '2', eyebrow: 'Kenapa Arsip Studio', title: 'Dibuat rapi agar kamu bisa fokus berkarya', body: '' }),
          section('feature', 'sorotan-arsip', { eyebrow: 'Lisensi', title: 'Sekali beli, bebas dipakai untuk proyek klien', body: 'Semua edisi dilengkapi lisensi komersial dan panduan penggunaan singkat.', tone: 'blue', layout: 'center', buttonLabel: 'Baca tanya jawab', buttonLink: 'page:tanya-jawab' })),
        page('katalog', 'Katalog',
          section('catalog', 'katalog-utama', { title: 'Katalog arsip', body: 'Saring berdasarkan jenis atau cari nama edisi.', layout: 'grid', card: 'minimal', columns: '3', search: true, sort: true, filters: true })),
        page('cerita', 'Cerita',
          section('text', 'cerita-arsip', { title: 'Tentang Arsip Studio', body: 'Arsip Studio merangkum template, preset, dan lembar kerja yang sudah diuji di proyek nyata.\n\nSetiap edisi dibuat ringkas, mudah disesuaikan, dan diberi catatan pemakaian agar kamu tidak mulai dari nol.', tone: 'white' }),
          section('testimonials', 'kata-pemakai', { eyebrow: 'Kata pemakai', title: 'Dipakai di proyek nyata', items: [
            { quote: 'Template lookbook-nya bikin deck penawaran saya selesai dalam satu sore.', name: 'Nadia S.', role: 'Desainer grafis' },
            { quote: 'Preset warnanya konsisten dan tidak norak, cocok untuk foto produk.', name: 'Bagas W.', role: 'Pemilik merek lokal' },
          ] })),
        page('tanya-jawab', 'Tanya jawab',
          section('faq', 'faq-format', { question: 'Apa bedanya template dan preset?', answer: 'Template mengatur susunan halaman, sedangkan preset mengatur warna, tipografi, atau gaya visual yang bisa diterapkan ke desainmu.' }),
          section('faq', 'faq-akses', { question: 'Bagaimana saya menerima file?', answer: 'Tautan unduhan dan panduan singkat ditampilkan di halaman penawaran setelah pemesanan dikonfirmasi.' }),
          section('faq', 'faq-lisensi', { question: 'Boleh dipakai untuk proyek klien?', answer: 'Boleh. Satu pembelian berlaku untuk satu kreator atau satu tim kecil, termasuk pekerjaan untuk klien.' }),
          section('contact', 'kontak-arsip', { title: 'Ada pertanyaan tentang edisi tertentu?', body: 'Tulis pesan singkat tentang edisi yang kamu minati.' })),
      ],
    };
  },
  demo(): ModularStorefront {
    const site = studioArsip.create({
      title: 'Template dan preset yang terasa seperti temuan arsip.',
      description: 'Edisi rapi untuk presentasi, merek, dan konten yang ingin terlihat lebih matang tanpa proses bertele-tele.',
    });
    site.header.brand = 'Arsip Studio';
    site.footer = { title: 'Arsip Studio', body: 'Arsip visual untuk kreator mandiri.', links: true, email: 'halo@arsipstudio.example', buttonLabel: 'Baca cerita', buttonLink: 'page:cerita' };
    site.pages[2].showInNav = true;
    site.pages[3].showInNav = true;
    return {
      slug: 'arsip-studio', name: 'Arsip Studio', config: { schemaVersion: 2, theme: { accent: 'violet' }, site },
      offers: [
        { slug: 'template-lookbook', name: 'Template Lookbook', description: 'Dua belas halaman presentasi editorial untuk menampilkan karya terbaikmu.', type: 'DIGITAL', priceIdr: 119000 },
        { slug: 'preset-warna-editorial', name: 'Preset Warna Editorial', description: 'Delapan preset warna hangat untuk foto produk dan sampul konten.', type: 'DIGITAL', priceIdr: 59000 },
        { slug: 'lembar-kerja-brief', name: 'Lembar Kerja Brief', description: 'Lembar terstruktur untuk menggali kebutuhan klien sebelum mulai mendesain.', type: 'DIGITAL', priceIdr: 39000 },
      ],
    };
  },
};

const kelasKreator: Template = {
  id: 'kelas-kreator',
  name: 'Ruang Kelas',
  tagline: 'Halaman kelas online dengan kurikulum, testimoni, dan penawaran unggulan.',
  description: 'Hero tengah yang ramah, pengumuman pembukaan batch, blok langkah untuk kurikulum, serta penawaran unggulan yang terhubung ke katalog kelas.',
  category: 'Kelas & komunitas',
  tags: ['Kelas', 'Kurikulum', 'Testimoni'],
  palette: 'coral',
  typeface: 'modern',
  vibe: 'warm',
  create({ title, description }): StoreSite {
    return {
      template: 'kelas-kreator',
      appearance: { typeface: 'modern', spacing: 'relaxed', palette: 'coral', radius: 'round', motion: 'full' },
      announcement: { text: 'Kelas baru dibuka setiap bulan. Akses rekaman tidak dibatasi waktu.', tone: 'accent', buttonLabel: 'Lihat kelas', buttonLink: 'page:kelas' },
      header: { brand: '', style: 'mark', links: true, sticky: true, buttonLabel: 'Lihat kelas', buttonLink: 'page:kelas' },
      footer: { title: '', body: 'Kelas online untuk kreator yang ingin membangun proses kerja yang lebih tenang.', links: true, email: '', buttonLabel: '', buttonLink: '' },
      pages: [
        page('home', 'Beranda',
          section('hero', 'hero-kelas', { eyebrow: 'Kelas online untuk kreator', title, body: description, artwork: 'orbit', layout: 'center', buttonLabel: 'Pilih kelas', buttonLink: 'page:kelas' }),
          section('perks', 'isi-kelas', { eyebrow: 'Isi kelas', title: 'Belajar dengan contoh nyata, bukan teori panjang', body: 'Setiap kelas menggabungkan video pendek, lembar kerja, dan studi kasus.', columns: '3' }),
          section('spotlight', 'kelas-unggulan', { eyebrow: 'Kelas unggulan', tone: 'white', offer: '', buttonLabel: 'Lihat detail kelas', features: [
            { text: 'Video pendek yang bisa diulang' }, { text: 'Lembar kerja tiap pekan' }, { text: 'Studi kasus karya peserta' },
          ] }),
          section('steps', 'alur-belajar', { eyebrow: 'Alur belajar', title: 'Tiga langkah mulai berkarya', body: 'Ikuti ritme mingguan yang ringan dan langsung praktik.' }),
          section('testimonials', 'cerita-peserta', { eyebrow: 'Cerita peserta', title: 'Mereka mulai dari nol, kini rutin berkarya', items: [
            { quote: 'Materinya padat tapi tetap ringan. Tugas mingguan membuat saya benar-benar menyelesaikan proyek.', name: 'Sekar L.', role: 'Ilustrator pemula' },
            { quote: 'Cara menjelaskan umpan balik di kelas ini mengubah cara saya menilai karya sendiri.', name: 'Yoga P.', role: 'Fotografer lepas' },
          ] }),
          section('feature', 'ragu-kelas', { eyebrow: 'Masih ragu?', title: 'Cek dulu jawaban pertanyaan yang sering muncul', body: 'Waktu belajar, akses rekaman, dan tugas dijelaskan singkat di halaman FAQ.', tone: 'lime', layout: 'center', buttonLabel: 'Buka FAQ', buttonLink: 'page:faq' })),
        page('kelas', 'Kelas & kurikulum',
          section('catalog', 'katalog-kelas', { title: 'Pilih kelas', body: 'Semua kelas berisi rekaman dan lembar kerja.', layout: 'grid', card: 'cover', columns: '3', search: true, sort: true }),
          section('steps', 'kurikulum-kelas', { style: 'timeline', eyebrow: 'Kurikulum', title: 'Empat pekan, satu proyek selesai', body: 'Ritme mingguan yang ringan agar kamu tetap konsisten.', items: [
            { title: 'Pekan 1 · Menentukan arah', body: 'Memilih masalah yang ingin dipecahkan dan menyusun brief singkat.' },
            { title: 'Pekan 2 · Riset dan referensi', body: 'Mengumpulkan referensi yang relevan lalu menyaringnya menjadi arah visual.' },
            { title: 'Pekan 3 · Produksi', body: 'Membuat karya utama dengan batasan waktu yang realistis.' },
            { title: 'Pekan 4 · Umpan balik dan rilis', body: 'Meninjau hasil, memperbaiki detail, dan menyiapkan karya untuk dibagikan.' },
          ] }),
          section('text', 'catatan-kurikulum', { title: 'Belajar dengan ritme sendiri', body: 'Rekaman bisa ditonton ulang kapan saja. Lembar kerja tiap pekan membantu kamu tetap maju walau jadwal padat.', tone: 'white' })),
        page('faq', 'FAQ',
          section('faq', 'faq-akses', { question: 'Apakah kelasnya langsung bisa diakses?', answer: 'Setelah pemesanan dikonfirmasi, tautan kelas dan lembar kerja tersedia di halaman penawaran.' }),
          section('faq', 'faq-rekaman', { question: 'Berapa lama akses rekaman?', answer: 'Akses rekaman tidak dibatasi waktu. Kamu juga mendapat pembaruan materi berikutnya.' }),
          section('faq', 'faq-tugas', { question: 'Apakah ada tugas yang dinilai?', answer: 'Ada tugas praktik tiap pekan dengan panduan penilaian mandiri dan sesi tanya jawab.' })),
        page('kontak', 'Kontak',
          section('contact', 'kontak-kelas', { title: 'Tanya dulu sebelum mendaftar?', body: 'Kirim pertanyaan tentang jadwal, kelas, atau kerja sama komunitas.' })),
      ],
    };
  },
  demo(): ModularStorefront {
    const site = kelasKreator.create({
      title: 'Belajar bikin karya yang konsisten, bukan cuma viral sekali.',
      description: 'Kelas praktis untuk kreator yang ingin merapikan cara berpikir, memilih proyek, dan menyelesaikan karya sampai tayang.',
    });
    site.header.brand = 'Ruang Kelas';
    site.footer = { title: 'Ruang Kelas', body: 'Kelas online untuk kreator yang ingin berkarya lebih tenang.', links: true, email: '', buttonLabel: 'Tanya jadwal', buttonLink: 'page:kontak' };
    return {
      slug: 'ruang-kelas', name: 'Ruang Kelas', config: { schemaVersion: 2, theme: { accent: 'violet' }, site },
      offers: [
        { slug: 'kelas-arah-visual', name: 'Kelas Arah Visual', description: 'Kelas empat pekan untuk menentukan arah visual dan menyelesaikan satu proyek.', type: 'DIGITAL', priceIdr: 249000 },
        { slug: 'kelas-foto-produk', name: 'Kelas Foto Produk', description: 'Teknik memotret produk dengan pencahayaan sederhana dan hasil yang konsisten.', type: 'DIGITAL', priceIdr: 179000 },
        { slug: 'kelas-riset-pasar', name: 'Kelas Riset Pasar', description: 'Cara memahami calon pembeli sebelum meluncurkan produk digital.', type: 'DIGITAL', priceIdr: 149000 },
      ],
    };
  },
};

const tokoPreset: Template = {
  id: 'toko-preset',
  name: 'Volt Market',
  tagline: 'Neo-brutal tegas untuk preset, tool, dan aset digital.',
  description: 'Warna lime kontras, garis tebal, tipografi teknis, dan kartu tiket. Katalog dengan pencarian, urutan, dan filter bawaan untuk toko preset atau tool.',
  category: 'Preset & tools',
  tags: ['Neo-brutal', 'Preset', 'Filter'],
  palette: 'volt',
  typeface: 'tech',
  vibe: 'bold',
  create({ title, description }): StoreSite {
    return {
      template: 'toko-preset',
      appearance: { typeface: 'tech', spacing: 'compact', palette: 'volt', radius: 'sharp', motion: 'full' },
      header: { brand: '', style: 'mark', links: true, sticky: true, buttonLabel: 'Ambil preset', buttonLink: 'page:produk' },
      footer: { title: '', body: 'Preset dan tool yang langsung bisa dipakai untuk proyek berikutnya.', links: true, email: '', buttonLabel: '', buttonLink: '' },
      pages: [
        page('home', 'Beranda',
          section('hero', 'hero-volt', { eyebrow: 'Preset & tools', title, body: description, artwork: 'bento', layout: 'split', buttonLabel: 'Lihat koleksi', buttonLink: 'page:produk' }),
          section('catalog', 'katalog-beranda', { title: 'Koleksi terlaris', body: 'Langsung bisa dipakai untuk proyek berikutnya.', layout: 'grid', card: 'ticket', columns: '3', search: false }),
          section('perks', 'keunggulan-volt', { style: 'list', columns: '2', eyebrow: 'Kenapa Volt', title: 'Dibuat tegas, diuji cepat', body: '' }),
          section('steps', 'cara-pakai', { style: 'compact', eyebrow: 'Cara pakai', title: 'Tiga langkah, langsung jalan', body: 'Tidak perlu instalasi rumit atau pengaturan panjang.' }),
          section('feature', 'bantuan-volt', { eyebrow: 'Butuh bantuan?', title: 'Kami bantu pasang preset di alatmu', body: 'Kirim pesan dengan nama alat yang kamu pakai, kami balas dengan panduan singkat.', tone: 'lime', layout: 'center', buttonLabel: 'Hubungi kami', buttonLink: 'page:kontak' }),
          section('faq', 'faq-format', { question: 'Format file apa yang saya terima?', answer: 'Setiap produk mencantumkan format file di deskripsinya, misalnya berkas preset, pustaka ikon, atau template siap impor.' }),
          section('faq', 'faq-kompatibel', { question: 'Apakah preset bisa dipakai di versi lama?', answer: 'Cek bagian kompatibilitas di halaman produk. Jika ragu, kirim pesan sebelum membeli.' }),
          section('faq', 'faq-pembaruan', { question: 'Apakah pembaruan dikenakan biaya lagi?', answer: 'Pembaruan kecil untuk produk yang sama gratis. Kamu akan diarahkan untuk mengunduh ulang versi terbaru.' })),
        page('produk', 'Produk',
          section('catalog', 'katalog-produk', { title: 'Semua preset', body: 'Saring atau cari preset yang cocok dengan alur kerjamu.', layout: 'grid', card: 'ticket', columns: '3', search: true, sort: true, filters: true })),
        page('lisensi', 'Lisensi',
          section('text', 'lisensi-teks', { title: 'Lisensi pemakaian', body: 'Satu pembelian memberi hak pakai untuk satu kreator atau satu tim kecil.\n\nKamu boleh memakai preset untuk proyek pribadi maupun pekerjaan klien. Menjual ulang file aslinya tidak diperbolehkan.', tone: 'white' }),
          section('feature', 'lisensi-sorotan', { eyebrow: 'Lisensi komersial', title: 'Boleh dipakai untuk pekerjaan klien', body: 'Butuh cakupan lebih luas untuk studio atau kelas? Tanyakan lisensi tambahan.', tone: 'blue', layout: 'row', buttonLabel: 'Tanya lisensi', buttonLink: 'page:kontak' })),
        page('kontak', 'Kontak',
          section('contact', 'kontak-volt', { title: 'Ceritakan kebutuhanmu', body: 'Balasan di hari kerja, biasanya dalam satu kali kerja.' })),
      ],
    };
  },
  demo(): ModularStorefront {
    const site = tokoPreset.create({
      title: 'Preset yang langsung bisa dipakai hari ini.',
      description: 'Warna, ikon, dan template siap impor untuk kreator yang tidak punya waktu mengulik dari nol.',
    });
    site.header.brand = 'Volt Market';
    site.footer = { title: 'Volt Market', body: 'Preset tegas untuk proyek cepat.', links: true, email: '', buttonLabel: 'Baca lisensi', buttonLink: 'page:lisensi' };
    site.pages[2].showInNav = true;
    site.pages[3].showInNav = true;
    return {
      slug: 'volt-market', name: 'Volt Market', config: { schemaVersion: 2, theme: { accent: 'violet' }, site },
      offers: [
        { slug: 'preset-lightroom-jalanan', name: 'Preset Warna Jalanan', description: 'Sepuluh preset warna kontras untuk foto jalanan dan arsitektur.', type: 'DIGITAL', priceIdr: 75000 },
        { slug: 'pak-ikon-kasar', name: 'Pak Ikon Kasar', description: 'Seratus ikon garis tebal dengan gaya tangan untuk antarmuka dan poster.', type: 'DIGITAL', priceIdr: 95000 },
        { slug: 'template-carousel-tegas', name: 'Template Carousel Tegas', description: 'Dua puluh tata letak carousel media sosial dengan tipografi besar.', type: 'DIGITAL', priceIdr: 65000 },
      ],
    };
  },
};

const vaultAudio: Template = {
  id: 'vault-audio',
  name: 'Vault Nada',
  tagline: 'Tema gelap sinematik untuk aset audio, loop, dan 3D.',
  description: 'Latar gelap dengan aksen violet-teal, kartu kaca, orbit sebagai ilustrasi hero, serta blok testimoni dan penawaran unggulan untuk produk aset kreatif.',
  category: 'Aset & audio',
  tags: ['Gelap', 'Audio', '3D'],
  palette: 'midnight',
  typeface: 'editorial',
  vibe: 'dark',
  create({ title, description }): StoreSite {
    return {
      template: 'vault-audio',
      appearance: { typeface: 'editorial', spacing: 'relaxed', palette: 'midnight', radius: 'round', motion: 'full' },
      announcement: { text: 'Rilisan minggu ini: 24 loop baru siap dipakai.', tone: 'accent', buttonLabel: 'Lihat rilis', buttonLink: 'page:katalog' },
      header: { brand: '', style: 'mark', links: true, sticky: false, buttonLabel: 'Jelajahi katalog', buttonLink: 'page:katalog' },
      footer: { title: '', body: 'Aset audio, loop, dan kit 3D untuk proyek yang ingin terasa berbeda.', links: true, email: '', buttonLabel: '', buttonLink: '' },
      pages: [
        page('home', 'Beranda',
          section('hero', 'hero-vault', { eyebrow: 'Aset audio & 3D', title, body: description, artwork: 'orbit', layout: 'center', buttonLabel: 'Jelajahi katalog', buttonLink: 'page:katalog' }),
          section('catalog', 'katalog-beranda', { title: 'Rilisan pilihan', body: 'Cuplikan aset yang sedang banyak dipakai.', layout: 'showcase', card: 'glass', search: false }),
          section('perks', 'isi-paket', { eyebrow: 'Isi setiap paket', title: 'Siap diimpor ke alur kerjamu', body: 'Semua berkas diberi nama rapi dan dikelompokkan per kegunaan.' }),
          section('testimonials', 'kata-pengguna', { eyebrow: 'Kata pengguna', title: 'Dipakai musisi dan studio kecil', items: [
            { quote: 'Loop-nya langsung pas di tempo proyek saya. Tidak perlu banyak dipotong.', name: 'Alya R.', role: 'Produser musik' },
            { quote: 'Kit 3D-nya bersih topologinya dan enak dipakai untuk animasi cepat.', name: 'Raka D.', role: 'Motion designer' },
          ] }),
          section('spotlight', 'sorotan-vault', { eyebrow: 'Paket unggulan', tone: 'lime', offer: '', buttonLabel: 'Buka paket', features: [
            { text: 'Berkas siap impor' }, { text: 'Lisensi komersial' }, { text: 'Pembaruan koleksi' },
          ] }),
          section('text', 'tentang-vault', { title: 'Tentang Vault Nada', body: 'Vault Nada mengumpulkan aset audio dan 3D yang dibuat sendiri lalu diuji di proyek klien.\n\nFokusnya bukan jumlah berkas, melainkan aset yang benar-benar dipakai ulang.', tone: 'white' })),
        page('katalog', 'Katalog',
          section('catalog', 'katalog-utama', { title: 'Semua aset', body: 'Audio, loop, dan kit 3D yang bisa langsung diunduh.', layout: 'grid', card: 'cover', columns: '2', search: true, sort: true, filters: true })),
        page('faq', 'FAQ',
          section('faq', 'faq-format', { question: 'Format apa yang tersedia?', answer: 'Paket audio berisi WAV tanpa kompresi, sedangkan kit 3D berisi berkas yang kompatibel dengan alat desain 3D populer.' }),
          section('faq', 'faq-lisensi', { question: 'Boleh dipakai di karya komersial?', answer: 'Boleh. Lisensi mencakup proyek pribadi dan komersial, kecuali menjual ulang berkas aslinya.' }),
          section('faq', 'faq-unduh', { question: 'Bagaimana cara mengunduh setelah membeli?', answer: 'Tautan unduhan tersedia di halaman penawaran yang sama setelah pemesanan dikonfirmasi.' })),
        quiet(page('kontak', 'Kontak',
          section('contact', 'kontak-vault', { title: 'Hubungi Vault Nada', body: 'Untuk pertanyaan lisensi studio atau kolaborasi.' }))),
      ],
    };
  },
  demo(): ModularStorefront {
    const site = vaultAudio.create({
      title: 'Suara dan bentuk untuk proyek yang ingin terasa berbeda.',
      description: 'Loop, sample pack, dan kit 3D yang siap dipakai untuk musik, video, dan karya interaktif.',
    });
    site.header.brand = 'Vault Nada';
    site.footer = { title: 'Vault Nada', body: 'Aset audio dan 3D dari studio kecil yang fokus pada detail.', links: true, email: '', buttonLabel: 'Lihat katalog', buttonLink: 'page:katalog' };
    site.pages[2].showInNav = true;
    return {
      slug: 'vault-nada', name: 'Vault Nada', config: { schemaVersion: 2, theme: { accent: 'violet' }, site },
      offers: [
        { slug: 'pack-loop-senja', name: 'Paket Loop Senja', description: 'Dua puluh empat loop melankolis untuk musik lo-fi dan video sinematik.', type: 'DIGITAL', priceIdr: 129000 },
        { slug: 'kit-3d-minimalis', name: 'Kit 3D Minimalis', description: 'Kumpulan objek 3D bersih untuk mockup, animasi, dan antarmuka.', type: 'DIGITAL', priceIdr: 189000 },
        { slug: 'sample-pack-ambient', name: 'Sample Pack Ambient', description: 'Seratus sampel tekstur, hening, dan transisi untuk komposisi suasana.', type: 'DIGITAL', priceIdr: 69000 },
      ],
    };
  },
};

const lembarNotion: Template = {
  id: 'lembar-notion',
  name: 'Lembar',
  tagline: 'Toko ebook dan lembar kerja dengan hero minimal editorial.',
  description: 'Hero tipografi tanpa gambar, katalog daftar yang lapang, dan aksen biru-samudra. Pas untuk ebook, panduan, dan template kerja yang mengutamakan keterbacaan.',
  category: 'Ebook & lembar kerja',
  tags: ['Ebook', 'Minimal', 'Lembar kerja'],
  palette: 'ocean',
  typeface: 'editorial',
  vibe: 'cool',
  create({ title, description }): StoreSite {
    return {
      template: 'lembar-notion',
      appearance: { typeface: 'editorial', spacing: 'relaxed', palette: 'ocean', radius: 'sharp', motion: 'subtle' },
      header: { brand: '', style: 'text', links: true, sticky: false, buttonLabel: 'Dapatkan lembar', buttonLink: 'page:katalog' },
      footer: { title: '', body: 'Ebook dan lembar kerja untuk merapikan cara kerja kreatif.', links: true, email: '', buttonLabel: '', buttonLink: '' },
      pages: [
        page('home', 'Beranda',
          section('hero', 'hero-lembar', { eyebrow: 'Lembar kerja & ebook', title, body: description, artwork: 'none', layout: 'minimal', buttonLabel: 'Lihat semua lembar', buttonLink: 'page:katalog' }),
          section('catalog', 'katalog-beranda', { title: 'Produk pilihan', body: '', layout: 'list', card: 'minimal', search: false }),
          section('perks', 'keunggulan-lembar', { style: 'list', columns: '2', eyebrow: 'Prinsip kami', title: 'Dibuat untuk dipakai, bukan cuma dikoleksi', body: '' }),
          section('text', 'cerita-lembar', { title: 'Kenapa Lembar', body: 'Kami percaya alat yang baik terasa tenang: sedikit pilihan, penjelasan jelas, dan langsung bisa dipakai.\n\nSetiap ebook dan lembar kerja ditulis ulang setelah dipakai sendiri di proyek nyata.', tone: 'white' }),
          section('steps', 'cara-mulai', { style: 'compact', eyebrow: 'Cara mulai', title: 'Tiga langkah memakai lembar baru', body: '' }),
          section('feature', 'sorotan-lembar', { eyebrow: 'Versi khusus', title: 'Butuh lembar yang disesuaikan dengan alur kerjamu?', body: 'Kami menerima permintaan penyesuaian untuk tim dan komunitas kecil.', tone: 'blue', layout: 'center', buttonLabel: 'Kirim pesan', buttonLink: 'page:kontak' })),
        page('katalog', 'Katalog',
          section('catalog', 'katalog-utama', { title: 'Katalog lembar', body: 'Cari berdasarkan nama atau saring jenisnya.', layout: 'list', card: 'minimal', search: true, sort: true, filters: true })),
        page('faq', 'FAQ',
          section('faq', 'faq-format', { question: 'Apakah lembar kerja bisa dicetak?', answer: 'Bisa. Berkas dirancang untuk dibaca di layar maupun dicetak di kertas A4.' }),
          section('faq', 'faq-aplikasi', { question: 'Apakah harus memakai aplikasi tertentu?', answer: 'Tidak wajib. Kamu bisa memakai pencatat digital favoritmu atau mencetak versi kertasnya.' }),
          section('faq', 'faq-pembaruan', { question: 'Apakah pembaruan dikenakan biaya lagi?', answer: 'Tidak. Pembaruan versi untuk lembar yang sama bisa kamu unduh ulang tanpa biaya tambahan.' })),
        quiet(page('kontak', 'Kontak',
          section('contact', 'kontak-lembar', { title: 'Tulis pesan', body: 'Untuk pertanyaan produk atau permintaan penyesuaian khusus.' }))),
      ],
    };
  },
  demo(): ModularStorefront {
    const site = lembarNotion.create({
      title: 'Rapikan cara kerja kreatifmu dengan lembar yang tepat.',
      description: 'Ebook ringkas dan lembar kerja terarah untuk membantu kamu memulai, memutuskan, dan menyelesaikan proyek dengan lebih tenang.',
    });
    site.header.brand = 'Lembar';
    site.footer = { title: 'Lembar', body: 'Ebook dan lembar kerja untuk kreator yang menghargai kejelasan.', links: true, email: '', buttonLabel: 'Tanya dulu', buttonLink: 'page:faq' };
    site.pages[2].showInNav = true;
    return {
      slug: 'lembar', name: 'Lembar', config: { schemaVersion: 2, theme: { accent: 'violet' }, site },
      offers: [
        { slug: 'ebook-ritme-kreatif', name: 'Ebook Ritme Kreatif', description: 'Panduan delapan bab untuk membangun ritme kerja kreatif yang berkelanjutan.', type: 'DIGITAL', priceIdr: 89000 },
        { slug: 'lembar-rencana-konten', name: 'Lembar Rencana Konten', description: 'Lembar kerja bulanan untuk merencanakan, memproduksi, dan mengevaluasi konten.', type: 'DIGITAL', priceIdr: 49000 },
        { slug: 'paket-brief-klien', name: 'Paket Brief Klien', description: 'Kumpulan lembar brief dan persetujuan untuk merapikan komunikasi dengan klien.', type: 'DIGITAL', priceIdr: 69000 },
      ],
    };
  },
};

const sprintKit: Template = {
  id: 'sprint-kit',
  name: 'Sprint Kit',
  tagline: 'Gaya SaaS segar untuk kit UI, ikon, dan template produk.',
  description: 'Hijau segar dengan header lengket, pengumuman pembaruan, katalog 3 kolom dengan filter, serta blok keunggulan dan langkah pakai untuk produk berbasis lisensi.',
  category: 'Lisensi & SaaS',
  tags: ['SaaS', 'Kit UI', 'Lisensi'],
  palette: 'grove',
  typeface: 'modern',
  vibe: 'light',
  create({ title, description }): StoreSite {
    return {
      template: 'sprint-kit',
      appearance: { typeface: 'modern', spacing: 'compact', palette: 'grove', radius: 'soft', motion: 'full' },
      announcement: { text: 'Pembaruan bulan ini: 12 komponen baru sudah tersedia.', tone: 'soft', buttonLabel: 'Lihat katalog', buttonLink: 'page:produk' },
      header: { brand: '', style: 'mark', links: true, sticky: true, buttonLabel: 'Baca lisensi', buttonLink: 'page:lisensi' },
      footer: { title: '', body: 'Kit antarmuka dan komponen untuk tim produk kecil.', links: true, email: '', buttonLabel: '', buttonLink: '' },
      pages: [
        page('home', 'Beranda',
          section('hero', 'hero-sprint', { eyebrow: 'Kit UI untuk produk digital', title, body: description, artwork: 'bento', layout: 'split', buttonLabel: 'Jelajahi kit', buttonLink: 'page:produk' }),
          section('catalog', 'katalog-beranda', { title: 'Kit terbaru', body: '', layout: 'grid', card: 'cover', columns: '3', search: false }),
          section('feature', 'lisensi-beranda', { eyebrow: 'Lisensi tim', title: 'Satu lisensi, dipakai satu tim', body: 'Tidak perlu membeli ulang untuk setiap anggota tim yang mengerjakan produk yang sama.', tone: 'blue', layout: 'row', buttonLabel: 'Baca lisensi', buttonLink: 'page:lisensi' }),
          section('perks', 'isi-paket', { eyebrow: 'Yang ada di dalam paket', title: 'Komponen rapi, dokumentasi jelas', body: '' }),
          section('steps', 'cara-pakai', { style: 'compact', eyebrow: 'Alur pakai', title: 'Dari unduhan ke prototipe', body: '' })),
        page('produk', 'Produk',
          section('catalog', 'katalog-produk', { title: 'Semua kit & komponen', body: 'Gunakan filter untuk memisahkan kit UI, ikon, dan template.', layout: 'grid', card: 'cover', columns: '3', search: true, sort: true, filters: true })),
        page('lisensi', 'Lisensi',
          section('text', 'lisensi-kit', { title: 'Lisensi pemakaian', body: 'Satu pembelian berlaku untuk satu tim berisi hingga lima orang dan produk yang kamu kelola sendiri.\n\nKamu boleh memodifikasi komponen sesuai kebutuhan. Menjual ulang kit apa adanya tidak diperbolehkan.', tone: 'white' }),
          section('faq', 'faq-lisensi-tim', { question: 'Apakah lisensi mencakup anggota tim?', answer: 'Ya. Satu pembelian mencakup hingga lima anggota tim yang bekerja pada produk yang sama.' })),
        page('faq', 'FAQ',
          section('faq', 'faq-format', { question: 'Alat desain apa yang didukung?', answer: 'Setiap kit mencantumkan alat yang didukung di halaman produk. Sebagian besar tersedia dalam format berkas desain yang bisa diimpor.' }),
          section('faq', 'faq-pembaruan', { question: 'Seberapa sering kit diperbarui?', answer: 'Pembaruan komponen dan perbaikan kecil dirilis hampir setiap bulan untuk pembeli yang sama.' }),
          section('faq', 'faq-bantuan', { question: 'Bagaimana jika saya menemukan masalah?', answer: 'Kirim laporan lewat halaman kontak. Perbaikan akan masuk ke pembaruan berikutnya.' }),
          section('contact', 'kontak-sprint', { title: 'Tanya lisensi tim atau paket khusus', body: 'Ceritakan ukuran tim dan produk yang sedang dibangun.' })),
      ],
    };
  },
  demo(): ModularStorefront {
    const site = sprintKit.create({
      title: 'Rancang antarmuka lebih cepat dengan komponen yang siap dipakai.',
      description: 'Kit UI, pustaka ikon, dan template dashboard yang rapi untuk tim produk kecil yang ingin bergerak cepat tanpa kehilangan konsistensi.',
    });
    site.header.brand = 'Sprint Kit';
    site.footer = { title: 'Sprint Kit', body: 'Komponen dan template untuk tim produk kecil.', links: true, email: '', buttonLabel: 'Tentang lisensi', buttonLink: 'page:lisensi' };
    site.pages[3].showInNav = true;
    return {
      slug: 'sprint-kit', name: 'Sprint Kit', config: { schemaVersion: 2, theme: { accent: 'violet' }, site },
      offers: [
        { slug: 'kit-ui-porcelain', name: 'Kit UI Porcelain', description: 'Lebih dari 180 komponen antarmuka dengan gaya bersih untuk aplikasi web.', type: 'DIGITAL', priceIdr: 299000 },
        { slug: 'pustaka-ikon-garis', name: 'Pustaka Ikon Garis', description: 'Pustaka ikon garis konsisten untuk menu, status, dan ilustrasi kecil.', type: 'DIGITAL', priceIdr: 89000 },
        { slug: 'template-dashboard-arsip', name: 'Template Dashboard Arsip', description: 'Kerangka dashboard untuk mengelola arsip, laporan, dan daftar aset.', type: 'DIGITAL', priceIdr: 149000 },
      ],
    };
  },
};

const lingkar: Template = {
  id: 'lingkar',
  name: 'Lingkar',
  tagline: 'Halaman komunitas dan membership dengan warna beri yang hangat.',
  description: 'Hero tengah yang lembut, kartu keunggulan, testimoni, dan langkah bergabung. Cocok untuk membership, kelas berlangganan, atau komunitas kreator.',
  category: 'Kelas & komunitas',
  tags: ['Membership', 'Komunitas', 'Hangat'],
  palette: 'berry',
  typeface: 'soft',
  vibe: 'warm',
  create({ title, description }): StoreSite {
    return {
      template: 'lingkar',
      appearance: { typeface: 'soft', spacing: 'relaxed', palette: 'berry', radius: 'round', motion: 'full' },
      announcement: { text: 'Batch berikutnya dibuka awal bulan. Sisa 8 kursi.', tone: 'accent', buttonLabel: 'Cara gabung', buttonLink: 'page:gabung' },
      header: { brand: '', style: 'mark', links: true, sticky: false, buttonLabel: 'Gabung lingkar', buttonLink: 'page:gabung' },
      footer: { title: '', body: 'Komunitas kreator yang tumbuh bersama lewat umpan balik jujur.', links: true, email: '', buttonLabel: '', buttonLink: '' },      pages: [
        page('home', 'Beranda',
          section('hero', 'hero-lingkar', { eyebrow: 'Komunitas & membership', title, body: description, artwork: 'stack', layout: 'center', buttonLabel: 'Lihat program', buttonLink: 'page:gabung' }),
          section('perks', 'isi-lingkar', { eyebrow: 'Di dalam lingkar', title: 'Ruang untuk bertanya, berkarya, dan dievaluasi', body: '' }),
          section('testimonials', 'cerita-lingkar', { eyebrow: 'Cerita anggota', title: 'Teman tumbuh yang bikin konsisten', items: [
            { quote: 'Sesi umpan balik bulanan bikin saya berani merilis karya lebih sering.', name: 'Intan M.', role: 'Ilustrator' },
            { quote: 'Lingkarnya suportif dan tidak menghakimi. Saya mendapat klien pertama dari sini.', name: 'Fajar N.', role: 'Desainer web' },
          ] }),
          section('spotlight', 'sorotan-lingkar', { eyebrow: 'Program unggulan', tone: 'white', offer: '', buttonLabel: 'Lihat program', features: [
            { text: 'Sesi umpan balik bulanan' }, { text: 'Perpustakaan sumber belajar' }, { text: 'Ruang diskusi privat' },
          ] })),
        page('gabung', 'Gabung',
          section('catalog', 'katalog-gabung', { title: 'Pilih program', body: 'Mulai dari bulanan atau ambil tahunan yang lebih hemat.', layout: 'grid', card: 'cover', columns: '2', search: false, sort: true }),
          section('steps', 'cara-gabung', { eyebrow: 'Cara bergabung', title: 'Tiga langkah masuk lingkar', body: '' })),
        page('acara', 'Acara',
          section('steps', 'ritme-lingkar', { style: 'timeline', eyebrow: 'Ritme bulanan', title: 'Apa yang terjadi tiap pekan', body: '', items: [
            { title: 'Pekan 1 · Sesi tanya jawab', body: 'Bawa satu pertanyaan atau kendala karya untuk dibahas bersama.' },
            { title: 'Pekan 2 · Umpan balik karya', body: 'Bagikan karya yang sedang dikerjakan lalu terima masukan terarah.' },
            { title: 'Pekan 3 · Lokakarya kecil', body: 'Latihan singkat sesuai tema bulan itu, misalnya penawaran atau portofolio.' },
            { title: 'Pekan 4 · Pameran rutin', body: 'Rayakan karya yang selesai dan bagikan pelajaran yang didapat.' },
          ] }),
          section('text', 'catatan-lingkar', { title: 'Kode komunitas', body: 'Lingkar dijaga tetap kecil agar setiap anggota mendapat ruang bicara. Saling menghormati, menjaga privasi karya, dan memberi masukan yang membangun adalah tiga hal yang kami pegang.', tone: 'white' })),
        page('faq', 'FAQ',
          section('faq', 'faq-program', { question: 'Apa bedanya program bulanan dan tahunan?', answer: 'Isinya sama. Program tahunan memberi harga lebih hemat untuk dua belas bulan penuh.' }),
          section('faq', 'faq-kelola', { question: 'Kapan sesi komunitas diadakan?', answer: 'Sesi utama diadakan seminggu sekali secara daring. Rekaman dan catatan tersedia untuk anggota.' }),
          section('faq', 'faq-batal', { question: 'Bisakah saya berhenti kapan saja?', answer: 'Bisa. Membership bulanan berhenti di akhir periode berjalan, sedangkan program tahunan berlaku sampai periode selesai.' }),
          section('contact', 'kontak-lingkar', { title: 'Sapa kami dulu', body: 'Ceritakan tujuanmu bergabung agar kami bisa menyarankan program yang pas.' })),
      ],
    };
  },
  demo(): ModularStorefront {
    const site = lingkar.create({
      title: 'Tumbuh bareng kreator lain di lingkar yang tepat.',
      description: 'Membership bulanan untuk kreator yang ingin rutin berkarya, mendapat umpan balik jujur, dan menemukan teman tumbuh.',
    });
    site.header.brand = 'Lingkar';
    site.footer = { title: 'Lingkar', body: 'Ruang tumbuh untuk kreator yang ingin konsisten.', links: true, email: '', buttonLabel: 'Sapa kami', buttonLink: 'page:faq' };
    site.pages[2].showInNav = true;
    site.pages[3].showInNav = true;
    return {
      slug: 'lingkar', name: 'Lingkar', config: { schemaVersion: 2, theme: { accent: 'violet' }, site },
      offers: [
        { slug: 'lingkar-bulanan', name: 'Membership Bulanan', description: 'Akses penuh ke sesi mingguan, ruang diskusi, dan perpustakaan sumber belajar.', type: 'DIGITAL', priceIdr: 79000 },
        { slug: 'lingkar-tahunan', name: 'Membership Tahunan', description: 'Dua belas bulan akses lingkar dengan harga lebih hemat dan sesi umpan balik khusus.', type: 'DIGITAL', priceIdr: 749000 },
        { slug: 'retrospective-kit', name: 'Kit Evaluasi Kreator', description: 'Lembar evaluasi bulanan untuk meninjau karya, waktu, dan target pribadimu.', type: 'DIGITAL', priceIdr: 59000 },
      ],
    };
  },
};

export const templates: readonly Template[] = [
  digitalStore, kelasKreator, studioArsip, tokoPreset, vaultAudio, lembarNotion, sprintKit, lingkar,
];

export function findTemplate(id: string) {
  return templates.find(item => item.id === id);
}

export function applyTemplate(template: Template, previous: StorefrontConfig) {
  if (previous.schemaVersion === 1) {
    return storefrontConfig.parse({
      schemaVersion: 2, theme: previous.theme, profile: previous.profile, site: template.create(previous.hero),
    });
  }
  const visibleBlocks = previous.site.pages.flatMap(page => page.blocks).filter(block => block.visible);
  const hero = visibleBlocks.find(block => block.type === 'hero');
  const title = hero?.type === 'hero' ? hero.props.title : (previous.site.header.brand || previous.profile?.name || 'Toko');
  const description = hero?.type === 'hero' ? hero.props.body : '';
  const site = template.create({ title, description });
  if (previous.site.header.brand) site.header.brand = previous.site.header.brand;
  return storefrontConfig.parse({
    schemaVersion: 2, theme: previous.theme, profile: previous.profile, site,
  });
}
