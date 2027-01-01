import {
  siteBlock, siteLimits, type BlockProps, type BlockType, type PaletteId, type SiteBlock, type SitePage, type StoreSite,
} from '../../../../packages/contracts/site-builder';
import { storefrontConfig, type ModularStorefront, type OfferSummary, type StorefrontConfig } from '../../../../packages/contracts/storefront';

const photo = (id: string, width = 1200) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${width}&q=72`;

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
      { key: 'artwork', label: 'Ilustrasi', choices: [['stack', 'Kartu bertumpuk'], ['bento', 'Bento tile'], ['orbit', 'Orbit'], ['cards', 'Kartu penggemar'], ['window', 'Mockup jendela aplikasi'], ['words', 'Tipografi besar'], ['photo', 'Foto studio'], ['none', 'Tanpa gambar']] },
      { key: 'layout', label: 'Susunan hero', choices: [['split', 'Terbelah'], ['center', 'Tengah'], ['banner', 'Banner'], ['minimal', 'Minimal editorial']] },
      { key: 'image', label: 'URL gambar hero (HTTPS)', max: 600, hint: 'Opsional. Pada ilustrasi Foto, gambar tampil di samping; pada ilustrasi lain, gambar menjadi latar hero. Contoh: tautan gambar Unsplash.' },
      ...actionFields],
    defaults: { eyebrow: '', title: 'Selamat datang', body: '', artwork: 'stack', layout: 'split', image: '', buttonLabel: '', buttonLink: '' },
  },
  catalog: {
    label: 'Katalog',
    fields: [title, body,
      { key: 'layout', label: 'Susunan', choices: [['grid', 'Grid'], ['list', 'Daftar'], ['showcase', 'Showcase'], ['bento', 'Bento']] },
      { key: 'card', label: 'Gaya kartu', choices: [['cover', 'Sampul'], ['minimal', 'Minimal'], ['ticket', 'Tiket'], ['glass', 'Kaca'], ['poster', 'Poster']] },
      { key: 'columns', label: 'Kolom grid', choices: [['auto', 'Otomatis'], ['2', '2 kolom'], ['3', '3 kolom'], ['4', '4 kolom']] },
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
  gallery: {
    label: 'Galeri / cuplikan',
    fields: [eyebrow, title, body,
      { key: 'style', label: 'Gaya galeri', choices: [['tiles', 'Tile'], ['frames', 'Bingkai'], ['strip', 'Strip geser']] },
      listField('items', 'Item galeri', [
        { key: 'title', label: 'Judul item', max: 60, required: true },
        { key: 'caption', label: 'Keterangan', max: 120, multiline: true },
        { key: 'image', label: 'URL gambar (HTTPS)', max: 600, hint: 'Opsional. Kosongkan untuk ilustrasi abstrak bawaan.' },
      ], { title: 'Item baru', caption: 'Tambahkan keterangan singkat.', image: '' })],
    defaults: {
      eyebrow: 'Cuplikan', title: 'Lihat isinya', body: '', style: 'tiles',
      items: [
        { title: 'Item pertama', caption: 'Keterangan singkat item pertama.', image: '' },
        { title: 'Item kedua', caption: 'Keterangan singkat item kedua.', image: '' },
        { title: 'Item ketiga', caption: 'Keterangan singkat item ketiga.', image: '' },
      ],
    },
  },
  stats: {
    label: 'Angka & bukti',
    fields: [{ key: 'title', label: 'Judul (opsional)', max: 120, hint: 'Kosongkan bila deretan angka tidak perlu judul.' }, tone,
      listField('items', 'Angka', [
        { key: 'value', label: 'Angka / nilai', max: 16, required: true },
        { key: 'label', label: 'Keterangan', max: 40, required: true },
      ], { value: '100+', label: 'Keterangan angka' })],
    defaults: {
      title: '', tone: 'white',
      items: [
        { value: '4.9/5', label: 'Rating pembeli' },
        { value: '1.200+', label: 'Pembeli puas' },
        { value: '24 jam', label: 'Dukungan' },
      ],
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
  typeface: 'modern' | 'editorial' | 'tech' | 'soft' | 'heavy';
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
          section('hero', 'hero-utama', { title, body: description, image: photo('1493421419110-74f4e85ba126', 1400), buttonLabel: 'Jelajahi katalog', buttonLink: 'page:produk' }),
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
          section('hero', 'hero-arsip', { eyebrow: 'Arsip edisi terbaru', title, body: description, image: photo('1497215728101-856f4ea42174', 1400), artwork: 'words', layout: 'split', buttonLabel: 'Belanja arsip', buttonLink: 'page:katalog' }),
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
          section('hero', 'hero-kelas', { eyebrow: 'Kelas online untuk kreator', title, body: description, image: photo('1522202176988-66273c2fd55f', 1400), artwork: 'orbit', layout: 'center', buttonLabel: 'Pilih kelas', buttonLink: 'page:kelas' }),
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
          section('hero', 'hero-volt', { eyebrow: 'Preset & tools', title, body: description, image: photo('1550745165-9bc0b252726f', 1400), artwork: 'bento', layout: 'split', buttonLabel: 'Lihat koleksi', buttonLink: 'page:produk' }),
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
          section('hero', 'hero-vault', { eyebrow: 'Aset audio & 3D', title, body: description, image: photo('1598488035139-bdbb2231ce04', 1400), artwork: 'orbit', layout: 'center', buttonLabel: 'Jelajahi katalog', buttonLink: 'page:katalog' }),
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
          section('hero', 'hero-lembar', { eyebrow: 'Lembar kerja & ebook', title, body: description, image: photo('1517842645767-c639042777db', 1400), artwork: 'photo', layout: 'minimal', buttonLabel: 'Lihat semua lembar', buttonLink: 'page:katalog' }),
          section('catalog', 'katalog-beranda', { title: 'Produk pilihan', body: '', layout: 'list', card: 'cover', search: false }),
          section('perks', 'keunggulan-lembar', { style: 'list', columns: '2', eyebrow: 'Prinsip kami', title: 'Dibuat untuk dipakai, bukan cuma dikoleksi', body: '' }),
          section('text', 'cerita-lembar', { title: 'Kenapa Lembar', body: 'Kami percaya alat yang baik terasa tenang: sedikit pilihan, penjelasan jelas, dan langsung bisa dipakai.\n\nSetiap ebook dan lembar kerja ditulis ulang setelah dipakai sendiri di proyek nyata.', tone: 'white' }),
          section('steps', 'cara-mulai', { style: 'compact', eyebrow: 'Cara mulai', title: 'Tiga langkah memakai lembar baru', body: '' }),
          section('feature', 'sorotan-lembar', { eyebrow: 'Versi khusus', title: 'Butuh lembar yang disesuaikan dengan alur kerjamu?', body: 'Kami menerima permintaan penyesuaian untuk tim dan komunitas kecil.', tone: 'blue', layout: 'center', buttonLabel: 'Kirim pesan', buttonLink: 'page:kontak' })),
        page('katalog', 'Katalog',
          section('catalog', 'katalog-utama', { title: 'Katalog lembar', body: 'Cari berdasarkan nama atau saring jenisnya.', layout: 'list', card: 'cover', search: true, sort: true, filters: true })),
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
          section('hero', 'hero-sprint', { eyebrow: 'Kit UI untuk produk digital', title, body: description, image: photo('1551650975-87deedd944c3', 1400), artwork: 'bento', layout: 'split', buttonLabel: 'Jelajahi kit', buttonLink: 'page:produk' }),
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
          section('hero', 'hero-lingkar', { eyebrow: 'Komunitas & membership', title, body: description, image: photo('1522071820081-009f0129c71c', 1400), artwork: 'stack', layout: 'center', buttonLabel: 'Lihat program', buttonLink: 'page:gabung' }),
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

const arenaAkun: Template = {
  id: 'arena-akun',
  name: 'Arena Akun',
  tagline: 'Tema gelap neon ala arena untuk akun game, top-up, dan item digital.',
  description: 'Hero kartu penggemar, deretan angka kepercayaan, katalog kartu poster, alur pembelian, dan garansi yang jelas. Pas untuk toko akun game, top-up, atau item digital yang mengutamakan rasa aman dan cepat.',
  category: 'Akun game & top-up',
  tags: ['Akun game', 'Top-up', 'Garansi'],
  palette: 'neon',
  typeface: 'heavy',
  vibe: 'dark',
  create({ title, description }): StoreSite {
    return {
      template: 'arena-akun',
      appearance: { typeface: 'heavy', spacing: 'compact', palette: 'neon', radius: 'sharp', motion: 'full' },
      announcement: { text: 'PROSES INSTAN 24 JAM · GARANSI AKUN AMAN 100%', tone: 'accent', buttonLabel: 'Cek stok', buttonLink: 'page:akun' },
      header: { brand: '', style: 'mark', links: true, sticky: true, buttonLabel: 'Beli akun', buttonLink: 'page:akun' },
      footer: { title: '', body: 'Akun game, top-up, dan item digital dengan proses cepat dan garansi jelas.', links: true, email: '', buttonLabel: '', buttonLink: '' },
      pages: [
        page('home', 'Beranda',
          section('hero', 'hero-arena', { eyebrow: 'Akun game & top-up', title, body: description, image: photo('1542751371-adc38448a05e', 1400), artwork: 'cards', layout: 'split', buttonLabel: 'Lihat stok akun', buttonLink: 'page:akun' }),
          section('stats', 'angka-arena', { tone: 'white', items: [
            { value: '4.9/5', label: 'Rating pembeli' }, { value: '12 rb+', label: 'Transaksi selesai' },
            { value: '±5 mnt', label: 'Rata-rata proses' }, { value: '100%', label: 'Garansi akun' },
          ] }),
          section('catalog', 'katalog-beranda', { title: 'Stok populer', body: 'Akun pilihan dan top-up terlaris minggu ini.', layout: 'grid', card: 'poster', columns: '3', search: false }),
          section('steps', 'cara-aman', { eyebrow: 'Cara beli', title: 'Tiga langkah, akun langsung aktif', body: 'Tanpa ribet, semua dipandu dari halaman produk.', items: [
            { title: 'Pilih akun atau nominal', body: 'Cek detail rank, skin, dan bonus di halaman produk.' },
            { title: 'Selesaikan pembayaran', body: 'Ikuti instruksi di halaman produk, lalu konfirmasi.' },
            { title: 'Terima data akun', body: 'Detail login dan panduan ganti kata sandi dikirim setelah pembayaran terverifikasi.' },
          ] }),
          section('perks', 'kenapa-arena', { eyebrow: 'Kenapa aman', title: 'Main tanpa was-was', body: '', items: [
            { title: 'Garansi akun', body: 'Bila data tidak sesuai deskripsi, kami bantu proses ulang atau refund.' },
            { title: 'Data login lengkap', body: 'Email, kata sandi, dan panduan pengamanan diserahkan sejak awal.' },
            { title: 'Stok diverifikasi', body: 'Setiap akun dicek ulang sebelum ditampilkan di etalase.' },
          ] }),
          section('testimonials', 'kata-player', { eyebrow: 'Kata pembeli', title: 'Ribuan transaksi, cerita yang sama', items: [
            { quote: 'Prosesnya cepat, data akun langsung dikirim dan sesuai deskripsi.', name: 'Rizky A.', role: 'Pemain ranked' },
            { quote: 'Sempat ragu beli akun pertama, ternyata dibantu sampai bisa login.', name: 'Dewi N.', role: 'Pembeli pertama' },
          ] }),
          section('feature', 'sorotan-arena', { eyebrow: 'Garansi', title: 'Akun tidak sesuai? Kami ganti atau refund', body: 'Klaim garansi cukup dengan nomor pesanan dan tangkapan layar kendala.', tone: 'blue', layout: 'row', buttonLabel: 'Baca garansi', buttonLink: 'page:garansi' }),
          section('faq', 'faq-akun', { question: 'Apakah akun aman setelah dibeli?', answer: 'Kami menyerahkan email dan kata sandi penuh, lalu kamu dapat mengganti data pengamanan sesuai panduan yang disertakan.' }),
          section('faq', 'faq-garansi', { question: 'Bagaimana klaim garansi?', answer: 'Hubungi kontak di halaman bantuan dengan menyertakan nomor pesanan dan tangkapan layar kendala. Klaim diproses pada hari yang sama.' })),
        page('akun', 'Stok akun',
          section('catalog', 'katalog-akun', { title: 'Semua akun & top-up', body: 'Saring akun game, top-up, atau item digital.', layout: 'grid', card: 'poster', columns: '3', search: true, sort: true, filters: true })),
        page('garansi', 'Garansi',
          section('text', 'garansi-teks', { title: 'Garansi & keamanan', body: 'Setiap akun diperiksa sebelum dijual: rank, skin, dan status pengamanan dicatat di halaman produk.\n\nGaransi berlaku 3 x 24 jam sejak data akun diterima. Jika data tidak sesuai deskripsi, kami mengganti akun setara atau mengembalikan dana sesuai ketentuan.', tone: 'white' }),
          section('steps', 'alur-garansi', { style: 'timeline', eyebrow: 'Alur klaim', title: 'Cara klaim garansi', body: 'Pastikan kamu menyimpan nomor pesanan dan tangkapan layar kendala.', items: [
            { title: 'Hubungi kami', body: 'Kirim nomor pesanan, nama produk, dan tangkapan layar kendala.' },
            { title: 'Pemeriksaan', body: 'Tim memeriksa riwayat akun dan mencocokkan dengan deskripsi produk.' },
            { title: 'Penggantian atau refund', body: 'Kami kirim akun pengganti setara atau proses pengembalian dana.' },
          ] })),
        page('bantuan', 'Bantuan',
          section('faq', 'faq-bayar', { question: 'Bagaimana cara membayar?', answer: 'Ikuti tombol di halaman produk. Setelah pembayaran terkonfirmasi, data akun atau kode top-up dikirim ke kontak yang kamu cantumkan.' }),
          section('faq', 'faq-proses', { question: 'Berapa lama proses pengiriman?', answer: 'Rata-rata selesai dalam lima menit pada jam operasional. Produk dengan catatan khusus bisa memerlukan waktu lebih lama.' }),
          section('faq', 'faq-tukar', { question: 'Apakah akun bisa ditukar?', answer: 'Penukaran hanya berlaku bila data akun tidak sesuai deskripsi dan diajukan dalam masa garansi.' }),
          section('contact', 'kontak-arena', { title: 'Butuh bantuan cepat?', body: 'Balas cepat setiap hari pukul 08.00–22.00 WIB. Sertakan nomor pesanan agar kami bisa langsung memeriksa.' })),
      ],
    };
  },
  demo(): ModularStorefront {
    const site = arenaAkun.create({
      title: 'Akun game siap pakai, proses kilat, garansi jelas.',
      description: 'Pilih akun dengan rank dan skin yang sudah dicek, atau isi ulang saldo game favoritmu tanpa menunggu lama.',
    });
    site.header.brand = 'Arena Akun';
    site.footer = { title: 'Arena Akun', body: 'Akun game, top-up, dan item digital dengan proses cepat.', links: true, email: '', buttonLabel: 'Lihat garansi', buttonLink: 'page:garansi' };
    return {
      slug: 'arena-akun', name: 'Arena Akun', config: { schemaVersion: 2, theme: { accent: 'violet' }, site },
      offers: [
        { slug: 'akun-arena-legenda', name: 'Akun Arena Legenda · Mythic', description: 'Rank Mythic dengan 120+ skin, hero lengkap, dan email penuh yang bisa diganti.', type: 'DIGITAL', priceIdr: 450000 },
        { slug: 'akun-petualangan-lv55', name: 'Akun Petualangan Lv 55', description: 'Akun RPG petualangan level 55 dengan karakter langka dan area terbuka lengkap.', type: 'DIGITAL', priceIdr: 285000 },
        { slug: 'top-up-500-kristal', name: 'Top Up 500 Kristal', description: 'Isi ulang 500 kristal untuk akun game favoritmu, diproses otomatis.', type: 'DIGITAL', priceIdr: 65000 },
      ],
    };
  },
};

const rakBuku: Template = {
  id: 'rak-buku',
  name: 'Rak Buku',
  tagline: 'Toko ebook bergaya buku: sampul poster, serif hangat, dan rak pilihan editor.',
  description: 'Hero dengan tumpukan sampul, katalog sampul poster bergaya buku, kata pembaca, serta halaman tentang dan tanya jawab. Pas untuk toko ebook, novel digital, atau bacaan independen.',
  category: 'Ebook & bacaan',
  tags: ['Ebook', 'Novel', 'Bacaan'],
  palette: 'rose',
  typeface: 'editorial',
  vibe: 'warm',
  create({ title, description }): StoreSite {
    return {
      template: 'rak-buku',
      appearance: { typeface: 'editorial', spacing: 'relaxed', palette: 'rose', radius: 'soft', motion: 'full' },
      header: { brand: '', style: 'text', links: true, sticky: false, buttonLabel: 'Lihat rak', buttonLink: 'page:katalog' },
      footer: { title: '', body: 'Ebook dan bacaan digital pilihan untuk pembaca yang menghargai cerita.', links: true, email: '', buttonLabel: '', buttonLink: '' },
      pages: [
        page('home', 'Beranda',
          section('hero', 'hero-rak', { eyebrow: 'Toko ebook independen', title, body: description, image: photo('1516979187457-637abb4f9353', 1400), artwork: 'photo', layout: 'split', buttonLabel: 'Jelajahi rak', buttonLink: 'page:katalog' }),
          section('catalog', 'katalog-beranda', { title: 'Rak pilihan editor', body: 'Buku digital yang paling sering dibaca ulang pembaca kami.', layout: 'grid', card: 'poster', columns: '3', search: false }),
          section('perks', 'kenapa-baca', { eyebrow: 'Membaca dengan tenang', title: 'Dibuat untuk pembaca digital', body: '', items: [
            { title: 'Langsung bisa dibaca', body: 'Unduh EPUB atau PDF setelah pemesanan dikonfirmasi.' },
            { title: 'Tata letak nyaman', body: 'Ukuran huruf dan margin dirapikan untuk ponsel maupun tablet.' },
            { title: 'Pembaruan edisi', body: 'Perbaikan ejaan dan edisi revisi dikirim tanpa biaya tambahan.' },
          ] }),
          section('testimonials', 'kata-pembaca', { eyebrow: 'Kata pembaca', title: 'Cerita yang tinggal setelah halaman terakhir', items: [
            { quote: 'Novel pendeknya menghangatkan malam Minggu saya. Bahasanya sederhana tapi kuat.', name: 'Maya R.', role: 'Pembaca setia' },
            { quote: 'Ebook produktivitasnya ringkas, tips-nya langsung bisa dipraktikkan besok pagi.', name: 'Andi S.', role: 'Pekerja lepas' },
          ] }),
          section('feature', 'sorotan-buku', { eyebrow: 'Paket hemat', title: 'Ambil tiga buku sekaligus dan hemat 30%', body: 'Paket produktivitas berisi tiga ebook pilihan yang saling melengkapi.', tone: 'blue', layout: 'center', buttonLabel: 'Lihat paket', buttonLink: 'page:katalog' })),
        page('katalog', 'Katalog',
          section('catalog', 'katalog-utama', { title: 'Semua buku digital', body: 'Cari judul atau saring jenis bacaan favoritmu.', layout: 'grid', card: 'poster', columns: '3', search: true, sort: true, filters: true })),
        page('tentang', 'Tentang',
          section('text', 'tentang-rak', { title: 'Tentang Rak Buku', body: 'Rak Buku adalah etalase kecil untuk ebook dan novel pendek yang dikurasi satu per satu.\n\nKami memilih naskah yang selesai dibaca dalam sekali duduk, lalu merapikannya untuk layar ponsel, tablet, dan pembaca ebook.', tone: 'white' }),
          section('steps', 'cara-membaca', { style: 'compact', eyebrow: 'Cara membaca', title: 'Dari rak ke perangkatmu dalam tiga langkah', body: '', items: [
            { title: 'Pilih buku', body: 'Buka halaman produk untuk membaca ringkasan dan format berkasnya.' },
            { title: 'Selesaikan pemesanan', body: 'Tautan unduhan tersedia setelah pemesanan dikonfirmasi.' },
            { title: 'Kirim ke perangkat', body: 'Buka EPUB atau PDF di ponsel, tablet, atau pembaca ebook favoritmu.' },
          ] })),
        page('tanya-jawab', 'Tanya jawab',
          section('faq', 'faq-format', { question: 'Format apa yang saya terima?', answer: 'Setiap judul tersedia dalam EPUB dan PDF. Tautan unduhan ada di halaman penawaran setelah pemesanan dikonfirmasi.' }),
          section('faq', 'faq-pembaruan', { question: 'Apakah edisi revisi dikenakan biaya?', answer: 'Tidak. Pembaruan edisi untuk judul yang sama bisa diunduh ulang tanpa biaya tambahan.' }),
          section('faq', 'faq-cetak', { question: 'Apakah buku tersedia versi cetak?', answer: 'Saat ini semua judul hanya tersedia dalam format digital agar bisa dibaca di semua perangkat.' }),
          section('contact', 'kontak-rak', { title: 'Usul judul atau tanya edisi?', body: 'Kami senang mendengar dari pembaca. Kirim pesan singkat lewat email di bawah.' })),
      ],
    };
  },
  demo(): ModularStorefront {
    const site = rakBuku.create({
      title: 'Buku digital yang enak dibaca di ponsel maupun kertas.',
      description: 'Ebook dan novel pendek pilihan editor, ditata rapi untuk pembaca yang ingin cerita tanpa distraksi.',
    });
    site.header.brand = 'Rak Buku';
    site.footer = { title: 'Rak Buku', body: 'Ebook dan bacaan digital pilihan untuk pembaca yang menghargai cerita.', links: true, email: '', buttonLabel: 'Tentang rak', buttonLink: 'page:tentang' };
    return {
      slug: 'rak-buku', name: 'Rak Buku', config: { schemaVersion: 2, theme: { accent: 'violet' }, site },
      offers: [
        { slug: 'ebook-kebiasaan-menulis', name: 'Ebook Membangun Kebiasaan Menulis', description: 'Panduan 21 hari untuk menulis setiap hari tanpa menunggu inspirasi.', type: 'DIGITAL', priceIdr: 79000 },
        { slug: 'novel-kota-hujan', name: 'Novel Pendek: Kota Hujan', description: 'Cerita tentang pulang, kenangan, dan hujan yang tak pernah salah waktu.', type: 'DIGITAL', priceIdr: 55000 },
        { slug: 'paket-produktivitas', name: 'Paket Tiga Ebook Produktivitas', description: 'Tiga ebook pilihan tentang fokus, ritme kerja, dan kebiasaan membaca.', type: 'DIGITAL', priceIdr: 149000 },
      ],
    };
  },
};

const kanvasTemplat: Template = {
  id: 'kanvas-templat',
  name: 'Kanvas',
  tagline: 'Toko template desain ceria dengan katalog bento dan galeri cuplikan.',
  description: 'Palet lavender-koral, katalog bento dengan kartu poster, galeri bingkai untuk melihat isi paket, dan blok langkah pakai. Pas untuk template presentasi, feed media sosial, dan kit desain siap edit.',
  category: 'Template desain',
  tags: ['Template', 'Presentasi', 'Sosial media'],
  palette: 'lilac',
  typeface: 'modern',
  vibe: 'cool',
  create({ title, description }): StoreSite {
    return {
      template: 'kanvas-templat',
      appearance: { typeface: 'modern', spacing: 'relaxed', palette: 'lilac', radius: 'round', motion: 'full' },
      announcement: { text: 'Paket baru: 40 template presentasi siap pakai.', tone: 'soft', buttonLabel: 'Lihat paket', buttonLink: 'page:template' },
      header: { brand: '', style: 'mark', links: true, sticky: true, buttonLabel: 'Pilih template', buttonLink: 'page:template' },
      footer: { title: '', body: 'Template desain siap edit untuk kreator, tim, dan pemilik usaha kecil.', links: true, email: '', buttonLabel: '', buttonLink: '' },
      pages: [
        page('home', 'Beranda',
          section('hero', 'hero-kanvas', { eyebrow: 'Template desain siap edit', title, body: description, image: photo('1561070791-2526d30994b5', 1400), artwork: 'bento', layout: 'split', buttonLabel: 'Jelajahi template', buttonLink: 'page:template' }),
          section('catalog', 'katalog-beranda', { title: 'Paket terlaris', body: 'Tinggal ganti teks dan warna, langsung siap dibagikan.', layout: 'bento', card: 'poster', columns: '3', search: false }),
          section('gallery', 'cuplikan-template', { style: 'frames', eyebrow: 'Cuplikan', title: 'Lihat isi paketnya', body: 'Contoh halaman dan slide yang ada di dalam template.', items: [
            { title: 'Slide pembuka', caption: 'Judul besar dengan ruang foto', image: photo('1542744173-8e7e53415bb0', 900) },
            { title: 'Halaman data', caption: 'Grafik dan tabel yang rapi', image: photo('1551650975-87deedd944c3', 900) },
            { title: 'Penutup', caption: 'Ajakan bertindak yang jelas', image: photo('1541462608143-67571c6738dd', 900) },
            { title: 'Feed carousel', caption: 'Rasio 4:5 untuk media sosial', image: photo('1518609878373-06d740f60d8b', 900) },
          ] }),
          section('perks', 'alasan-kanvas', { eyebrow: 'Kenapa Kanvas', title: 'Dirancang untuk kreator sibuk', body: '', items: [
            { title: 'Siap edit', body: 'Kompatibel dengan alat desain populer dan aplikasi presentasi.' },
            { title: 'Palet konsisten', body: 'Warna dan tipografi sudah dipadukan di setiap halaman.' },
            { title: 'Panduan singkat', body: 'Ikuti langkah penggunaan lewat video lima menit.' },
          ] }),
          section('steps', 'cara-pakai', { style: 'compact', eyebrow: 'Cara pakai', title: 'Tiga langkah, template siap tayang', body: '', items: [
            { title: 'Pilih paket template', body: 'Unduh berkas setelah pemesanan terkonfirmasi.' },
            { title: 'Ganti teks dan warna', body: 'Ikuti palet yang tersedia, lalu masukkan logo dan foto merekmu.' },
            { title: 'Ekspor dan bagikan', body: 'Simpan sebagai PDF atau gambar, lalu unggah ke kanal pilihanmu.' },
          ] }),
          section('feature', 'bantuan-kanvas', { eyebrow: 'Butuh versi khusus?', title: 'Kami bisa menyesuaikan template dengan warna merekmu', body: 'Kirim contoh warna dan logo, kami sesuaikan dalam dua hari kerja.', tone: 'blue', layout: 'center', buttonLabel: 'Konsultasi dulu', buttonLink: 'page:bantuan' })),
        page('template', 'Template',
          section('catalog', 'katalog-template', { title: 'Semua template', body: 'Saring berdasarkan jenis atau cari nama paketnya.', layout: 'bento', card: 'poster', columns: '3', search: true, sort: true, filters: true })),
        page('faq', 'FAQ',
          section('faq', 'faq-aplikasi', { question: 'Aplikasi apa yang didukung?', answer: 'Setiap paket mencantumkan aplikasi yang didukung di halaman produk, misalnya aplikasi presentasi, alat desain populer, atau Notion.' }),
          section('faq', 'faq-edit', { question: 'Apakah saya perlu keahlian desain?', answer: 'Tidak. Semua teks, warna, dan foto bisa diganti tanpa alat khusus. Panduan singkat disertakan di setiap paket.' }),
          section('faq', 'faq-merek', { question: 'Boleh dipakai untuk klien?', answer: 'Boleh untuk satu klien per pembelian. Untuk dipakai ulang di banyak klien, pilih lisensi studio di halaman bantuan.' })),
        page('bantuan', 'Bantuan',
          section('contact', 'kontak-kanvas', { title: 'Ceritakan proyekmu', body: 'Kami membalas di hari kerja untuk pertanyaan paket, lisensi, atau permintaan penyesuaian warna.' })),
      ],
    };
  },
  demo(): ModularStorefront {
    const site = kanvasTemplat.create({
      title: 'Template desain yang bikin karyamu terlihat rapi dalam hitungan menit.',
      description: 'Paket presentasi, feed media sosial, dan dasbor siap edit dengan palet warna yang sudah dipadukan.',
    });
    site.header.brand = 'Kanvas';
    site.footer = { title: 'Kanvas', body: 'Template desain siap edit untuk kreator dan tim kecil.', links: true, email: '', buttonLabel: 'Lihat FAQ', buttonLink: 'page:faq' };
    return {
      slug: 'kanvas-templat', name: 'Kanvas', config: { schemaVersion: 2, theme: { accent: 'violet' }, site },
      offers: [
        { slug: 'template-presentasi-pitch', name: 'Paket Template Presentasi Pitch', description: 'Empat puluh slide presentasi untuk menawarkan ide, produk, atau jasa dengan percaya diri.', type: 'DIGITAL', priceIdr: 149000 },
        { slug: 'template-feed-instagram', name: 'Template Feed Instagram Estetik', description: 'Enam puluh tata letak feed dan story dengan palet hangat yang mudah diganti.', type: 'DIGITAL', priceIdr: 89000 },
        { slug: 'kit-notion-kreator', name: 'Kit Template Notion Kreator', description: 'Dasbor perencanaan konten, portofolio, dan pelacakan klien di Notion.', type: 'DIGITAL', priceIdr: 99000 },
      ],
    };
  },
};

const notionRapi: Template = {
  id: 'notion-rapi',
  name: 'Rapi',
  tagline: 'Toko template Notion dan planner digital dengan mockup jendela aplikasi.',
  description: 'Palet mint yang tenang, hero dengan mockup jendela aplikasi, galeri strip untuk isi planner, dan blok keunggulan bergaya daftar centang. Pas untuk template Notion, planner, dan dasbor produktivitas.',
  category: 'Template Notion & planner',
  tags: ['Notion', 'Planner', 'Produktivitas'],
  palette: 'mint',
  typeface: 'soft',
  vibe: 'light',
  create({ title, description }): StoreSite {
    return {
      template: 'notion-rapi',
      appearance: { typeface: 'soft', spacing: 'compact', palette: 'mint', radius: 'round', motion: 'subtle' },
      header: { brand: '', style: 'mark', links: true, sticky: false, buttonLabel: 'Lihat template', buttonLink: 'page:katalog' },
      footer: { title: '', body: 'Template Notion dan planner digital untuk kerja yang lebih ringan.', links: true, email: '', buttonLabel: '', buttonLink: '' },
      pages: [
        page('home', 'Beranda',
          section('hero', 'hero-rapi', { eyebrow: 'Template Notion & planner digital', title, body: description, image: photo('1506784365847-bbad939e9335', 1400), artwork: 'window', layout: 'split', buttonLabel: 'Buka katalog', buttonLink: 'page:katalog' }),
          section('catalog', 'katalog-beranda', { title: 'Planner favorit', body: 'Dasbor siap pakai untuk merapikan kerja dan hidup sehari-hari.', layout: 'grid', card: 'cover', columns: '3', search: false }),
          section('gallery', 'isi-planner', { style: 'strip', eyebrow: 'Isi planner', title: 'Semua yang kamu butuhkan ada di satu dasbor', body: '', items: [
            { title: 'Dasbor utama', caption: 'Ringkasan hari ini dan target pekan', image: photo('1499750310107-5fef28a66643', 900) },
            { title: 'Pelacak kebiasaan', caption: 'Checklist harian dan tren mingguan', image: photo('1506784365847-bbad939e9335', 900) },
            { title: 'Catatan rapat', caption: 'Template notulen dengan aksi lanjutan', image: photo('1517842645767-c639042777db', 900) },
          ] }),
          section('perks', 'kenapa-rapi', { style: 'list', columns: '2', eyebrow: 'Kenapa Rapi', title: 'Sekali pasang, langsung terpakai', body: '' }),
          section('steps', 'cara-pasang', { style: 'compact', eyebrow: 'Cara pasang', title: 'Tiga langkah mulai rapi', body: '', items: [
            { title: 'Buka tautan template', body: 'Klik tautan yang dikirim setelah pembayaran terkonfirmasi.' },
            { title: 'Duplikat ke Notion', body: 'Tekan tombol duplikat, lalu pilih ruang kerja tujuanmu.' },
            { title: 'Sesuaikan halaman', body: 'Ganti nama, ikon, dan properti sesuai kebutuhanmu.' },
          ] }),
          section('faq', 'faq-notion', { question: 'Apakah perlu akun Notion berbayar?', answer: 'Tidak. Semua template bisa dipakai di akun Notion gratis. Beberapa fitur tim opsional bisa disesuaikan.' }),
          section('faq', 'faq-update', { question: 'Apakah template mendapat pembaruan?', answer: 'Ya. Perbaikan struktur dan tambahan halaman dikirim ke pembeli yang sama tanpa biaya tambahan.' }),
          section('feature', 'sorotan-rapi', { eyebrow: 'Cocok untuk', title: 'Freelancer, mahasiswa, dan tim kecil', body: 'Gunakan apa adanya atau duplikat halaman untuk kebutuhanmu.', tone: 'lime', layout: 'center', buttonLabel: 'Lihat FAQ', buttonLink: 'page:faq' })),
        page('katalog', 'Katalog',
          section('catalog', 'katalog-utama', { title: 'Semua template', body: 'Cari atau urutkan sesuai kebutuhan.', layout: 'grid', card: 'cover', columns: '3', search: true, sort: true, filters: true })),
        page('faq', 'FAQ',
          section('faq', 'faq-duplikat', { question: 'Bagaimana cara memakai template?', answer: 'Buka tautan template setelah pembelian, lalu klik duplikat ke ruang kerja Notion-mu. Panduan langkah demi langkah disertakan.' }),
          section('faq', 'faq-hp', { question: 'Apakah bisa dibuka di ponsel?', answer: 'Bisa. Tata letak dirancang tetap nyaman dibaca di aplikasi Notion ponsel.' }),
          section('faq', 'faq-tim', { question: 'Bisa dipakai untuk tim?', answer: 'Bisa. Untuk pemakaian bersama tim, pilih lisensi tim yang tersedia di halaman kontak.' })),
        page('kontak', 'Kontak',
          section('contact', 'kontak-rapi', { title: 'Minta rekomendasi template', body: 'Ceritakan rutinitasmu, kami bantu pilih planner yang paling pas.' })),
      ],
    };
  },
  demo(): ModularStorefront {
    const site = notionRapi.create({
      title: 'Rapikan hari-harimu dengan template Notion yang langsung bisa dipakai.',
      description: 'Planner, dasbor freelancer, dan paket mahasiswa dengan struktur rapi dan panduan pemasangan singkat.',
    });
    site.header.brand = 'Rapi';
    site.footer = { title: 'Rapi', body: 'Template Notion dan planner digital untuk kerja yang lebih ringan.', links: true, email: '', buttonLabel: 'Tanya dulu', buttonLink: 'page:kontak' };
    return {
      slug: 'notion-rapi', name: 'Rapi', config: { schemaVersion: 2, theme: { accent: 'violet' }, site },
      offers: [
        { slug: 'planner-harian-notion', name: 'Planner Harian Notion', description: 'Dasbor harian lengkap dengan target, jurnal, dan pelacak kebiasaan.', type: 'DIGITAL', priceIdr: 49000 },
        { slug: 'dasbor-freelancer', name: 'Dasbor Freelancer Notion', description: 'Kelola proyek, klien, invoice, dan portofolio dari satu halaman.', type: 'DIGITAL', priceIdr: 79000 },
        { slug: 'paket-mahasiswa', name: 'Paket Mahasiswa Teratur', description: 'Template catatan kuliah, jadwal ujian, dan perencana tugas akhir.', type: 'DIGITAL', priceIdr: 45000 },
      ],
    };
  },
};

const hurufSupply: Template = {
  id: 'huruf-supply',
  name: 'Huruf Supply',
  tagline: 'Toko font dan ikon bergaya Swiss: monokrom, tegas, dan penuh spesimen.',
  description: 'Hero banner dengan tipografi besar, deretan angka, katalog daftar bergaya spesimen, dan galeri bingkai untuk melihat bentuk huruf sebelum membeli. Pas untuk penjualan font, ikon, dan aset desain bergaya minimal.',
  category: 'Font & ikon',
  tags: ['Font', 'Ikon', 'Lisensi'],
  palette: 'noir',
  typeface: 'tech',
  vibe: 'bold',
  create({ title, description }): StoreSite {
    return {
      template: 'huruf-supply',
      appearance: { typeface: 'tech', spacing: 'compact', palette: 'noir', radius: 'sharp', motion: 'subtle' },
      header: { brand: '', style: 'text', links: true, sticky: true, buttonLabel: 'Beli lisensi', buttonLink: 'page:katalog' },
      footer: { title: '', body: 'Font dan pustaka ikon independen dengan lisensi yang jelas.', links: true, email: '', buttonLabel: '', buttonLink: '' },
      pages: [
        page('home', 'Beranda',
          section('hero', 'hero-huruf', { eyebrow: 'Font & ikon independen', title, body: description, image: photo('1541462608143-67571c6738dd', 1400), artwork: 'words', layout: 'banner', buttonLabel: 'Lihat spesimen', buttonLink: 'page:katalog' }),
          section('stats', 'angka-huruf', { tone: 'white', items: [
            { value: '28', label: 'Keluarga font' }, { value: '1.400+', label: 'Ikon vektor' },
            { value: '6', label: 'Lisensi komersial' }, { value: '200+', label: 'Studio memakai' },
          ] }),
          section('catalog', 'katalog-beranda', { title: 'Rilisan unggulan', body: 'Huruf dan pustaka ikon dengan lisensi jelas.', layout: 'list', card: 'minimal', search: false }),
          section('gallery', 'spesimen', { style: 'frames', eyebrow: 'Spesimen', title: 'Lihat bentuknya sebelum membeli', body: '', items: [
            { title: 'Grotesk 01', caption: 'Netral, tegas, sembilan bobot', image: photo('1558655146-9f40138edfeb', 900) },
            { title: 'Mono 02', caption: 'Untuk kode dan label teknis', image: photo('1555066931-4365d14bab8c', 900) },
            { title: 'Ikon Garis', caption: '1.400+ ikon konsisten', image: photo('1586717791821-3f44a563fa4c', 900) },
          ] }),
          section('perks', 'lisensi-huruf', { style: 'list', columns: '2', eyebrow: 'Lisensi', title: 'Pakai untuk klien tanpa ribet', body: '' }),
          section('feature', 'sorotan-huruf', { eyebrow: 'Paket studio', title: 'Butuh lisensi untuk tim dan aplikasi?', body: 'Tersedia lisensi extended untuk produk digital dan aplikasi.', tone: 'blue', layout: 'row', buttonLabel: 'Tanya lisensi', buttonLink: 'page:lisensi' }),
          section('faq', 'faq-format', { question: 'Format file apa yang saya terima?', answer: 'Font tersedia dalam berkas desktop dan web, sedangkan pustaka ikon dikirim dalam SVG serta berkas desain vektor.' }),
          section('faq', 'faq-tim', { question: 'Bisa dipakai untuk tim?', answer: 'Lisensi standar berlaku untuk satu kreator. Untuk tim, studio, atau aplikasi, gunakan lisensi extended.' })),
        page('katalog', 'Katalog',
          section('catalog', 'katalog-utama', { title: 'Semua font & ikon', body: 'Cari nama keluarga atau saring jenisnya.', layout: 'list', card: 'minimal', search: true, sort: true, filters: true })),
        page('lisensi', 'Lisensi',
          section('text', 'lisensi-teks', { title: 'Lisensi pemakaian', body: 'Lisensi standar berlaku untuk satu kreator: merek pribadi, materi promosi, dan pekerjaan klien.\n\nLisensi extended mencakup aplikasi, situs, dan produk berbayar. Menjual ulang berkas aslinya tidak diperbolehkan.', tone: 'white' }),
          section('faq', 'faq-lisensi-aplikasi', { question: 'Apakah lisensi mencakup aplikasi?', answer: 'Lisensi extended mencakup aplikasi, situs, dan produk berbayar. Lisensi standar untuk merek dan materi promosi.' })),
        quiet(page('kontak', 'Kontak',
          section('contact', 'kontak-huruf', { title: 'Tanya spesimen atau lisensi', body: 'Kirim pesan singkat, kami balas di hari kerja.' }))),
      ],
    };
  },
  demo(): ModularStorefront {
    const site = hurufSupply.create({
      title: 'Huruf yang tegas dan ikon yang konsisten untuk karyamu.',
      description: 'Keluarga font dan pustaka ikon buatan desainer independen, siap dipakai untuk merek, antarmuka, dan materi cetak.',
    });
    site.header.brand = 'Huruf Supply';
    site.footer = { title: 'Huruf Supply', body: 'Font dan pustaka ikon independen dengan lisensi yang jelas.', links: true, email: '', buttonLabel: 'Tentang lisensi', buttonLink: 'page:lisensi' };
    return {
      slug: 'huruf-supply', name: 'Huruf Supply', config: { schemaVersion: 2, theme: { accent: 'violet' }, site },
      offers: [
        { slug: 'font-grotesk-01', name: 'Huruf Grotesk 01', description: 'Keluarga sans-serif netral dengan sembilan bobot dan huruf Latin lengkap.', type: 'DIGITAL', priceIdr: 349000 },
        { slug: 'pustaka-ikon-garis', name: 'Pustaka Ikon Garis', description: '1.400 ikon vektor konsisten dalam SVG dan berkas desain.', type: 'DIGITAL', priceIdr: 149000 },
        { slug: 'paket-font-mono', name: 'Paket Font Mono', description: 'Tiga huruf monospace untuk kode, label, dan antarmuka teknis.', type: 'DIGITAL', priceIdr: 229000 },
      ],
    };
  },
};

const grainPreset: Template = {
  id: 'grain-preset',
  name: 'Grain',
  tagline: 'Toko preset foto dan LUT sinematik bertema gelap hangat.',
  description: 'Hero minimal gelap dengan kartu bertumpuk, katalog kartu poster dua kolom, galeri tile untuk cuplikan sebelum-sesudah, dan deretan angka. Pas untuk preset Lightroom, LUT video, dan aset fotografi.',
  category: 'Preset foto & LUT',
  tags: ['Preset', 'Lightroom', 'Sinematik'],
  palette: 'ember',
  typeface: 'modern',
  vibe: 'dark',
  create({ title, description }): StoreSite {
    return {
      template: 'grain-preset',
      appearance: { typeface: 'modern', spacing: 'compact', palette: 'ember', radius: 'sharp', motion: 'full' },
      header: { brand: '', style: 'mark', links: true, sticky: false, buttonLabel: 'Ambil preset', buttonLink: 'page:katalog' },
      footer: { title: '', body: 'Preset foto dan LUT sinematik untuk warna yang konsisten di setiap karya.', links: true, email: '', buttonLabel: '', buttonLink: '' },
      pages: [
        page('home', 'Beranda',
          section('hero', 'hero-grain', { eyebrow: 'Preset & LUT sinematik', title, body: description, image: photo('1452587925148-ce544e77e70d', 1400), artwork: 'photo', layout: 'minimal', buttonLabel: 'Lihat katalog', buttonLink: 'page:katalog' }),
          section('catalog', 'katalog-beranda', { title: 'Preset pilihan', body: 'Satu klik untuk warna yang hangat dan konsisten.', layout: 'grid', card: 'poster', columns: '2', search: false }),
          section('gallery', 'cuplikan-grain', { style: 'tiles', eyebrow: 'Cuplikan', title: 'Sebelum dan sesudah dalam satu paket', body: 'Cocok untuk foto jalanan, potret, dan video pendek.', items: [
            { title: 'Kota Senja', caption: 'Oranye hangat dengan bayangan lembut', image: photo('1477959858617-67f85cf4f1df', 900) },
            { title: 'Potret Analog', caption: 'Kulit natural dengan grain halus', image: photo('1494790108377-be9c29b29330', 900) },
            { title: 'LUT Sinematik', caption: 'Kontras teal-oranye untuk video', image: photo('1485846234645-a62644f84728', 900) },
          ] }),
          section('stats', 'angka-grain', { tone: 'white', items: [
            { value: '12', label: 'LUT sinematik' }, { value: '4.9', label: 'Rating pembeli' },
            { value: '2.500+', label: 'Kreator memakai' }, { value: '1 klik', label: 'Impor ke aplikasi' },
          ] }),
          section('steps', 'cara-pasang', { style: 'compact', eyebrow: 'Cara pakai', title: 'Tiga langkah memasang preset', body: '', items: [
            { title: 'Unduh paket preset', body: 'Tautan unduhan tersedia di halaman produk setelah pemesanan.' },
            { title: 'Impor ke aplikasi', body: 'Ikuti panduan singkat untuk memasang preset atau LUT .cube.' },
            { title: 'Terapkan ke foto', body: 'Sesuaikan intensitas sesuai selera, lalu simpan sebagai favorit.' },
          ] }),
          section('feature', 'sorotan-grain', { eyebrow: 'Paket lengkap', title: 'Ambil semua preset dan LUT sekaligus', body: 'Hemat 35% dibanding membeli terpisah, termasuk panduan impor.', tone: 'lime', layout: 'center', buttonLabel: 'Buka katalog', buttonLink: 'page:katalog' })),
        page('katalog', 'Katalog',
          section('catalog', 'katalog-utama', { title: 'Semua preset & LUT', body: 'Cari atau urutkan sesuai gaya warnamu.', layout: 'grid', card: 'poster', columns: '2', search: true, sort: true, filters: true })),
        page('faq', 'FAQ',
          section('faq', 'faq-aplikasi', { question: 'Aplikasi apa yang didukung?', answer: 'Preset tersedia untuk aplikasi penyunting foto populer, sedangkan LUT dapat diimpor ke aplikasi video yang mendukung berkas .cube.' }),
          section('faq', 'faq-format', { question: 'Format file apa yang saya terima?', answer: 'Setiap paket berisi berkas preset, LUT .cube untuk video, dan panduan impor singkat dalam PDF.' }),
          section('faq', 'faq-pembaruan', { question: 'Apakah pembaruan dikenakan biaya?', answer: 'Pembaruan preset untuk paket yang sama gratis. Kamu bisa mengunduh ulang versi terbaru kapan saja.' })),
        quiet(page('kontak', 'Kontak',
          section('contact', 'kontak-grain', { title: 'Butuh preset khusus untuk brand?', body: 'Ceritakan gaya warna yang kamu inginkan, kami bantu susun paketnya.' }))),
      ],
    };
  },
  demo(): ModularStorefront {
    const site = grainPreset.create({
      title: 'Warna yang konsisten di setiap foto dan video, tanpa menebak-nebak.',
      description: 'Preset Lightroom dan LUT sinematik yang diuji di berbagai kondisi cahaya untuk foto jalanan, potret, dan video pendek.',
    });
    site.header.brand = 'Grain';
    site.footer = { title: 'Grain', body: 'Preset foto dan LUT sinematik untuk warna yang konsisten.', links: true, email: '', buttonLabel: 'Lihat FAQ', buttonLink: 'page:faq' };
    return {
      slug: 'grain-preset', name: 'Grain', config: { schemaVersion: 2, theme: { accent: 'violet' }, site },
      offers: [
        { slug: 'preset-kota-senja', name: 'Preset Lightroom Kota Senja', description: 'Dua belas preset hangat untuk foto jalanan dan arsitektur saat matahari turun.', type: 'DIGITAL', priceIdr: 69000 },
        { slug: 'paket-lut-sinematik', name: 'Paket LUT Sinematik 12', description: 'Dua belas LUT bergaya film untuk video pendek, reels, dan dokumenter.', type: 'DIGITAL', priceIdr: 99000 },
        { slug: 'preset-potret-analog', name: 'Preset Potret Analog', description: 'Delapan preset potret dengan grain halus dan warna kulit natural.', type: 'DIGITAL', priceIdr: 59000 },
        { slug: 'preset-makanan-hangat', name: 'Preset Makanan Hangat', description: 'Sepuluh preset untuk foto makanan dengan tone hangat dan kontras lembut.', type: 'DIGITAL', priceIdr: 49000 },
      ],
    };
  },
};

const toolboxLisensi: Template = {
  id: 'toolbox-lisensi',
  name: 'Toolbox',
  tagline: 'Toko lisensi software dan plugin indie bergaya teknis industrial.',
  description: 'Hero mockup jendela aplikasi, katalog daftar bergaya tiket lisensi, deretan angka versi, dan langkah aktivasi. Pas untuk software, plugin, CLI, dan tools berlangganan sekali beli.',
  category: 'Software & lisensi',
  tags: ['Software', 'Lisensi', 'Tools'],
  palette: 'slate',
  typeface: 'tech',
  vibe: 'cool',
  create({ title, description }): StoreSite {
    return {
      template: 'toolbox-lisensi',
      appearance: { typeface: 'tech', spacing: 'compact', palette: 'slate', radius: 'sharp', motion: 'subtle' },
      header: { brand: '', style: 'mark', links: true, sticky: true, buttonLabel: 'Lihat produk', buttonLink: 'page:produk' },
      footer: { title: '', body: 'Software dan plugin indie dengan lisensi sekali beli dan pembaruan rutin.', links: true, email: '', buttonLabel: '', buttonLink: '' },
      pages: [
        page('home', 'Beranda',
          section('hero', 'hero-toolbox', { eyebrow: 'Software & plugin indie', title, body: description, image: photo('1461749280684-dccba630e2f6', 1400), artwork: 'window', layout: 'split', buttonLabel: 'Jelajahi produk', buttonLink: 'page:produk' }),
          section('catalog', 'katalog-beranda', { title: 'Tools terlaris', body: 'Lisensi sekali beli, pembaruan rutin.', layout: 'list', card: 'ticket', search: false }),
          section('stats', 'angka-toolbox', { tone: 'blue', items: [
            { value: 'v3.4', label: 'Rilis terbaru' }, { value: '8.200+', label: 'Lisensi aktif' },
            { value: '99,9%', label: 'Uptime sinkronisasi' }, { value: '< 2 mnt', label: 'Waktu aktivasi' },
          ] }),
          section('steps', 'cara-aktivasi', { style: 'compact', eyebrow: 'Aktivasi', title: 'Tiga langkah aktivasi lisensi', body: '', items: [
            { title: 'Unduh pemasang', body: 'Pilih versi sesuai sistem operasi dari tautan di halaman produk.' },
            { title: 'Tempel kunci lisensi', body: 'Masukkan kunci lisensi saat aplikasi pertama kali dijalankan.' },
            { title: 'Sinkronkan pekerjaan', body: 'Hubungkan folder proyek dan biarkan alat merapikan berkas otomatis.' },
          ] }),
          section('feature', 'sorotan-toolbox', { eyebrow: 'Untuk tim', title: 'Butuh lisensi beberapa kursi?', body: 'Tersedia paket tim dengan faktur dan dukungan prioritas.', tone: 'blue', layout: 'row', buttonLabel: 'Lihat lisensi', buttonLink: 'page:lisensi' }),
          section('faq', 'faq-sistem', { question: 'Sistem operasi apa yang didukung?', answer: 'Semua alat berjalan di Windows, macOS, dan Linux. Kebutuhan versi minimum tercantum di halaman produk.' }),
          section('faq', 'faq-update', { question: 'Apakah pembaruan versi mayor dikenakan biaya?', answer: 'Pembaruan versi minor gratis. Versi mayor berikutnya ditawarkan dengan harga khusus pembeli lama.' })),
        page('produk', 'Produk',
          section('catalog', 'katalog-produk', { title: 'Semua tools', body: 'Saring berdasarkan jenis atau cari nama produk.', layout: 'list', card: 'ticket', search: true, sort: true, filters: true })),
        page('lisensi', 'Lisensi',
          section('text', 'lisensi-teks', { title: 'Cara kerja lisensi', body: 'Setiap pembelian menghasilkan kunci lisensi yang diikat ke akunmu. Kunci dapat diaktifkan di beberapa perangkat pribadi dan dikelola dari dasbor.\n\nLisensi tidak kedaluwarsa. Pembaruan dan dukungan berjalan selama produk dikembangkan.', tone: 'white' }),
          section('faq', 'faq-lisensi-perangkat', { question: 'Berapa perangkat yang didukung?', answer: 'Satu lisensi berlaku untuk dua perangkat pribadi dan satu cadangan. Paket tim menambah kursi sesuai jumlah anggota.' })),
        page('faq', 'FAQ',
          section('faq', 'faq-instalasi', { question: 'Bagaimana cara memasang alatnya?', answer: 'Unduh pemasang dari tautan di halaman produk, jalankan, lalu tempel kunci lisensi saat diminta.' }),
          section('faq', 'faq-refund', { question: 'Apakah ada garansi uang kembali?', answer: 'Jika alat tidak berjalan di sistem yang didukung dan tim kami tidak dapat memperbaikinya dalam tujuh hari, dana dikembalikan penuh.' }),
          section('contact', 'kontak-toolbox', { title: 'Laporkan bug atau tanya teknis', body: 'Sertakan versi alat dan sistem operasi agar kami cepat menelusuri.' })),
      ],
    };
  },
  demo(): ModularStorefront {
    const site = toolboxLisensi.create({
      title: 'Alat kecil yang menghemat berjam-jam kerja teknis.',
      description: 'CLI, plugin, dan skrip otomasi buatan indie developer untuk merapikan ekspor, backup, dan rilis proyek.',
    });
    site.header.brand = 'Toolbox';
    site.footer = { title: 'Toolbox', body: 'Software dan plugin indie dengan lisensi sekali beli.', links: true, email: '', buttonLabel: 'Baca lisensi', buttonLink: 'page:lisensi' };
    return {
      slug: 'toolbox-lisensi', name: 'Toolbox', config: { schemaVersion: 2, theme: { accent: 'violet' }, site },
      offers: [
        { slug: 'lisensi-cli-pro', name: 'Lisensi Toolbox CLI Pro', description: 'Alat baris perintah untuk mengotomasi ekspor, backup, dan laporan proyek.', type: 'DIGITAL', priceIdr: 249000 },
        { slug: 'plugin-ekspor-cepat', name: 'Plugin Ekspor Cepat', description: 'Plugin editor untuk ekspor aset otomatis dengan penamaan yang rapi.', type: 'DIGITAL', priceIdr: 79000 },
        { slug: 'paket-skrip-otomasi', name: 'Paket Skrip Otomasi', description: 'Dua belas skrip siap pakai untuk merapikan berkas dan jadwal rilis.', type: 'DIGITAL', priceIdr: 129000 },
      ],
    };
  },
};

const kodekVoucher: Template = {
  id: 'kodek-voucher',
  name: 'Kodek',
  tagline: 'Toko voucher dan top-up ceria: warna permen, katalog 4 kolom, dan panduan redeem.',
  description: 'Hero orbit yang playful, katalog empat kolom untuk nominal kecil, galeri contoh kode, serta halaman cara redeem bergaya linimasa. Pas untuk voucher, top-up game, saldo aplikasi, dan langganan digital.',
  category: 'Voucher & top-up',
  tags: ['Voucher', 'Top-up', 'Instan'],
  palette: 'candy',
  typeface: 'soft',
  vibe: 'warm',
  create({ title, description }): StoreSite {
    return {
      template: 'kodek-voucher',
      appearance: { typeface: 'soft', spacing: 'compact', palette: 'candy', radius: 'round', motion: 'full' },
      announcement: { text: 'Kode langsung dikirim setelah pembayaran. Tanpa antre!', tone: 'accent', buttonLabel: 'Cara redeem', buttonLink: 'page:cara-redeem' },
      header: { brand: '', style: 'mark', links: true, sticky: false, buttonLabel: 'Beli voucher', buttonLink: 'page:voucher' },
      footer: { title: '', body: 'Voucher, saldo game, dan langganan digital yang dikirim instan.', links: true, email: '', buttonLabel: '', buttonLink: '' },
      pages: [
        page('home', 'Beranda',
          section('hero', 'hero-kodek', { eyebrow: 'Voucher & top-up digital', title, body: description, image: photo('1549465220-1a8b9238cd48', 1400), artwork: 'orbit', layout: 'split', buttonLabel: 'Pilih voucher', buttonLink: 'page:voucher' }),
          section('catalog', 'katalog-beranda', { title: 'Paling sering dicari', body: 'Voucher, saldo game, dan langganan aplikasi.', layout: 'grid', card: 'cover', columns: '4', search: false }),
          section('perks', 'kenapa-kodek', { eyebrow: 'Kenapa Kodek', title: 'Semudah kirim pesan, secepat itu pula', body: '', items: [
            { title: 'Kirim instan', body: 'Kode dikirim ke kontak yang kamu cantumkan setelah pembayaran terkonfirmasi.' },
            { title: 'Harga transparan', body: 'Nominal dan masa berlaku tertulis jelas di setiap produk.' },
            { title: 'Bantuan redeem', body: 'Panduan langkah demi langkah tersedia untuk setiap jenis kode.' },
          ] }),
          section('gallery', 'contoh-kode', { style: 'tiles', eyebrow: 'Contoh produk', title: 'Tiga jenis kode yang bisa kamu beli', body: '', items: [
            { title: 'Voucher Belanja', caption: 'Kode unik 16 karakter untuk toko mitra', image: photo('1549465220-1a8b9238cd48', 900) },
            { title: 'Top Up Game', caption: 'Saldo masuk otomatis ke akunmu', image: photo('1580327344181-c1163234e5a0', 900) },
            { title: 'Langganan Aplikasi', caption: 'Aktif di akun aplikasi pilihanmu', image: photo('1542751110-97427bbecf20', 900) },
          ] }),
          section('testimonials', 'kata-pembeli', { eyebrow: 'Kata pembeli', title: 'Kode sampai, langsung dipakai', items: [
            { quote: 'Beli voucher buat kado, kodenya langsung masuk dan adik saya senang.', name: 'Citra L.', role: 'Pembeli voucher' },
            { quote: 'Top up koin tengah malam tetap diproses cepat. Recommended.', name: 'Bayu P.', role: 'Pemain kasual' },
          ] }),
          section('feature', 'sorotan-kodek', { eyebrow: 'Bingung redeem?', title: 'Ada panduan langkah demi langkah', body: 'Ikuti tiga langkah mudah di halaman cara redeem sebelum kode habis masa berlakunya.', tone: 'lime', layout: 'center', buttonLabel: 'Lihat cara redeem', buttonLink: 'page:cara-redeem' })),
        page('voucher', 'Voucher',
          section('catalog', 'katalog-voucher', { title: 'Semua voucher & top-up', body: 'Cari nominal atau saring jenisnya.', layout: 'grid', card: 'cover', columns: '4', search: true, sort: true, filters: true })),
        page('cara-redeem', 'Cara redeem',
          section('steps', 'langkah-redeem', { style: 'timeline', eyebrow: 'Cara redeem', title: 'Tiga langkah agar kode langsung aktif', body: '', items: [
            { title: 'Salin kode', body: 'Kode 16 karakter dikirim setelah pembayaran terkonfirmasi.' },
            { title: 'Buka menu redeem', body: 'Masuk ke aplikasi atau situs tujuan, lalu pilih menu tukar kode.' },
            { title: 'Tempel dan konfirmasi', body: 'Periksa nominal atau paket sebelum menekan tombol konfirmasi.' },
          ] }),
          section('text', 'catatan-redeem', { title: 'Kode hanya berlaku sekali', body: 'Setiap kode tidak dapat dipakai ulang atau diuangkan kembali. Simpan bukti pembelian sampai saldo atau langganan aktif, dan hubungi kami bila kode gagal ditukar.', tone: 'white' })),
        page('bantuan', 'Bantuan',
          section('faq', 'faq-kirim', { question: 'Berapa lama kode dikirim?', answer: 'Kode dikirim instan setelah pembayaran terkonfirmasi, biasanya kurang dari lima menit. Simpan halaman pesanan sampai kode diterima.' }),
          section('faq', 'faq-gagal', { question: 'Bagaimana jika kode gagal ditukar?', answer: 'Pastikan kode belum kedaluwarsa dan dimasukkan tanpa spasi. Jika masih gagal, kirim nomor pesanan dan tangkapan layar kepada kami untuk pengecekan.' }),
          section('faq', 'faq-kado', { question: 'Apakah bisa membeli untuk orang lain?', answer: 'Bisa. Cantumkan kontak penerima saat memesan, lalu teruskan kode yang kamu terima.' }),
          section('contact', 'kontak-kodek', { title: 'Kode bermasalah? Kirim pesan', body: 'Sertakan nomor pesanan dan tangkapan layar kendala agar kami bisa cepat memeriksa.' })),
      ],
    };
  },
  demo(): ModularStorefront {
    const site = kodekVoucher.create({
      title: 'Voucher, saldo game, dan langganan aplikasi yang dikirim secepat kilat.',
      description: 'Pilih nominalnya, selesaikan pembayaran, dan kode langsung meluncur ke kontakmu. Semua produk dilengkapi panduan redeem.',
    });
    site.header.brand = 'Kodek';
    site.footer = { title: 'Kodek', body: 'Voucher, saldo game, dan langganan digital yang dikirim instan.', links: true, email: '', buttonLabel: 'Panduan redeem', buttonLink: 'page:cara-redeem' };
    return {
      slug: 'kodek-voucher', name: 'Kodek', config: { schemaVersion: 2, theme: { accent: 'violet' }, site },
      offers: [
        { slug: 'voucher-belanja-100k', name: 'Voucher Belanja Digital 100K', description: 'Saldo voucher untuk berbelanja di toko digital mitra, berlaku 12 bulan.', type: 'DIGITAL', priceIdr: 97000 },
        { slug: 'top-up-500-koin', name: 'Top Up 500 Koin', description: 'Saldo koin untuk game atau aplikasi favorit, masuk otomatis.', type: 'DIGITAL', priceIdr: 65000 },
        { slug: 'langganan-aplikasi-1-tahun', name: 'Langganan Aplikasi 1 Tahun', description: 'Aktivasi 12 bulan untuk paket premium aplikasi produktivitas.', type: 'DIGITAL', priceIdr: 149000 },
        { slug: 'voucher-domain-hosting', name: 'Voucher Domain & Hosting 1 Tahun', description: 'Kode aktivasi domain dan hosting satu tahun untuk situs portofolio atau toko kecil.', type: 'DIGITAL', priceIdr: 185000 },
      ],
    };
  },
};

const promptLab: Template = {
  id: 'prompt-lab',
  name: 'Prompt Lab',
  tagline: 'Toko paket prompt AI bergaya biru listrik dengan galeri contoh dan panduan.',
  description: 'Hero dengan mockup jendela prompt, katalog biru kobalt, galeri bingkai berisi struktur prompt, serta blok keunggulan dan langkah pakai. Pas untuk paket prompt AI, otomasi, dan template kerja berbasis asisten.',
  category: 'AI & prompt',
  tags: ['Prompt AI', 'Template', 'Efisiensi'],
  palette: 'cobalt',
  typeface: 'modern',
  vibe: 'cool',
  create({ title, description }): StoreSite {
    return {
      template: 'prompt-lab',
      appearance: { typeface: 'modern', spacing: 'compact', palette: 'cobalt', radius: 'soft', motion: 'full' },
      announcement: { text: 'Paket baru: 50 prompt riset kompetitor.', tone: 'soft', buttonLabel: 'Lihat katalog', buttonLink: 'page:katalog' },
      header: { brand: '', style: 'mark', links: true, sticky: true, buttonLabel: 'Ambil prompt', buttonLink: 'page:katalog' },
      footer: { title: '', body: 'Paket prompt dan alur AI siap pakai untuk pekerjaan yang lebih cepat.', links: true, email: '', buttonLabel: '', buttonLink: '' },
      pages: [
        page('home', 'Beranda',
          section('hero', 'hero-prompt', { eyebrow: 'Paket prompt & alur AI', title, body: description, image: photo('1677442136019-21780ecad995', 1400), artwork: 'window', layout: 'split', buttonLabel: 'Lihat katalog', buttonLink: 'page:katalog' }),
          section('catalog', 'katalog-beranda', { title: 'Paket favorit', body: 'Prompt teruji yang tinggal kamu tempel dan sesuaikan.', layout: 'grid', card: 'cover', columns: '3', search: false }),
          section('gallery', 'contoh-prompt', { style: 'frames', eyebrow: 'Isi paket', title: 'Lihat cara kerjanya', body: 'Setiap paket berisi prompt siap pakai, variasi, dan contoh keluaran.', items: [
            { title: 'Prompt utama', caption: 'Struktur peran, konteks, dan format', image: photo('1677442136019-21780ecad995', 900) },
            { title: 'Variasi nada', caption: 'Formal, santai, dan persuasif', image: photo('1455390582262-044cdead277a', 900) },
            { title: 'Lembar evaluasi', caption: 'Cek kualitas keluaran sebelum dipakai', image: photo('1551650975-87deedd944c3', 900) },
          ] }),
          section('perks', 'alasan-prompt', { eyebrow: 'Kenapa Prompt Lab', title: 'Hemat waktu tanpa kehilangan kendali', body: '', items: [
            { title: 'Teruji', body: 'Setiap prompt dicoba di beberapa model dan diperbaiki sampai konsisten.' },
            { title: 'Mudah diadaptasi', body: 'Ganti variabel dalam kurung siku sesuai kebutuhanmu.' },
            { title: 'Pembaruan berkala', body: 'Paket yang sama mendapat tambahan variasi prompt.' },
          ] }),
          section('steps', 'cara-pakai', { style: 'compact', eyebrow: 'Cara pakai', title: 'Tiga langkah memakai prompt', body: '', items: [
            { title: 'Pilih paket', body: 'Sesuaikan dengan pekerjaan yang paling sering menguras waktu.' },
            { title: 'Tempel prompt', body: 'Salin prompt ke asisten AI pilihanmu, ganti bagian dalam kurung siku.' },
            { title: 'Evaluasi hasil', body: 'Periksa keluaran dengan lembar evaluasi sebelum dibagikan.' },
          ] }),
          section('faq', 'faq-model', { question: 'Apakah cocok untuk semua model AI?', answer: 'Prompt ditulis dengan struktur yang jelas sehingga bisa dipakai di sebagian besar asisten AI berbasis teks. Beberapa variasi mungkin perlu penyesuaian kecil.' }),
          section('faq', 'faq-pemula', { question: 'Apakah cocok untuk pemula?', answer: 'Cocok. Setiap paket menyertakan contoh keluaran dan panduan mengganti variabel dalam kurung siku.' }),
          section('feature', 'sorotan-prompt', { eyebrow: 'Untuk tim', title: 'Butuh prompt khusus untuk alur kerja tim?', body: 'Kami menerima permintaan paket khusus untuk fungsi pemasaran, riset, atau dukungan pelanggan.', tone: 'blue', layout: 'center', buttonLabel: 'Diskusi dulu', buttonLink: 'page:bantuan' })),
        page('katalog', 'Katalog',
          section('catalog', 'katalog-utama', { title: 'Semua paket prompt', body: 'Cari atau saring jenis pekerjaan yang ingin dibantu.', layout: 'grid', card: 'cover', columns: '3', search: true, sort: true, filters: true })),
        page('panduan', 'Panduan',
          section('steps', 'alur-prompt', { style: 'timeline', eyebrow: 'Panduan', title: 'Dari ide ke hasil dalam tiga langkah', body: '', items: [
            { title: 'Pilih paket', body: 'Sesuaikan dengan pekerjaan yang paling sering menguras waktu.' },
            { title: 'Tempel prompt', body: 'Salin prompt ke asisten AI pilihanmu, ganti bagian dalam kurung siku.' },
            { title: 'Evaluasi dan ulangi', body: 'Gunakan lembar evaluasi untuk memeriksa hasil sebelum dipakai.' },
          ] }),
          section('text', 'catatan-panduan', { title: 'Tetap periksa hasilnya', body: 'Prompt membantu mempercepat proses, bukan menggantikan penilaianmu. Baca ulang keluaran AI sebelum dibagikan ke klien atau publik.', tone: 'white' })),
        page('bantuan', 'Bantuan',
          section('faq', 'faq-update', { question: 'Apakah paket mendapat pembaruan?', answer: 'Ya. Tambahan variasi prompt dan perbaikan struktur dikirim tanpa biaya tambahan untuk pembeli yang sama.' }),
          section('faq', 'faq-lisensi', { question: 'Boleh dipakai untuk pekerjaan klien?', answer: 'Boleh. Kamu dapat memakai prompt untuk proyek pribadi maupun klien, tetapi tidak menjual ulang berkas paketnya.' }),
          section('faq', 'faq-format', { question: 'Dalam format apa paket dikirim?', answer: 'Paket tersedia sebagai dokumen yang mudah disalin dan dasbor Notion berisi pustaka prompt, catatan hasil, serta lembar evaluasi.' }),
          section('contact', 'kontak-prompt', { title: 'Tanya paket atau kerja sama', body: 'Ceritakan pekerjaan yang ingin dipercepat, kami bantu pilih paket yang paling pas.' })),
      ],
    };
  },
  demo(): ModularStorefront {
    const site = promptLab.create({
      title: 'Prompt siap pakai untuk mempercepat kerja yang paling sering menguras waktu.',
      description: 'Paket prompt teruji untuk copywriting, riset pasar, dan alur kerja tim, lengkap dengan variasi dan lembar evaluasi.',
    });
    site.header.brand = 'Prompt Lab';
    site.footer = { title: 'Prompt Lab', body: 'Paket prompt dan alur AI siap pakai untuk pekerjaan yang lebih cepat.', links: true, email: '', buttonLabel: 'Baca panduan', buttonLink: 'page:panduan' };
    return {
      slug: 'prompt-lab', name: 'Prompt Lab', config: { schemaVersion: 2, theme: { accent: 'violet' }, site },
      offers: [
        { slug: 'paket-prompt-copywriting', name: '500 Prompt Copywriting', description: 'Kumpulan prompt untuk headline, halaman penjualan, email, dan konten media sosial.', type: 'DIGITAL', priceIdr: 89000 },
        { slug: 'paket-prompt-riset', name: 'Paket Prompt Riset Pasar', description: 'Prompt terstruktur untuk riset kompetitor, wawancara pengguna, dan ringkasan temuan.', type: 'DIGITAL', priceIdr: 99000 },
        { slug: 'asisten-prompt-notion', name: 'Asisten Prompt Notion', description: 'Dasbor Notion berisi pustaka prompt, catatan hasil, dan lembar evaluasi.', type: 'DIGITAL', priceIdr: 59000 },
      ],
    };
  },
};

const offerPhotos: Record<string, string> = {
  'paket-ilustrasi': '1513364776144-60967b0f800f',
  'kit-identitas': '1561070791-2526d30994b5',
  'konsultasi-desain': '1552664730-d307ca884978',
  'kelas-arah-visual': '1541701494587-cb58502866ab',
  'kelas-foto-produk': '1502920917128-1aa500764cbd',
  'kelas-riset-pasar': '1587440871875-191322ee64b0',
  'template-lookbook': '1545235617-9465d2a55698',
  'preset-warna-editorial': '1541961017774-22349e4a1262',
  'lembar-kerja-brief': '1455390582262-044cdead277a',
  'preset-lightroom-jalanan': '1449824913935-59a10b8d2000',
  'pak-ikon-kasar': '1586717791821-3f44a563fa4c',
  'template-carousel-tegas': '1613909207039-6b173b755cc1',
  'pack-loop-senja': '1470225620780-dba8ba36b745',
  'kit-3d-minimalis': '1618005182384-a83a8bd57fbe',
  'sample-pack-ambient': '1493225457124-a3eb161ffa5f',
  'ebook-ritme-kreatif': '1544716278-ca5e3f4abd8c',
  'lembar-rencana-konten': '1506784365847-bbad939e9335',
  'paket-brief-klien': '1434030216411-0b793f4b4173',
  'kit-ui-porcelain': '1541462608143-67571c6738dd',
  'pustaka-ikon-garis': '1558655146-9f40138edfeb',
  'template-dashboard-arsip': '1609921212029-bb5a28e60960',
  'lingkar-bulanan': '1517245386807-bb43f82c33c4',
  'lingkar-tahunan': '1521737604893-d14cc237f11d',
  'retrospective-kit': '1484480974693-6ca0a78fb36b',
  'akun-arena-legenda': '1511512578047-dfb367046420',
  'akun-petualangan-lv55': '1552820728-8b83bb6b773f',
  'top-up-500-kristal': '1612287230202-1ff1d85d1bdf',
  'ebook-kebiasaan-menulis': '1455390582262-044cdead277a',
  'novel-kota-hujan': '1519681393784-d120267933ba',
  'paket-produktivitas': '1495446815901-a7297e633e8d',
  'template-presentasi-pitch': '1542744173-8e7e53415bb0',
  'template-feed-instagram': '1518609878373-06d740f60d8b',
  'kit-notion-kreator': '1499750310107-5fef28a66643',
  'planner-harian-notion': '1484480974693-6ca0a78fb36b',
  'dasbor-freelancer': '1483058712412-4245e9b90334',
  'paket-mahasiswa': '1501504905252-473c47e087f8',
  'font-grotesk-01': '1558655146-9f40138edfeb',
  'paket-font-mono': '1555066931-4365d14bab8c',
  'preset-kota-senja': '1477959858617-67f85cf4f1df',
  'paket-lut-sinematik': '1485846234645-a62644f84728',
  'preset-potret-analog': '1494790108377-be9c29b29330',
  'preset-makanan-hangat': '1504674900247-0877df9cc836',
  'lisensi-cli-pro': '1542831371-29b0f74f9713',
  'plugin-ekspor-cepat': '1498050108023-c5249f4df085',
  'paket-skrip-otomasi': '1484417894907-623942c8ee29',
  'voucher-belanja-100k': '1513885535751-8b9238bd345a',
  'top-up-500-koin': '1580327344181-c1163234e5a0',
  'langganan-aplikasi-1-tahun': '1542751110-97427bbecf20',
  'voucher-domain-hosting': '1451187580459-43490279c0fa',
  'paket-prompt-copywriting': '1517842645767-c639042777db',
  'paket-prompt-riset': '1587440871875-191322ee64b0',
  'asisten-prompt-notion': '1499750310107-5fef28a66643',
};

function withOfferPhotos(store: ModularStorefront): ModularStorefront {
  return {
    ...store,
    offers: store.offers.map(offer => ({
      ...offer,
      image: offer.image ?? (offerPhotos[offer.slug] ? photo(offerPhotos[offer.slug], 900) : null),
    })),
  };
}

function sellerAction(link: string) {
  return link.startsWith('page:')
    ? { buttonLabel: 'Lihat halaman', buttonLink: link }
    : { buttonLabel: '', buttonLink: '' };
}

function sellerBlock(block: SiteBlock, profile: { title: string; description: string }): SiteBlock {
  switch (block.type) {
    case 'hero':
      return { ...block, props: {
        ...blockLibrary.hero.defaults, ...sellerAction(block.props.buttonLink),
        title: profile.title, body: profile.description, layout: block.props.layout,
        artwork: block.props.artwork === 'photo' ? 'stack' : block.props.artwork,
      } };
    case 'catalog':
      return { ...block, props: { ...block.props, title: blockLibrary.catalog.defaults.title, body: '' } };
    case 'text':
      return { ...block, props: {
        ...blockLibrary.text.defaults, body: profile.description || blockLibrary.text.defaults.body,
        tone: block.props.tone, align: block.props.align,
      }, visible: block.visible && Boolean(profile.description) };
    case 'contact':
      return { ...block, props: { ...blockLibrary.contact.defaults } };
    case 'feature':
      return { ...block, props: { ...blockLibrary.feature.defaults, tone: block.props.tone, layout: block.props.layout }, visible: false };
    case 'faq':
      return { ...block, props: { ...blockLibrary.faq.defaults }, visible: false };
    case 'steps':
      return { ...block, props: { ...blockLibrary.steps.defaults, style: block.props.style, items: [] }, visible: false };
    case 'perks':
      return { ...block, props: { ...blockLibrary.perks.defaults, style: block.props.style, columns: block.props.columns, items: [] }, visible: false };
    case 'testimonials':
      return { ...block, props: { ...blockLibrary.testimonials.defaults, tone: block.props.tone, items: [] }, visible: false };
    case 'spotlight':
      return { ...block, props: { ...blockLibrary.spotlight.defaults, tone: block.props.tone, features: [] }, visible: false };
    case 'gallery':
      return { ...block, props: { ...blockLibrary.gallery.defaults, style: block.props.style, items: [] }, visible: false };
    case 'stats':
      return { ...block, props: { ...blockLibrary.stats.defaults, tone: block.props.tone, items: [] }, visible: false };
  }
}

function sellerPreset(site: StoreSite, profile: { title: string; description: string }): StoreSite {
  return {
    ...site,
    announcement: undefined,
    header: { ...site.header, brand: '', ...sellerAction(site.header.buttonLink) },
    footer: { ...site.footer, title: '', body: '', email: '', ...sellerAction(site.footer.buttonLink) },
    pages: site.pages.map(page => ({ ...page, blocks: page.blocks.map(block => sellerBlock(block, profile)) })),
  };
}

export const templates: readonly Template[] = [
  digitalStore, kelasKreator, studioArsip, tokoPreset, vaultAudio, lembarNotion, sprintKit, lingkar,
  arenaAkun, rakBuku, kanvasTemplat, notionRapi, hurufSupply, grainPreset, toolboxLisensi, kodekVoucher, promptLab,
].map(template => ({
  ...template,
  create: profile => sellerPreset(template.create(profile), profile),
  demo: () => withOfferPhotos(template.demo()),
}));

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
