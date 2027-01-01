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
      { key: 'artwork', label: 'Ilustrasi', choices: [
        ['stack', 'Kartu bertumpuk'], ['bento', 'Bento tile'], ['orbit', 'Orbit'], ['cards', 'Kartu penggemar'], ['window', 'Mockup jendela aplikasi'],
        ['route', 'Rute perjalanan'], ['meter', 'Cincin progres'], ['wave', 'Gelombang suara & piringan'], ['journal', 'Buku terbuka'], ['bloom', 'Kelopak lembut'],
        ['timeline', 'Linimasa video'], ['pattern', 'Tile motif'], ['chat', 'Gelembung percakapan'], ['sheet', 'Lembar stiker'],
        ['sprout', 'Tunas tanaman'], ['dripper', 'Dripper kopi'], ['aperture', 'Diafragma kamera'], ['constellation', 'Rasi bintang'],
        ['chess', 'Papan catur'], ['chalkboard', 'Papan tulis kapur'], ['script', 'Halaman naskah film'], ['plank', 'Papan kayu & penggaris'],
        ['tank', 'Akuarium mini'], ['spool', 'Gelendong benang'], ['fretboard', 'Fretboard gitar'], ['omr', 'Lembar jawaban ujian'],
        ['icons', 'Panel ikon'], ['slides', 'Tumpukan slide'], ['calligraphy', 'Lembar kaligrafi'], ['paw', 'Jejak kaki & tulang'],
        ['ornament', 'Panel ornamen'], ['manuscript', 'Naskah & pena'], ['mic', 'Mikrofon siaran'], ['envelope', 'Amplop kartu ucapan'],
        ['ladder', 'Tangga karier'], ['stamp', 'Dokumen & stempel'], ['yarn', 'Bola benang & hakpen'], ['makeup', 'Lipstik & palet'],
        ['words', 'Tipografi besar'], ['photo', 'Foto studio'], ['none', 'Tanpa gambar'],
      ] },
      { key: 'layout', label: 'Susunan hero', choices: [['split', 'Terbelah'], ['center', 'Tengah'], ['banner', 'Banner'], ['minimal', 'Minimal editorial'], ['immersive', 'Imersif (foto penuh)']] },
      { key: 'image', label: 'URL gambar hero (HTTPS)', max: 600, hint: 'Opsional. Pada ilustrasi Foto, gambar tampil di samping; pada ilustrasi lain, gambar menjadi latar hero. Contoh: tautan gambar Unsplash.' },
      ...actionFields],
    defaults: { eyebrow: '', title: 'Selamat datang', body: '', artwork: 'stack', layout: 'split', image: '', buttonLabel: '', buttonLink: '' },
  },
  catalog: {
    label: 'Katalog',
    fields: [title, body,
      { key: 'layout', label: 'Susunan', choices: [['grid', 'Grid'], ['list', 'Daftar'], ['showcase', 'Showcase'], ['bento', 'Bento'], ['rack', 'Rak geser'], ['masonry', 'Masonry'], ['index', 'Indeks bernomor'], ['table', 'Tabel']] },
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
  chapters: {
    label: 'Daftar isi / bab',
    fields: [eyebrow, title, body,
      { key: 'style', label: 'Gaya daftar', choices: [['list', 'Daftar bernomor'], ['split', 'Dua kolom'], ['cards', 'Kartu bab']] },
      listField('items', 'Bab / bagian', [
        { key: 'title', label: 'Judul bab', max: 80, required: true },
        { key: 'body', label: 'Ringkasan', max: 160, multiline: true },
      ], { title: 'Bab baru', body: 'Ringkasan singkat isi bab.' })],
    defaults: {
      eyebrow: 'Daftar isi', title: 'Apa yang akan kamu pelajari', body: '', style: 'list',
      items: [
        { title: 'Bab 1 · Dasar-dasar', body: 'Konsep inti yang perlu dipahami sebelum mulai praktik.' },
        { title: 'Bab 2 · Langkah praktik', body: 'Panduan langkah demi langkah dengan contoh nyata.' },
        { title: 'Bab 3 · Evaluasi', body: 'Cara memeriksa hasil dan merencanakan langkah berikutnya.' },
        { title: 'Lampiran', body: 'Lembar kerja, daftar periksa, dan sumber bacaan tambahan.' },
      ],
    },
  },
  quote: {
    label: 'Kutipan besar',
    fields: [
      { key: 'quote', label: 'Kutipan', max: 300, multiline: true, required: true },
      { key: 'name', label: 'Nama', max: 60 },
      { key: 'role', label: 'Peran atau sumber', max: 80 },
      tone,
    ],
    defaults: {
      quote: 'Tulis satu kalimat kuat yang mewakili gagasan utama tokomu.', name: 'Nama penulis', role: 'Peran atau sumber', tone: 'white',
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
  typeface: 'modern' | 'editorial' | 'tech' | 'soft' | 'heavy' | 'classic';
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

const resepDapur: Template = {
  id: 'resep-dapur',
  name: 'Dapur Resep',
  tagline: 'Toko ebook resep bergaya buku masakan keluarga: krem hangat, indeks resep, dan foto makanan.',
  description: 'Hero krem dengan foto dapur, katalog indeks bernomor untuk daftar resep, galeri tile cuplikan masakan, daftar bab, dan kutipan bergaya catatan penulis. Pas untuk ebook resep, paket menu mingguan, dan buku kue.',
  category: 'Ebook resep & kuliner',
  tags: ['Ebook resep', 'Masakan rumahan', 'Paket menu'],
  palette: 'paprika',
  typeface: 'editorial',
  vibe: 'warm',
  create({ title, description }): StoreSite {
    return {
      template: 'resep-dapur',
      appearance: { typeface: 'editorial', spacing: 'relaxed', palette: 'paprika', radius: 'soft', motion: 'full' },
      announcement: { text: 'Edisi baru: 30 resep masakan rumahan dengan daftar belanja mingguan.', tone: 'soft', buttonLabel: 'Lihat resep', buttonLink: 'page:resep' },
      header: { brand: '', style: 'text', links: true, sticky: false, buttonLabel: 'Lihat resep', buttonLink: 'page:resep' },
      footer: { title: '', body: 'Buku resep digital dan paket menu untuk dapur rumahan.', links: true, email: '', buttonLabel: '', buttonLink: '' },
      pages: [
        page('home', 'Beranda',
          section('hero', 'hero-dapur', { eyebrow: 'Buku resep digital', title, body: description, image: photo('1556910103-1c02745aae4d', 1400), artwork: 'stack', layout: 'split', buttonLabel: 'Jelajahi resep', buttonLink: 'page:resep' }),
          section('catalog', 'katalog-beranda', { title: 'Daftar resep pilihan', body: 'Tiga koleksi yang paling sering dimasak ulang pembaca.', layout: 'index', card: 'minimal', search: false }),
          section('gallery', 'cuplikan-dapur', { style: 'tiles', eyebrow: 'Dari dalam buku', title: 'Resep yang diuji di dapur rumahan', body: '', items: [
            { title: 'Ayam Panggang Rempah', caption: 'Lauk utama untuk makan malam keluarga', image: photo('1555939594-58d7cb561ad1', 900) },
            { title: 'Pancake Madu', caption: 'Sarapan akhir pekan dalam 20 menit', image: photo('1567620905732-2d1ec7ab7445', 900) },
            { title: 'Kue Cokelat Lembap', caption: 'Kue ulang tahun sederhana tanpa mixer', image: photo('1578985545062-69928b1d9587', 900) },
          ] }),
          section('chapters', 'isi-buku', { style: 'split', eyebrow: 'Isi buku', title: 'Tersusun dari bahan dasar sampai menu mingguan', body: '', items: [
            { title: 'Dapur & bahan', body: 'Teknik dasar, alat sederhana, dan cara menyimpan bumbu.' },
            { title: 'Lauk sehari-hari', body: 'Resep cepat untuk makan siang dan makan malam.' },
            { title: 'Kue & camilan', body: 'Takaran pasti untuk hasil yang konsisten.' },
            { title: 'Menu mingguan', body: 'Daftar belanja dan rencana masak tujuh hari.' },
          ] }),
          section('perks', 'kenapa-dapur', { style: 'list', columns: '2', eyebrow: 'Kenapa buku ini', title: 'Ditulis untuk dapur nyata', body: '', items: [
            { title: 'Takaran gram', body: 'Semua resep memakai takaran gram yang mudah ditimbang.' },
            { title: 'Bahan lokal', body: 'Bumbu yang tersedia di pasar dan toko kelontong terdekat.' },
            { title: 'Langkah ringkas', body: 'Tidak lebih dari enam langkah untuk tiap resep.' },
            { title: 'Panduan belanja', body: 'Daftar belanja per pekan agar tidak ada bahan terbuang.' },
          ] }),
          section('testimonials', 'kata-dapur', { eyebrow: 'Kata pembaca', title: 'Masak ulang, bukan cuma dikoleksi', items: [
            { quote: 'Resep ayam panggangnya langsung jadi favorit keluarga. Takarannya jelas, tidak ada yang gagal.', name: 'Rina M.', role: 'Ibu rumah tangga' },
            { quote: 'Daftar belanja mingguannya menghemat waktu saya belanja. Tinggal ikuti.', name: 'Bagas T.', role: 'Pekerja kantoran' },
          ] }),
          section('feature', 'sorotan-dapur', { eyebrow: 'Paket lengkap', title: 'Beli tiga buku sekaligus, dapat daftar belanja cetak', body: 'Paket dapur keluarga menggabungkan resep lauk, kue, dan menu mingguan.', tone: 'lime', layout: 'center', buttonLabel: 'Lihat paket', buttonLink: 'page:resep' })),
        page('resep', 'Resep',
          section('catalog', 'katalog-resep', { title: 'Semua resep & buku', body: 'Cari nama resep atau saring jenisnya.', layout: 'grid', card: 'cover', columns: '3', search: true, sort: true, filters: true })),
        page('tentang', 'Tentang',
          section('text', 'tentang-dapur', { title: 'Tentang Dapur Resep', body: 'Dapur Resep berawal dari catatan resep keluarga yang ditulis ulang supaya mudah diikuti siapa saja.\n\nSetiap resep diuji minimal tiga kali di dapur rumahan dengan alat sederhana, lalu ditulis dengan takaran yang konsisten.', tone: 'white' }),
          section('quote', 'quote-dapur', { quote: 'Masakan rumahan yang enak dimulai dari resep yang jujur.', name: 'Dapur Resep', role: 'Catatan penulis', tone: 'white' }),
          section('steps', 'cara-masak', { style: 'compact', eyebrow: 'Cara mulai', title: 'Dari unduhan ke meja makan', body: '', items: [
            { title: 'Unduh buku resep', body: 'Buka PDF di ponsel atau cetak bagian yang ingin dicoba.' },
            { title: 'Siapkan bahan', body: 'Gunakan daftar belanja per resep agar tidak ada yang terlewat.' },
            { title: 'Masak & catat', body: 'Tulis catatan rasa di lembar evaluasi untuk masak berikutnya.' },
          ] })),
        page('tanya-jawab', 'Tanya jawab',
          section('faq', 'faq-format', { question: 'Format apa yang saya terima?', answer: 'Setiap buku dikirim dalam PDF yang nyaman dibaca di ponsel maupun dicetak. Tautan unduhan tersedia di halaman penawaran setelah pemesanan.' }),
          section('faq', 'faq-bahan', { question: 'Apakah bahannya mudah dicari?', answer: 'Semua resep memakai bahan yang tersedia di pasar tradisional dan toko kelontong. Alternatif bahan dicantumkan bila ada.' }),
          section('faq', 'faq-pembaruan', { question: 'Apakah pembaruan edisi dikenakan biaya?', answer: 'Tidak. Pembaruan resep dan edisi revisi untuk buku yang sama bisa diunduh ulang tanpa biaya tambahan.' }),
          section('contact', 'kontak-dapur', { title: 'Usul resep atau tanya edisi?', body: 'Kami senang mendengar dari pembaca. Kirim pesan singkat lewat email di bawah.' })),
      ],
    };
  },
  demo(): ModularStorefront {
    const site = resepDapur.create({
      title: 'Resep keluarga yang enak dibaca dan gampang dimasak ulang.',
      description: 'Ebook resep praktis dengan takaran jelas, daftar belanja mingguan, dan langkah singkat untuk dapur rumahan.',
    });
    site.header.brand = 'Dapur Resep';
    site.footer = { title: 'Dapur Resep', body: 'Buku resep digital dan paket menu untuk dapur rumahan.', links: true, email: '', buttonLabel: 'Kenali dapur kami', buttonLink: 'page:tentang' };
    return {
      slug: 'resep-dapur', name: 'Dapur Resep', config: { schemaVersion: 2, theme: { accent: 'violet' }, site },
      offers: [
        { slug: 'buku-resep-lauk', name: 'Buku Resep Lauk Sehari-hari', description: '40 resep lauk cepat dengan takaran gram, langkah singkat, dan daftar belanja per pekan.', type: 'DIGITAL', priceIdr: 89000 },
        { slug: 'buku-kue-klasik', name: 'Buku Resep Kue Klasik', description: '25 resep kue rumahan dari bolu sederhana sampai kue cokelat lembut favorit keluarga.', type: 'DIGITAL', priceIdr: 79000 },
        { slug: 'paket-menu-mingguan', name: 'Paket Menu Mingguan + Daftar Belanja', description: 'Rencana masak tujuh hari lengkap dengan daftar belanja dan panduan persiapan bahan.', type: 'DIGITAL', priceIdr: 59000 },
      ],
    };
  },
};

const atlasNusantara: Template = {
  id: 'atlas-nusantara',
  name: 'Atlas Nusantara',
  tagline: 'Panduan perjalanan digital bertema peta: teal laut, pasir hangat, dan artwork rute.',
  description: 'Hero dengan ilustrasi rute dan foto pura, katalog showcase berfoto, deretan angka perjalanan, daftar bab, galeri strip tempat, serta kutipan kurator. Pas untuk itinerary, ebook wisata, dan peta kuliner.',
  category: 'Panduan perjalanan digital',
  tags: ['Itinerary', 'Ebook wisata', 'Peta'],
  palette: 'archipelago',
  typeface: 'modern',
  vibe: 'cool',
  create({ title, description }): StoreSite {
    return {
      template: 'atlas-nusantara',
      appearance: { typeface: 'modern', spacing: 'relaxed', palette: 'archipelago', radius: 'sharp', motion: 'full' },
      header: { brand: '', style: 'mark', links: true, sticky: true, buttonLabel: 'Lihat rute', buttonLink: 'page:rute' },
      footer: { title: '', body: 'Panduan perjalanan digital dengan rute terkurasi dan estimasi biaya yang realistis.', links: true, email: '', buttonLabel: '', buttonLink: '' },
      pages: [
        page('home', 'Beranda',
          section('hero', 'hero-atlas', { eyebrow: 'Panduan perjalanan digital', title, body: description, image: photo('1537996194471-e657df975ab4', 1400), artwork: 'route', layout: 'split', buttonLabel: 'Jelajahi rute', buttonLink: 'page:rute' }),
          section('catalog', 'rute-beranda', { title: 'Rute yang siap dipakai', body: 'Itinerary terkurasi dengan estimasi waktu, transportasi, dan kisaran biaya.', layout: 'showcase', card: 'cover', search: false }),
          section('stats', 'angka-atlas', { tone: 'blue', items: [
            { value: '18', label: 'Rute & pulau' }, { value: '4.8/5', label: 'Rating pembaca' },
            { value: '3.200+', label: 'Perjalanan terencana' }, { value: '2026', label: 'Edisi diperbarui' },
          ] }),
          section('chapters', 'bab-atlas', { style: 'list', eyebrow: 'Isi panduan', title: 'Dari rencana kasar ke rute siap jalan', body: '', items: [
            { title: 'Sebelum berangkat', body: 'Waktu terbaik, perkiraan biaya, dan barang bawaan wajib.' },
            { title: 'Rute pilihan', body: 'Urutan hari per hari dengan durasi perjalanan antartitik.' },
            { title: 'Transportasi & biaya', body: 'Pilihan kendaraan, tarif perkiraan, dan tips hemat.' },
            { title: 'Tips lapangan', body: 'Kuliner lokal, etika berkunjung, dan rencana cadangan saat hujan.' },
          ] }),
          section('gallery', 'cuplikan-atlas', { style: 'strip', eyebrow: 'Cuplikan', title: 'Tempat yang dibahas di dalamnya', body: '', items: [
            { title: 'Bali & Ubud', caption: 'Sawah terasering dan pura tepi danau', image: photo('1555400038-63f5ba517a47', 900) },
            { title: 'Nusa Penida', caption: 'Tebing dan pantai di sisi tenggara', image: photo('1573790387438-4da905039392', 900) },
            { title: 'Pura tepi air', caption: 'Waktu terbaik berkunjung pagi hari', image: photo('1544644181-1484b3fdfc62', 900) },
          ] }),
          section('quote', 'quote-atlas', { quote: 'Perjalanan yang tenang dimulai dari rencana yang jelas.', name: 'Tim Atlas Nusantara', role: 'Catatan kurator', tone: 'white' })),
        page('rute', 'Rute',
          section('catalog', 'katalog-rute', { title: 'Semua rute & panduan', body: 'Cari destinasi atau saring jenis panduannya.', layout: 'grid', card: 'poster', columns: '3', search: true, sort: true, filters: true })),
        page('bab', 'Daftar bab',
          section('chapters', 'daftar-bab', { style: 'cards', eyebrow: 'Daftar isi lengkap', title: 'Lima bab utama panduan', body: '', items: [
            { title: 'Bab 1 · Menyusun rencana', body: 'Menentukan ritme perjalanan sesuai waktu dan anggaran.' },
            { title: 'Bab 2 · Rute utama', body: 'Urutan perjalanan harian beserta waktu tempuh.' },
            { title: 'Bab 3 · Kuliner lokal', body: 'Warung dan pasar yang direkomendasikan warga setempat.' },
            { title: 'Bab 4 · Transportasi', body: 'Sewa kendaraan, ojek daring, dan rute jalan kaki.' },
            { title: 'Bab 5 · Rencana cadangan', body: 'Apa yang dilakukan saat cuaca berubah atau jadwal bergeser.' },
          ] }),
          section('text', 'catatan-bab', { title: 'Diperbarui setiap musim', body: 'Harga tiket, jadwal feri, dan jam buka tempat wisata berubah cukup sering. Pembeli edisi ini mendapat pembaruan berkala tanpa biaya tambahan, lengkap dengan catatan perubahan di tiap rilis.', tone: 'white' })),
        page('bantuan', 'Bantuan',
          section('faq', 'faq-format-atlas', { question: 'Format panduannya apa?', answer: 'Setiap rute dikirim sebagai PDF siap cetak dan versi ponsel yang ringkas, lengkap dengan peta mini dan daftar koordinat.' }),
          section('faq', 'faq-offline', { question: 'Bisakah dibaca tanpa internet?', answer: 'Bisa. Unduh PDF sebelum berangkat, lalu simpan peta offline di aplikasi peta pilihanmu.' }),
          section('faq', 'faq-biaya', { question: 'Apakah estimasi biaya dijamin akurat?', answer: 'Estimasi disusun dari survei harga terbaru dan ditulis sebagai kisaran. Harga aktual bisa berbeda tergantung musim.' }),
          section('contact', 'kontak-atlas', { title: 'Usul rute atau tanya perjalanan?', body: 'Ceritakan rencana perjalananmu, kami bantu memilih rute yang paling pas.' })),
      ],
    };
  },
  demo(): ModularStorefront {
    const site = atlasNusantara.create({
      title: 'Rencana perjalanan yang matang, tanpa kehilangan momen spontan.',
      description: 'Itinerary terkurasi dan panduan rinci untuk menjelajah Bali, Nusa Penida, Bandung, dan destinasi lain di Nusantara.',
    });
    site.header.brand = 'Atlas Nusantara';
    site.footer = { title: 'Atlas Nusantara', body: 'Panduan perjalanan digital dengan rute terkurasi dan estimasi biaya realistis.', links: true, email: '', buttonLabel: 'Baca daftar bab', buttonLink: 'page:bab' };
    return {
      slug: 'atlas-nusantara', name: 'Atlas Nusantara', config: { schemaVersion: 2, theme: { accent: 'violet' }, site },
      offers: [
        { slug: 'itinerary-bali-7-hari', name: 'Itinerary Bali 7 Hari', description: 'Rute tujuh hari dari Ubud, Kintamani, sampai pantai selatan dengan estimasi biaya harian.', type: 'DIGITAL', priceIdr: 79000 },
        { slug: 'panduan-nusa-penida', name: 'Panduan Nusa Penida 3 Hari', description: 'Panduan ringkas tebing timur dan barat, jadwal kapal, serta tips sewa kendaraan.', type: 'DIGITAL', priceIdr: 49000 },
        { slug: 'peta-kuliner-bandung', name: 'Peta Kuliner Bandung', description: 'Peta kuliner kaki lima dan kedai legendaris yang dikurasi warga lokal.', type: 'DIGITAL', priceIdr: 39000 },
      ],
    };
  },
};

const latihanFisik: Template = {
  id: 'latihan-fisik',
  name: 'Latihan Fisik',
  tagline: 'Toko program latihan bergaya sport editorial: tipografi tebal, kuning sinyal, dan cincin progres.',
  description: 'Hero dengan artwork cincin progres dan foto latihan, band angka kontras, katalog kartu poster, daftar langkah, serta katalog tabel untuk membandingkan program. Pas untuk program workout, meal plan, dan panduan latihan beban.',
  category: 'Program latihan & nutrisi',
  tags: ['Workout', 'Meal plan', 'PDF'],
  palette: 'signal',
  typeface: 'heavy',
  vibe: 'bold',
  create({ title, description }): StoreSite {
    return {
      template: 'latihan-fisik',
      appearance: { typeface: 'heavy', spacing: 'compact', palette: 'signal', radius: 'sharp', motion: 'full' },
      header: { brand: '', style: 'mark', links: true, sticky: true, buttonLabel: 'Ambil program', buttonLink: 'page:program' },
      footer: { title: '', body: 'Program latihan digital dan panduan makan untuk membangun kebiasaan yang bertahan.', links: true, email: '', buttonLabel: '', buttonLink: '' },
      pages: [
        page('home', 'Beranda',
          section('hero', 'hero-latihan', { eyebrow: 'Program latihan digital', title, body: description, image: photo('1571019613454-1cb2f99b2d8b', 1400), artwork: 'meter', layout: 'split', buttonLabel: 'Pilih program', buttonLink: 'page:program' }),
          section('stats', 'angka-latihan', { tone: 'lime', items: [
            { value: '12 pekan', label: 'Program terpanjang' }, { value: '4 level', label: 'Pemula sampai lanjut' },
            { value: '3×/pekan', label: 'Ritme latihan' }, { value: '0 alat', label: 'Opsi tanpa gym' },
          ] }),
          section('catalog', 'program-beranda', { title: 'Program populer', body: 'Panduan PDF dan video pendek yang bisa diikuti dari rumah.', layout: 'grid', card: 'poster', columns: '3', search: false }),
          section('steps', 'cara-mulai', { style: 'cards', eyebrow: 'Cara mulai', title: 'Tiga langkah sebelum angkat beban pertama', body: '', items: [
            { title: 'Pilih level & program', body: 'Tentukan target dan durasi sesuai waktu luangmu.' },
            { title: 'Unduh panduan & jadwal', body: 'Setiap program berisi PDF, video gerakan, dan lembar catatan.' },
            { title: 'Mulai dari pekan pertama', body: 'Ikuti tiga sesi per pekan, catat beban, lalu evaluasi tiap akhir pekan.' },
          ] }),
          section('perks', 'isi-program', { style: 'cards', columns: '3', eyebrow: 'Isi paket', title: 'Semua yang kamu butuhkan untuk konsisten', body: '', items: [
            { title: 'Video gerakan', body: 'Klip pendek untuk memastikan postur aman saat latihan.' },
            { title: 'Lembar latihan', body: 'Catat set, repetisi, dan beban di ponsel atau versi cetak.' },
            { title: 'Panduan makan', body: 'Menu sederhana dengan protein dan porsi yang realistis.' },
          ] }),
          section('quote', 'quote-latihan', { quote: 'Konsistensi mengalahkan intensitas yang cuma bertahan seminggu.', name: 'Latihan Fisik', role: 'Prinsip program', tone: 'white' })),
        page('program', 'Program',
          section('catalog', 'katalog-program', { title: 'Semua program', body: 'Bandingkan durasi, level, dan fokus tiap program.', layout: 'table', card: 'cover', search: true, sort: true, filters: true })),
        page('jadwal', 'Jadwal',
          section('chapters', 'isi-pekan', { style: 'list', eyebrow: 'Isi panduan', title: 'Satu pekan, tiga sesi, satu hari pemulihan', body: '', items: [
            { title: 'Sesi A · Kekuatan bawah', body: 'Squat, lunges, dan gerakan pinggul dengan beban tubuh.' },
            { title: 'Sesi B · Dorong & tarik', body: 'Push-up, row, dan bahu dengan variasi yang mudah.' },
            { title: 'Sesi C · Inti & mobilitas', body: 'Rangkaian pendek untuk stabilitas dan pemulihan.' },
            { title: 'Hari pemulihan', body: 'Jalan santai, peregangan, dan tidur yang cukup.' },
          ] }),
          section('text', 'catatan-jadwal', { title: 'Tidak perlu sempurna', body: 'Lewat satu sesi bukan berarti gagal. Lanjutkan sesi berikutnya sesuai jadwal, dan jangan menumpuk dua sesi berat di hari yang sama.\n\nHentikan latihan jika terasa nyeri tajam, lalu konsultasikan dengan tenaga kesehatan bila perlu.', tone: 'white' })),
        page('faq', 'FAQ',
          section('faq', 'faq-pemula', { question: 'Apakah cocok untuk pemula?', answer: 'Cocok. Program level pemula dimulai dari gerakan tanpa alat dengan durasi 20 sampai 30 menit per sesi.' }),
          section('faq', 'faq-alat', { question: 'Apakah harus punya alat gym?', answer: 'Tidak. Setiap program punya jalur tanpa alat dan jalur dengan dumbbell sederhana.' }),
          section('faq', 'faq-makan', { question: 'Apakah meal plan bisa disesuaikan?', answer: 'Bisa. Panduan makan memakai pola porsi yang mudah diganti sesuai bahan yang tersedia di rumah.' }),
          section('contact', 'kontak-latihan', { title: 'Bingung memilih program?', body: 'Ceritakan target dan waktu latihanmu, kami bantu pilih program yang paling pas.' })),
      ],
    };
  },
  demo(): ModularStorefront {
    const site = latihanFisik.create({
      title: 'Latihan yang terukur, hasil yang terasa.',
      description: 'Program latihan digital dengan jadwal jelas, video gerakan singkat, dan panduan makan sederhana untuk dijalani di rumah.',
    });
    site.header.brand = 'Latihan Fisik';
    site.footer = { title: 'Latihan Fisik', body: 'Program latihan digital dan panduan makan untuk kebiasaan yang bertahan.', links: true, email: '', buttonLabel: 'Lihat jadwal', buttonLink: 'page:jadwal' };
    return {
      slug: 'latihan-fisik', name: 'Latihan Fisik', config: { schemaVersion: 2, theme: { accent: 'violet' }, site },
      offers: [
        { slug: 'program-rumah-12-pekan', name: 'Program Latihan Rumah 12 Pekan', description: 'Panduan lengkap 36 sesi latihan rumah dengan video gerakan dan lembar catatan beban.', type: 'DIGITAL', priceIdr: 149000 },
        { slug: 'meal-plan-30-hari', name: 'Meal Plan 30 Hari', description: 'Menu harian sederhana dengan target protein dan daftar belanja mingguan.', type: 'DIGITAL', priceIdr: 89000 },
        { slug: 'latihan-beban-pemula', name: 'Panduan Beban Pemula 8 Pekan', description: 'Program delapan pekan untuk memulai latihan beban dengan teknik dasar yang aman.', type: 'DIGITAL', priceIdr: 119000 },
      ],
    };
  },
};

const kelasBahasa: Template = {
  id: 'kelas-bahasa',
  name: 'Kelas Bahasa',
  tagline: 'Toko materi bahasa bergaya kartu kata: biru cerah, kuning, dan gelembung percakapan.',
  description: 'Hero dengan artwork gelembung sapaan dan foto belajar bersama, katalog kartu flashcard miring, daftar bab, langkah belajar, dan kutipan guru. Pas untuk ebook frasa, audio listening, dan kelas percakapan.',
  category: 'Kelas bahasa & audio',
  tags: ['Bahasa', 'Audio', 'Frasa harian'],
  palette: 'flashcard',
  typeface: 'soft',
  vibe: 'light',
  create({ title, description }): StoreSite {
    return {
      template: 'kelas-bahasa',
      appearance: { typeface: 'soft', spacing: 'relaxed', palette: 'flashcard', radius: 'round', motion: 'full' },
      header: { brand: '', style: 'mark', links: true, sticky: false, buttonLabel: 'Mulai belajar', buttonLink: 'page:materi' },
      footer: { title: '', body: 'Materi bahasa praktis, audio latihan, dan kelas percakapan untuk pemula.', links: true, email: '', buttonLabel: '', buttonLink: '' },
      pages: [
        page('home', 'Beranda',
          section('hero', 'hero-bahasa', { eyebrow: 'Kelas bahasa praktis', title, body: description, image: photo('1543269865-cbf427effbad', 1400), artwork: 'chat', layout: 'split', buttonLabel: 'Lihat materi', buttonLink: 'page:materi' }),
          section('catalog', 'materi-beranda', { title: 'Materi terlaris', body: 'Kartu frasa, audio latihan, dan kelas percakapan yang bisa diikuti kapan saja.', layout: 'grid', card: 'cover', columns: '3', search: false }),
          section('chapters', 'isi-kelas', { style: 'cards', eyebrow: 'Isi paket', title: 'Belajar lewat frasa yang langsung terpakai', body: '', items: [
            { title: 'Sapaan & perkenalan', body: 'Kalimat pembuka untuk percakapan sehari-hari.' },
            { title: 'Di kafe & restoran', body: 'Memesan, bertanya menu, dan membayar dengan percaya diri.' },
            { title: 'Perjalanan & arah', body: 'Menanyakan lokasi, tiket, dan jadwal keberangkatan.' },
            { title: 'Wawancara kerja', body: 'Frasa profesional untuk memperkenalkan diri dan pengalaman.' },
          ] }),
          section('steps', 'cara-belajar', { style: 'compact', eyebrow: 'Cara belajar', title: 'Sepuluh menit sehari, cukup', body: '', items: [
            { title: 'Dengarkan audio', body: 'Putar percakapan pendek tanpa membaca teks terlebih dahulu.' },
            { title: 'Ucapkan ulang', body: 'Ikuti intonasi dan jeda, lalu bandingkan dengan rekamanmu.' },
            { title: 'Pakai di percakapan', body: 'Pilih tiga frasa untuk dipakai di kelas atau chat teman belajar.' },
          ] }),
          section('quote', 'quote-bahasa', { quote: 'Bahasa baru terasa mudah saat kamu berani salah ucap.', name: 'Kelas Bahasa', role: 'Catatan pengajar', tone: 'blue' }),
          section('testimonials', 'kata-murid', { eyebrow: 'Kata murid', title: 'Dari malu bicara jadi berani chat', items: [
            { quote: 'Kartu frasanya praktis banget. Seminggu belajar, saya sudah berani pesan makanan pakai bahasa Inggris.', name: 'Sari D.', role: 'Mahasiswa' },
            { quote: 'Audio listening-nya pelan dan jelas untuk pemula seperti saya.', name: 'Yusuf H.', role: 'Karyawan swasta' },
          ] })),
        page('materi', 'Materi',
          section('catalog', 'katalog-materi', { title: 'Semua materi & kelas', body: 'Cari tema atau saring jenis materinya.', layout: 'grid', card: 'cover', columns: '3', search: true, sort: true, filters: true })),
        page('latihan', 'Latihan',
          section('steps', 'alur-kelas', { style: 'timeline', eyebrow: 'Alur kelas', title: 'Empat pekan dari frasa dasar ke percakapan', body: '', items: [
            { title: 'Pekan 1 · Frasa inti', body: 'Sapaan, perkenalan, dan pertanyaan sederhana.' },
            { title: 'Pekan 2 · Situasi harian', body: 'Belanja, kafe, dan transportasi.' },
            { title: 'Pekan 3 · Mendengar aktif', body: 'Latihan audio dengan variasi aksen dan kecepatan.' },
            { title: 'Pekan 4 · Praktik terbimbing', body: 'Sesi percakapan kelompok kecil dan umpan balik langsung.' },
          ] }),
          section('contact', 'kontak-bahasa', { title: 'Tanya level yang cocok?', body: 'Ceritakan tujuan belajarmu, kami bantu pilih materi dan jalur latihan yang pas.' })),
        page('tanya-jawab', 'Tanya jawab',
          section('faq', 'faq-pemula-bahasa', { question: 'Apakah cocok untuk pemula total?', answer: 'Ya. Semua materi dimulai dari frasa dasar dengan terjemahan dan panduan pelafalan sederhana.' }),
          section('faq', 'faq-audio', { question: 'Apakah audio bisa diunduh?', answer: 'Bisa. Berkas audio tersedia dalam format MP3 yang dapat diputar offline di ponsel.' }),
          section('faq', 'faq-kelas', { question: 'Bagaimana kelas percakapan diadakan?', answer: 'Kelas berlangsung daring dalam kelompok kecil maksimal enam orang, dua kali sepekan, dengan rekaman sesi.' })),
      ],
    };
  },
  demo(): ModularStorefront {
    const site = kelasBahasa.create({
      title: 'Belajar bahasa lewat frasa yang langsung terpakai setiap hari.',
      description: 'Kartu frasa, audio latihan, dan kelas percakapan kecil untuk pemula yang ingin berani bicara tanpa takut salah.',
    });
    site.header.brand = 'Kelas Bahasa';
    site.footer = { title: 'Kelas Bahasa', body: 'Materi bahasa praktis dan kelas percakapan untuk pemula.', links: true, email: '', buttonLabel: 'Lihat alur kelas', buttonLink: 'page:latihan' };
    return {
      slug: 'kelas-bahasa', name: 'Kelas Bahasa', config: { schemaVersion: 2, theme: { accent: 'violet' }, site },
      offers: [
        { slug: 'frasa-inggris-harian', name: '500 Frasa Inggris Harian + Audio', description: 'Kumpulan frasa praktis dengan audio pelafalan dan latihan kalimat rumpang.', type: 'DIGITAL', priceIdr: 79000 },
        { slug: 'kelas-percakapan-30-hari', name: 'Kelas Percakapan 30 Hari', description: 'Kelas kelompok kecil dengan tema harian, rekaman sesi, dan umpan balik pengajar.', type: 'DIGITAL', priceIdr: 149000 },
        { slug: 'paket-listening', name: 'Paket Latihan Listening', description: 'Dua puluh audio percakapan bertingkat dengan transkrip dan kuis pemahaman.', type: 'DIGITAL', priceIdr: 59000 },
      ],
    };
  },
};

const undanganDigital: Template = {
  id: 'undangan-digital',
  name: 'Undangan Digital',
  tagline: 'Toko template undangan bergaya botani klasik: ivory, sage, foto berbingkai lengkung.',
  description: 'Hero terang dengan foto berbentuk lengkung, katalog poster berbingkai arch, fitur undangan, galeri berbingkai, dan kutipan yang dirapatkan di tengah. Pas untuk undangan pernikahan, acara keluarga, dan acara kantor.',
  category: 'Template undangan digital',
  tags: ['Undangan', 'Pernikahan', 'Acara'],
  palette: 'botanical',
  typeface: 'classic',
  vibe: 'warm',
  create({ title, description }): StoreSite {
    return {
      template: 'undangan-digital',
      appearance: { typeface: 'classic', spacing: 'relaxed', palette: 'botanical', radius: 'soft', motion: 'subtle' },
      header: { brand: '', style: 'text', links: true, sticky: false, buttonLabel: 'Lihat koleksi', buttonLink: 'page:koleksi' },
      footer: { title: '', body: 'Template undangan digital yang bisa disesuaikan untuk pernikahan dan acara.', links: true, email: '', buttonLabel: '', buttonLink: '' },
      pages: [
        page('home', 'Beranda',
          section('hero', 'hero-undangan', { eyebrow: 'Undangan digital', title, body: description, image: photo('1519741497674-611481863552', 1400), artwork: 'photo', layout: 'split', buttonLabel: 'Lihat koleksi', buttonLink: 'page:koleksi' }),
          section('catalog', 'koleksi-beranda', { title: 'Koleksi undangan', body: 'Desain siap edit yang bisa dibagikan lewat tautan pribadi.', layout: 'grid', card: 'poster', columns: '3', search: false }),
          section('perks', 'fitur-undangan', { style: 'list', columns: '2', eyebrow: 'Fitur', title: 'Semua yang tamu butuhkan dalam satu tautan', body: '', items: [
            { title: 'RSVP tamu', body: 'Konfirmasi kehadiran dan jumlah tamu tercatat rapi.' },
            { title: 'Peta lokasi', body: 'Tombol navigasi langsung ke gedung acara.' },
            { title: 'Galeri & cerita', body: 'Foto prewedding dan kisah singkat pasangan.' },
            { title: 'Musik latar', body: 'Lagu pilihan yang diputar lembut saat undangan dibuka.' },
          ] }),
          section('gallery', 'cuplikan-undangan', { style: 'frames', eyebrow: 'Cuplikan', title: 'Tampilan yang bisa kamu sesuaikan', body: '', items: [
            { title: 'Halaman pembuka', caption: 'Nama pasangan dan tanggal acara', image: photo('1522673607200-164d1b6ce486', 900) },
            { title: 'Cerita pasangan', caption: 'Linimasa singkat perjalanan kalian', image: photo('1520854221256-17451cc331bf', 900) },
            { title: 'Detail acara', caption: 'Waktu, lokasi, dan peta menuju tempat', image: photo('1465495976277-4387d4b0b4c6', 900) },
          ] }),
          section('quote', 'quote-undangan', { quote: 'Undangan yang baik terasa seperti pelukan hangat sebelum tamu datang.', name: 'Undangan Digital', role: 'Filosofi desain', tone: 'white' })),
        page('koleksi', 'Koleksi',
          section('catalog', 'katalog-koleksi', { title: 'Semua koleksi undangan', body: 'Cari tema atau saring jenis acaranya.', layout: 'grid', card: 'poster', columns: '3', search: true, sort: true, filters: true })),
        page('fitur', 'Fitur',
          section('chapters', 'cara-kerja', { style: 'split', eyebrow: 'Cara kerja', title: 'Empat langkah dari pilih desain sampai dibagikan', body: '', items: [
            { title: 'Pilih desain', body: 'Tentukan koleksi dan palet yang paling dekat dengan suasana acara.' },
            { title: 'Kirim detail acara', body: 'Isi nama, tanggal, lokasi, dan cerita singkat pasangan.' },
            { title: 'Kami sesuaikan', body: 'Tim menyiapkan tautan undangan dan memeriksa detailnya.' },
            { title: 'Bagikan tautan', body: 'Kirim lewat chat atau pasang kode QR di kartu cetak.' },
          ] }),
          section('text', 'catatan-fitur', { title: 'Bisa edit sendiri setelah jadi', body: 'Setelah undangan aktif, kamu mendapat akses untuk mengganti teks, menambah foto, dan menutup RSVP kapan saja. Tautan undangan berlaku sampai tiga bulan setelah acara.', tone: 'white' })),
        page('tanya-jawab', 'Tanya jawab',
          section('faq', 'faq-edit-undangan', { question: 'Apakah saya bisa mengedit sendiri?', answer: 'Bisa. Setelah undangan aktif, kamu mendapat halaman pengelola untuk mengganti teks, foto, dan jadwal acara.' }),
          section('faq', 'faq-aktif', { question: 'Berapa lama tautan undangan aktif?', answer: 'Tautan aktif sampai tiga bulan setelah tanggal acara, dan bisa diperpanjang dengan biaya kecil.' }),
          section('faq', 'faq-custom', { question: 'Bisakah minta desain khusus?', answer: 'Bisa. Kirim referensi suasana dan warna favorit, kami buatkan penawaran desain khusus.' }),
          section('contact', 'kontak-undangan', { title: 'Konsultasi desain undangan', body: 'Ceritakan tema acaramu, kami bantu pilih koleksi yang paling pas.' })),
      ],
    };
  },
  demo(): ModularStorefront {
    const site = undanganDigital.create({
      title: 'Undangan pernikahan yang elegan, cukup dibagikan lewat satu tautan.',
      description: 'Desain botani klasik dengan foto lengkung, RSVP tamu, peta lokasi, dan musik latar yang bisa disesuaikan.',
    });
    site.header.brand = 'Undangan Digital';
    site.footer = { title: 'Undangan Digital', body: 'Template undangan digital untuk pernikahan dan acara.', links: true, email: '', buttonLabel: 'Lihat koleksi', buttonLink: 'page:koleksi' };
    return {
      slug: 'undangan-digital', name: 'Undangan Digital', config: { schemaVersion: 2, theme: { accent: 'violet' }, site },
      offers: [
        { slug: 'undangan-rustic', name: 'Undangan Pernikahan Rustic Garden', description: 'Tema botani dengan bingkai lengkung, galeri foto, RSVP, dan peta lokasi acara.', type: 'DIGITAL', priceIdr: 149000 },
        { slug: 'undangan-adat-modern', name: 'Undangan Pernikahan Adat Modern', description: 'Perpaduan motif adat dan tata letak modern dengan warna earth tone yang hangat.', type: 'DIGITAL', priceIdr: 179000 },
        { slug: 'undangan-acara-kantor', name: 'Undangan Acara Kantor & Seminar', description: 'Template undangan formal untuk seminar, gathering, dan acara perusahaan dengan RSVP.', type: 'DIGITAL', priceIdr: 99000 },
      ],
    };
  },
};

const aset3d: Template = {
  id: 'aset-3d',
  name: 'Aset 3D',
  tagline: 'Toko model 3D bergaya blueprint: biru cetak biru, lime wireframe, dan grid teknis.',
  description: 'Hero dengan tile bento perspektif wireframe dan foto abstrak 3D, katalog berlabel kode, angka teknis, galeri bingkai wireframe, dan struktur folder bernomor. Pas untuk model 3D, tekstur PBR, dan scene AR.',
  category: 'Aset 3D & AR',
  tags: ['Model 3D', 'Tekstur', 'AR'],
  palette: 'blueprint',
  typeface: 'tech',
  vibe: 'cool',
  create({ title, description }): StoreSite {
    return {
      template: 'aset-3d',
      appearance: { typeface: 'tech', spacing: 'compact', palette: 'blueprint', radius: 'sharp', motion: 'subtle' },
      header: { brand: '', style: 'mark', links: true, sticky: true, buttonLabel: 'Lihat aset', buttonLink: 'page:katalog' },
      footer: { title: '', body: 'Model 3D, tekstur PBR, dan scene AR siap pakai untuk proyek digital.', links: true, email: '', buttonLabel: '', buttonLink: '' },
      pages: [
        page('home', 'Beranda',
          section('hero', 'hero-3d', { eyebrow: 'Model 3D, tekstur & AR', title, body: description, image: photo('1618005198919-d3d4b5a92ead', 1400), artwork: 'bento', layout: 'split', buttonLabel: 'Jelajahi aset', buttonLink: 'page:katalog' }),
          section('catalog', 'katalog-beranda', { title: 'Aset terbaru', body: 'Model siap pakai dengan topologi rapi dan skala nyata.', layout: 'grid', card: 'cover', columns: '3', search: false }),
          section('stats', 'angka-3d', { tone: 'white', items: [
            { value: '48', label: 'Model 3D' }, { value: '2K–4K', label: 'Resolusi tekstur' },
            { value: 'GLB · FBX', label: 'Format berkas' }, { value: '14', label: 'Scene AR siap pakai' },
          ] }),
          section('gallery', 'wireframe-galeri', { style: 'frames', eyebrow: 'Pratinjau', title: 'Wireframe dan hasil render', body: '', items: [
            { title: 'Bentuk dasar', caption: 'Topologi quad rapi, siap di-sculpt', image: photo('1626544827763-d516dce335e2', 900) },
            { title: 'Permukaan organik', caption: 'Normal map dan tekstur PBR', image: photo('1617791160536-598cf32026fb', 900) },
            { title: 'Gradien latar', caption: 'HDRI dan backdrop siap render', image: photo('1614850523060-8da1d56ae167', 900) },
          ] }),
          section('chapters', 'isi-paket', { style: 'list', eyebrow: 'Struktur folder', title: 'Rapi sejak dari unduhan', body: '', items: [
            { title: '01_Models', body: 'Berkas GLB dan FBX dengan skala dunia nyata.' },
            { title: '02_Textures', body: 'Albedo, roughness, metallic, dan normal map 4K.' },
            { title: '03_Materials', body: 'Material siap pakai untuk Blender, Unity, dan Unreal.' },
            { title: '04_AR_Scenes', body: 'Scene AR ringan dengan panduan penempatan.' },
          ] }),
          section('faq', 'faq-format-3d', { question: 'Format apa yang tersedia?', answer: 'Setiap paket berisi GLB dan FBX, tekstur PNG 2K sampai 4K, serta berkas material untuk aplikasi 3D populer.' }),
          section('faq', 'faq-lisensi-3d', { question: 'Boleh dipakai untuk proyek klien?', answer: 'Boleh. Lisensi mencakup proyek pribadi dan komersial, termasuk pekerjaan klien, kecuali menjual ulang model aslinya.' })),
        page('katalog', 'Katalog',
          section('catalog', 'katalog-utama', { title: 'Semua aset 3D', body: 'Cari nama aset atau saring jenisnya.', layout: 'grid', card: 'cover', columns: '3', search: true, sort: true, filters: true })),
        page('spesifikasi', 'Spesifikasi',
          section('text', 'spesifikasi-3d', { title: 'Standar teknis setiap aset', body: 'Semua model memakai satuan meter, pivot di dasar objek, dan skala 1:1. Tekstur disimpan dalam ruang warna yang benar sehingga hasil render konsisten di berbagai mesin.\n\nSetiap berkas disertai catatan jumlah poligon dan kebutuhan memori perkiraan.', tone: 'white' }),
          section('chapters', 'alur-impor', { style: 'split', eyebrow: 'Alur impor', title: 'Empat langkah memakai aset di proyekmu', body: '', items: [
            { title: 'Unduh & ekstrak', body: 'Simpan folder sesuai struktur agar material tetap tertaut.' },
            { title: 'Impor model', body: 'Seret berkas GLB atau FBX ke scene proyekmu.' },
            { title: 'Pasang tekstur', body: 'Gunakan berkas material siap pakai atau hubungkan tekstur manual.' },
            { title: 'Atur skala & cahaya', body: 'Periksa skala 1:1 lalu sesuaikan pencahayaan dengan scene.' },
          ] }),
          section('contact', 'kontak-3d', { title: 'Butuh aset khusus untuk proyek?', body: 'Ceritakan kebutuhan model atau tekstur, kami bantu membuat atau menyesuaikan asetnya.' })),
        page('tanya-jawab', 'Tanya jawab',
          section('faq', 'faq-kompatibel', { question: 'Aplikasi apa yang didukung?', answer: 'Berkas GLB dan FBX dapat dibuka di sebagian besar aplikasi 3D populer. Berkas material tersedia untuk Blender, Unity, dan Unreal.' }),
          section('faq', 'faq-pembaruan', { question: 'Apakah aset mendapat pembaruan?', answer: 'Perbaikan topologi dan tambahan tekstur untuk paket yang sama dikirim tanpa biaya tambahan.' }),
          section('faq', 'faq-refund', { question: 'Bagaimana jika berkas tidak bisa dibuka?', answer: 'Hubungi kami dalam tujuh hari setelah pembelian dengan menyertakan detail aplikasi. Kami bantu perbaiki atau kembalikan dana.' })),
      ],
    };
  },
  demo(): ModularStorefront {
    const site = aset3d.create({
      title: 'Model 3D dan tekstur siap render, tanpa mulai dari kubus kosong.',
      description: 'Kit model produk, tekstur PBR, dan scene AR dengan topologi rapi, skala nyata, dan material siap pakai.',
    });
    site.header.brand = 'Aset 3D';
    site.footer = { title: 'Aset 3D', body: 'Model 3D, tekstur PBR, dan scene AR siap pakai.', links: true, email: '', buttonLabel: 'Lihat spesifikasi', buttonLink: 'page:spesifikasi' };
    return {
      slug: 'aset-3d', name: 'Aset 3D', config: { schemaVersion: 2, theme: { accent: 'violet' }, site },
      offers: [
        { slug: 'kit-model-produk-3d', name: 'Kit Model Produk 3D', description: 'Dua puluh model produk siap pakai dengan topologi quad, UV rapi, dan material dasar.', type: 'DIGITAL', priceIdr: 249000 },
        { slug: 'tekstur-pbr-alam', name: 'Tekstur PBR Alam & Batu', description: 'Lima puluh tekstur seamless 4K: batu, kayu, tanah, dan lumut untuk material realistis.', type: 'DIGITAL', priceIdr: 129000 },
        { slug: 'scene-ar-pameran', name: 'Scene AR Pameran Mini', description: 'Empat belas scene AR ringan untuk memamerkan produk di ruang nyata lewat browser.', type: 'DIGITAL', priceIdr: 179000 },
      ],
    };
  },
};

const jurnalKalma: Template = {
  id: 'jurnal-kalma',
  name: 'Jurnal Kalma',
  tagline: 'Toko jurnal digital bergaya tenang: banyak ruang kosong, sage lembut, dan artwork buku terbuka.',
  description: 'Hero terang dengan artwork buku terbuka dan foto meja menulis, katalog kartu lembut, kutipan bergaris tipis, daftar bab dua kolom, galeri suasana, dan ritual menulis. Pas untuk jurnal refleksi, kartu prompt, dan lembar evaluasi.',
  category: 'Jurnal & refleksi digital',
  tags: ['Jurnal', 'Refleksi', 'Printable'],
  palette: 'still',
  typeface: 'modern',
  vibe: 'light',
  create({ title, description }): StoreSite {
    return {
      template: 'jurnal-kalma',
      appearance: { typeface: 'modern', spacing: 'relaxed', palette: 'still', radius: 'soft', motion: 'subtle' },
      header: { brand: '', style: 'text', links: true, sticky: false, buttonLabel: 'Mulai menulis', buttonLink: 'page:jurnal' },
      footer: { title: '', body: 'Jurnal digital dan lembar refleksi untuk merawat pikiran dengan cara sederhana.', links: true, email: '', buttonLabel: '', buttonLink: '' },
      pages: [
        page('home', 'Beranda',
          section('hero', 'hero-kalma', { eyebrow: 'Jurnal & refleksi digital', title, body: description, image: photo('1471107191679-f26174d2d41e', 1400), artwork: 'journal', layout: 'split', buttonLabel: 'Lihat jurnal', buttonLink: 'page:jurnal' }),
          section('catalog', 'jurnal-beranda', { title: 'Jurnal & lembar pilihan', body: 'Alat reflektif yang tidak membuatmu merasa sedang mengerjakan tugas.', layout: 'grid', card: 'cover', columns: '3', search: false }),
          section('quote', 'quote-kalma', { quote: 'Menulis sepuluh menit sehari mengubah cara kamu mendengar dirimu sendiri.', name: 'Kalma', role: 'Catatan pendiri', tone: 'white' }),
          section('chapters', 'isi-jurnal', { style: 'split', eyebrow: 'Di dalam jurnal', title: 'Tiga bagian yang diulang setiap pekan', body: '', items: [
            { title: 'Menyapa hari', body: 'Tiga pertanyaan pembuka untuk memeriksa suasana hati.' },
            { title: 'Memetakan energi', body: 'Catatan singkat tentang hal yang mengisi dan menguras tenaga.' },
            { title: 'Refleksi pekan', body: 'Lembar tinjauan untuk melihat pola dan pelajaran.' },
            { title: 'Niat berikutnya', body: 'Satu langkah kecil yang ingin dibawa ke pekan depan.' },
          ] }),
          section('gallery', 'suasana-kalma', { style: 'tiles', eyebrow: 'Suasana', title: 'Ruang kecil untuk bernapas', body: '', items: [
            { title: 'Meja menulis', caption: 'Buku, pena, dan cahaya jendela', image: photo('1517842645767-c639042777db', 900) },
            { title: 'Jeda sejenak', caption: 'Berhenti sebentar sebelum melanjutkan', image: photo('1501139083538-0139583c060f', 900) },
            { title: 'Lembar kerja', caption: 'Halaman terstruktur yang mudah diisi', image: photo('1456735190827-d1262f71b8a3', 900) },
          ] }),
          section('faq', 'faq-kalma', { question: 'Apakah jurnal bisa dicetak?', answer: 'Bisa. Setiap jurnal tersedia dalam PDF A5 untuk dicetak di rumah dan versi digital yang bisa diisi di aplikasi catatan favoritmu.' })),
        page('jurnal', 'Jurnal',
          section('catalog', 'katalog-jurnal', { title: 'Semua jurnal & lembar', body: 'Pilih format yang paling nyaman untuk rutinitasmu.', layout: 'grid', card: 'cover', columns: '3', search: true, sort: true, filters: true })),
        page('praktik', 'Praktik',
          section('steps', 'cara-menulis', { style: 'timeline', eyebrow: 'Ritual 10 menit', title: 'Tiga langkah menulis jurnal yang tidak membosankan', body: '', items: [
            { title: 'Pilih waktu tetap', body: 'Sepuluh menit setelah bangun tidur atau sebelum tidur malam.' },
            { title: 'Tulis tanpa menyunting', body: 'Biarkan kalimat mengalir, jangan perbaiki ejaan saat menulis.' },
            { title: 'Baca ulang akhir pekan', body: 'Tandai satu kalimat yang paling terasa, lalu jadikan niat pekan depan.' },
          ] }),
          section('text', 'catatan-praktik', { title: 'Tidak ada cara menulis yang salah', body: 'Jurnal ini tidak menilai isi tulisanmu. Lewati bagian yang tidak relevan, ulangi bagian yang membantu, dan gunakan sesuai ritmemu sendiri.', tone: 'white' })),
        page('tanya-jawab', 'Tanya jawab',
          section('faq', 'faq-kalma-format', { question: 'Format apa yang saya terima?', answer: 'Setiap produk dikirim dalam PDF siap cetak dan berkas yang bisa diisi di aplikasi catatan digital.' }),
          section('faq', 'faq-kalma-waktu', { question: 'Berapa lama waktu yang dibutuhkan tiap hari?', answer: 'Sepuluh menit sudah cukup. Lembar pekanan bisa diisi sekali saat akhir pekan.' }),
          section('faq', 'faq-kalma-pembaruan', { question: 'Apakah lembar baru ditambahkan?', answer: 'Ya. Pembeli jurnal yang sama mendapat tambahan lembar musiman tanpa biaya tambahan.' })),
      ],
    };
  },
  demo(): ModularStorefront {
    const site = jurnalKalma.create({
      title: 'Sepuluh menit sehari untuk mendengar dirimu sendiri.',
      description: 'Jurnal refleksi, kartu prompt, dan lembar evaluasi dengan tata letak tenang yang mudah diisi setiap hari.',
    });
    site.header.brand = 'Jurnal Kalma';
    site.footer = { title: 'Jurnal Kalma', body: 'Jurnal digital dan lembar refleksi untuk merawat pikiran.', links: true, email: '', buttonLabel: 'Lihat ritual', buttonLink: 'page:praktik' };
    return {
      slug: 'jurnal-kalma', name: 'Jurnal Kalma', config: { schemaVersion: 2, theme: { accent: 'violet' }, site },
      offers: [
        { slug: 'jurnal-refleksi-90-hari', name: 'Jurnal Refleksi 90 Hari', description: 'Jurnal harian dengan prompt lembut, pelacak suasana hati, dan tinjauan pekanan.', type: 'DIGITAL', priceIdr: 69000 },
        { slug: 'kartu-prompt-harian', name: 'Kartu Prompt Harian (PDF)', description: 'Enam puluh kartu pertanyaan reflektif untuk dipilih acak setiap pagi.', type: 'DIGITAL', priceIdr: 39000 },
        { slug: 'lembar-evaluasi-kuartal', name: 'Lembar Evaluasi Kuartal', description: 'Empat lembar tinjauan tiga bulanan untuk menilai ritme kerja, energi, dan hubungan.', type: 'DIGITAL', priceIdr: 29000 },
      ],
    };
  },
};

const zinePanel: Template = {
  id: 'zine-panel',
  name: 'Panel Zine',
  tagline: 'Toko komik dan zine dengan print riso: kuning terang, garis tebal, dan rak geser.',
  description: 'Hero kuning bergaris tebal ala cetak riso, katalog rak geser horizontal, kartu cerita berbingkai komik, testimoni, dan kutipan. Pas untuk komik digital, zine esai visual, dan novel grafis pendek.',
  category: 'Komik & zine digital',
  tags: ['Komik', 'Zine', 'Novel grafis'],
  palette: 'riso',
  typeface: 'heavy',
  vibe: 'bold',
  create({ title, description }): StoreSite {
    return {
      template: 'zine-panel',
      appearance: { typeface: 'heavy', spacing: 'compact', palette: 'riso', radius: 'sharp', motion: 'full' },
      header: { brand: '', style: 'mark', links: true, sticky: true, buttonLabel: 'Baca sekarang', buttonLink: 'page:katalog' },
      footer: { title: '', body: 'Komik pendek, zine, dan novel grafis dari kreator independen.', links: true, email: '', buttonLabel: '', buttonLink: '' },
      pages: [
        page('home', 'Beranda',
          section('hero', 'hero-zine', { eyebrow: 'Komik & zine digital', title, body: description, image: photo('1544967082-d9d25d867d66', 1400), artwork: 'stack', layout: 'split', buttonLabel: 'Lihat rak', buttonLink: 'page:katalog' }),
          section('catalog', 'rak-beranda', { title: 'Rak terbaru', body: 'Komik pendek, zine esai visual, dan cetakan edisi terbatas.', layout: 'rack', card: 'poster', search: false }),
          section('chapters', 'daftar-cerita', { style: 'cards', eyebrow: 'Daftar cerita', title: 'Tiga cerita dalam edisi perdana', body: '', items: [
            { title: 'Penjaga Kota Tua', body: 'Komik 32 halaman tentang penjaga menara jam dan kota yang lupa berdenyut.' },
            { title: 'Warung Jam 24', body: 'Zine esai visual tentang warung kopi yang tidak pernah tutup.' },
            { title: 'Sinyal Terakhir', body: 'Novel grafis pendek tentang pesan radio dari stasiun yang sudah lama sepi.' },
          ] }),
          section('feature', 'sorotan-zine', { eyebrow: 'Langganan', title: 'Terima zine baru setiap bulan, hemat 20%', body: 'Berlangganan tiga edisi berikutnya dan dapatkan lembar cetak bonus.', tone: 'lime', layout: 'row', buttonLabel: 'Lihat langganan', buttonLink: 'page:katalog' }),
          section('testimonials', 'kata-pembaca', { eyebrow: 'Kata pembaca', title: 'Bacaan sekali duduk yang tinggal di kepala', items: [
            { quote: 'Panel-panelnya rapi dan ceritanya tidak bertele-tele. Selesai baca langsung ingin edisi berikutnya.', name: 'Naufal R.', role: 'Pembaca komik' },
            { quote: 'Zine-nya datang dengan warna yang berani. Enak dibaca di tablet maupun dicetak.', name: 'Laras W.', role: 'Ilustrator' },
          ] }),
          section('quote', 'quote-zine', { quote: 'Komik yang baik membuat satu halaman terasa seperti satu menit yang lengkap.', name: 'Panel Zine', role: 'Catatan editor', tone: 'lime' })),
        page('katalog', 'Katalog',
          section('catalog', 'katalog-komik', { title: 'Semua komik & zine', body: 'Cari judul atau saring formatnya.', layout: 'grid', card: 'poster', columns: '3', search: true, sort: true, filters: true })),
        page('edisi', 'Edisi',
          section('chapters', 'isi-edisi', { style: 'list', eyebrow: 'Edisi cetak & digital', title: 'Apa yang kamu dapat', body: '', items: [
            { title: 'PDF resolusi cetak', body: 'Ukuran A5 dengan warna yang sudah disiapkan untuk cetak.' },
            { title: 'EPUB nyaman di ponsel', body: 'Panel disusun ulang agar tetap terbaca di layar kecil.' },
            { title: 'Lembar sketsa bonus', body: 'Sketsa awal dan catatan proses dari kreator.' },
            { title: 'Audio commentary', body: 'Rekaman pendek tentang ide di balik cerita.' },
          ] }),
          section('text', 'catatan-edisi', { title: 'Dibuat dengan tangan, diunggah dengan rapi', body: 'Semua komik dan zine ditulis, digambar, dan ditata sendiri oleh kreator. Versi digital dikirim setelah pembayaran terkonfirmasi, sedangkan versi cetak tersedia lewat mitra percetakan terdekat.', tone: 'white' })),
        page('tanya-jawab', 'Tanya jawab',
          section('faq', 'faq-zine-digital', { question: 'Apakah ada versi cetak?', answer: 'Edisi tertentu tersedia dalam versi cetak terbatas. Versi digital selalu tersedia dan bisa kamu cetak sendiri untuk koleksi pribadi.' }),
          section('faq', 'faq-zine-langganan', { question: 'Bagaimana langganan bekerja?', answer: 'Setelah berlangganan, kamu menerima tautan unduhan untuk tiga edisi berikutnya begitu masing-masing rilis.' }),
          section('faq', 'faq-zine-lisensi', { question: 'Boleh dipakai untuk apa?', answer: 'Untuk bacaan pribadi dan koleksi. Menjual ulang atau mengunggah ulang berkasnya ke publik tidak diperbolehkan.' }),
          section('contact', 'kontak-zine', { title: 'Kolaborasi atau pesan khusus?', body: 'Kreator yang ingin menerbitkan zine lewat Panel atau pembaca yang ingin pesan edisi khusus bisa menghubungi kami.' })),
      ],
    };
  },
  demo(): ModularStorefront {
    const site = zinePanel.create({
      title: 'Komik pendek dan zine yang berani, rapi, dan selesai dalam sekali duduk.',
      description: 'Kumpulan cerita bergambar original dari kreator independen, tersedia dalam PDF cetak dan EPUB untuk ponsel.',
    });
    site.header.brand = 'Panel Zine';
    site.footer = { title: 'Panel Zine', body: 'Komik pendek, zine, dan novel grafis dari kreator independen.', links: true, email: '', buttonLabel: 'Tentang edisi', buttonLink: 'page:edisi' };
    return {
      slug: 'zine-panel', name: 'Panel Zine', config: { schemaVersion: 2, theme: { accent: 'violet' }, site },
      offers: [
        { slug: 'komik-penjaga-kota-tua', name: 'Komik Penjaga Kota Tua — Vol. 1', description: 'Komik 32 halaman tentang penjaga menara jam yang menyimpan rahasia kota.', type: 'DIGITAL', priceIdr: 45000 },
        { slug: 'zine-kota-kecil', name: 'Zine Esai Visual: Kota Kecil', description: 'Zine 24 halaman berisi catatan perjalanan dan ilustrasi kota-kota kecil.', type: 'DIGITAL', priceIdr: 35000 },
        { slug: 'komik-sinyal-terakhir', name: 'Komik Sinyal Terakhir', description: 'Novel grafis pendek tentang radio tua yang menangkap pesan dari masa depan.', type: 'DIGITAL', priceIdr: 39000 },
        { slug: 'langganan-panel', name: 'Langganan Panel 3 Edisi', description: 'Tiga zine berikutnya dikirim otomatis ke akunmu, plus lembar cetak bonus.', type: 'DIGITAL', priceIdr: 99000 },
      ],
    };
  },
};

const bingkaiStok: Template = {
  id: 'bingkai-stok',
  name: 'Bingkai Stok',
  tagline: 'Toko foto stok bergaya galeri: hero imersif, masonry tanpa bingkai, dan label kurator.',
  description: 'Hero imersif penuh foto, katalog masonry dengan keterangan ala museum, deretan angka lisensi, dan kutipan kurator. Pas untuk foto stok, ilustrasi berlisensi, dan arsip visual untuk merek.',
  category: 'Foto stok & ilustrasi',
  tags: ['Foto stok', 'Lisensi', 'Editorial'],
  palette: 'gallery',
  typeface: 'modern',
  vibe: 'cool',
  create({ title, description }): StoreSite {
    return {
      template: 'bingkai-stok',
      appearance: { typeface: 'modern', spacing: 'relaxed', palette: 'gallery', radius: 'sharp', motion: 'subtle' },
      header: { brand: '', style: 'text', links: true, sticky: false, buttonLabel: 'Jelajahi arsip', buttonLink: 'page:arsip' },
      footer: { title: '', body: 'Foto stok dan ilustrasi berlisensi untuk proyek pribadi maupun komersial.', links: true, email: '', buttonLabel: '', buttonLink: '' },
      pages: [
        page('home', 'Beranda',
          section('hero', 'hero-bingkai', { eyebrow: 'Foto stok & ilustrasi', title, body: description, image: photo('1501785888041-af3ef285b470', 1600), artwork: 'none', layout: 'immersive', buttonLabel: 'Jelajahi arsip', buttonLink: 'page:arsip' }),
          section('catalog', 'arsip-beranda', { title: 'Pilihan kurator pekan ini', body: 'Gambar beresolusi tinggi dengan lisensi jelas untuk proyek pribadi dan komersial.', layout: 'masonry', card: 'poster', search: false }),
          section('stats', 'angka-bingkai', { tone: 'white', items: [
            { value: '12 rb+', label: 'Foto & ilustrasi' }, { value: '4K', label: 'Resolusi terbesar' },
            { value: '1 lisensi', label: 'Untuk semua media' }, { value: '0 atribusi', label: 'Tidak wajib mencantumkan' },
          ] }),
          section('feature', 'sorotan-bingkai', { eyebrow: 'Lisensi sederhana', title: 'Satu lisensi, bebas dipakai di semua media', body: 'Pakai untuk situs, presentasi, kemasan, dan kampanye klien tanpa biaya tambahan per media.', tone: 'blue', layout: 'row', buttonLabel: 'Baca lisensi', buttonLink: 'page:lisensi' }),
          section('quote', 'quote-bingkai', { quote: 'Gambar yang baik tidak berteriak, ia membuat pesanmu terdengar jelas.', name: 'Bingkai', role: 'Kurator arsip', tone: 'white' })),
        page('arsip', 'Arsip',
          section('catalog', 'katalog-arsip', { title: 'Arsip lengkap', body: 'Saring kategori atau cari suasana yang kamu butuhkan.', layout: 'masonry', card: 'poster', search: true, sort: true, filters: true })),
        page('lisensi', 'Lisensi',
          section('text', 'lisensi-bingkai', { title: 'Lisensi pemakaian', body: 'Satu pembelian memberi hak pakai untuk satu kreator atau satu tim kecil di semua media: situs, media sosial, presentasi, kemasan, dan materi cetak.\n\nKamu tidak wajib mencantumkan atribusi, tetapi tidak boleh menjual ulang atau mendistribusikan berkas aslinya sebagai stok.', tone: 'white' }),
          section('faq', 'faq-lisensi-bingkai', { question: 'Apakah lisensi mencakup pemakaian komersial?', answer: 'Ya. Foto dan ilustrasi boleh dipakai untuk kampanye merek, produk berbayar, dan pekerjaan klien selama bukan menjual ulang berkas aslinya.' }),
          section('contact', 'kontak-bingkai', { title: 'Butuh lisensi extended?', body: 'Untuk pemakaian di banyak merek atau produk cetak massal, hubungi kami untuk lisensi extended.' })),
        page('tentang', 'Tentang',
          section('text', 'tentang-bingkai', { title: 'Tentang Bingkai', body: 'Bingkai adalah arsip foto dan ilustrasi yang dikurasi manual. Setiap gambar melewati pemeriksaan resolusi, ketajaman, dan kejelasan hak pakai sebelum masuk ke katalog.', tone: 'white' }),
          section('steps', 'cara-unduh', { style: 'compact', eyebrow: 'Cara unduh', title: 'Tiga langkah memakai gambar di proyekmu', body: '', items: [
            { title: 'Pilih gambar', body: 'Buka halaman penawaran untuk melihat resolusi dan varian potongan.' },
            { title: 'Unduh berkas', body: 'Tautan unduhan resolusi tinggi tersedia setelah pemesanan terkonfirmasi.' },
            { title: 'Pakai di proyek', body: 'Simpan bukti lisensi untuk arsip tim atau klien.' },
          ] })),
      ],
    };
  },
  demo(): ModularStorefront {
    const site = bingkaiStok.create({
      title: 'Arsip visual yang membuat karyamu terlihat lebih mahal.',
      description: 'Foto stok dan ilustrasi kurasi dengan resolusi tinggi, warna konsisten, dan lisensi sederhana untuk semua media.',
    });
    site.header.brand = 'Bingkai';
    site.footer = { title: 'Bingkai', body: 'Foto stok dan ilustrasi berlisensi untuk proyek pribadi dan komersial.', links: true, email: '', buttonLabel: 'Baca lisensi', buttonLink: 'page:lisensi' };
    return {
      slug: 'bingkai-stok', name: 'Bingkai', config: { schemaVersion: 2, theme: { accent: 'violet' }, site },
      offers: [
        { slug: 'foto-jalanan-kota', name: 'Paket 50 Foto Jalanan Kota', description: 'Lima puluh foto jalanan kota beresolusi tinggi untuk kampanye dan editorial.', type: 'DIGITAL', priceIdr: 149000 },
        { slug: 'ilustrasi-botani-vintage', name: 'Ilustrasi Botani Vintage', description: 'Dua puluh ilustrasi bunga dan daun bergaya klasik untuk kemasan dan undangan.', type: 'DIGITAL', priceIdr: 129000 },
        { slug: 'foto-makanan-merek', name: 'Lisensi Foto Makanan untuk Merek', description: 'Koleksi foto makanan bergaya hangat untuk menu, media sosial, dan katalog produk.', type: 'DIGITAL', priceIdr: 199000 },
      ],
    };
  },
};

const lisensiBeat: Template = {
  id: 'lisensi-beat',
  name: 'Lisensi Beat',
  tagline: 'Toko beat dan jingle bergaya piringan vinyl: krem hangat, kartu album horizontal, dan artwork waveform.',
  description: 'Hero dengan waveform dan piringan vinyl, kartu produk horizontal seperti sampul album, angka teknis, langkah lisensi, serta kutipan produser. Pas untuk beat, lagu, jingle, dan paket lisensi musik.',
  category: 'Beat & lisensi musik',
  tags: ['Beat', 'Jingle', 'Lisensi'],
  palette: 'vinyl',
  typeface: 'heavy',
  vibe: 'warm',
  create({ title, description }): StoreSite {
    return {
      template: 'lisensi-beat',
      appearance: { typeface: 'heavy', spacing: 'compact', palette: 'vinyl', radius: 'sharp', motion: 'full' },
      header: { brand: '', style: 'mark', links: true, sticky: true, buttonLabel: 'Jelajahi beat', buttonLink: 'page:katalog' },
      footer: { title: '', body: 'Beat, loop, dan jingle dengan lisensi jelas untuk kreator dan merek.', links: true, email: '', buttonLabel: '', buttonLink: '' },
      pages: [
        page('home', 'Beranda',
          section('hero', 'hero-beat', { eyebrow: 'Beat & lisensi musik', title, body: description, image: photo('1598653222000-6b7b7a552625', 1400), artwork: 'wave', layout: 'split', buttonLabel: 'Jelajahi beat', buttonLink: 'page:katalog' }),
          section('catalog', 'katalog-beranda', { title: 'Rilis terbaru', body: 'Beat, loop, dan jingle siap pakai dengan lisensi yang mudah dipahami.', layout: 'grid', card: 'cover', columns: '2', search: false }),
          section('stats', 'angka-beat', { tone: 'white', items: [
            { value: '140–90', label: 'Rentang BPM' }, { value: '320 kbps', label: 'Kualitas WAV & MP3' },
            { value: '3 jenis', label: 'Lisensi tersedia' }, { value: '24 jam', label: 'Pengiriman file' },
          ] }),
          section('steps', 'cara-lisensi', { style: 'compact', eyebrow: 'Cara beli', title: 'Tiga langkah beat siap dipakai', body: '', items: [
            { title: 'Pilih beat', body: 'Dengarkan pratinjau dan periksa tempo, nada, serta suasana.' },
            { title: 'Pilih lisensi', body: 'Sesuaikan cakupan pemakaian dengan skala proyekmu.' },
            { title: 'Terima file & sertifikat', body: 'Unduh WAV, MP3, dan sertifikat lisensi setelah pembayaran terkonfirmasi.' },
          ] }),
          section('quote', 'quote-beat', { quote: 'Beat yang tepat membuat lirik sederhana terdengar seperti lagu utuh.', name: 'Lisensi Beat', role: 'Catatan produser', tone: 'lime' })),
        page('katalog', 'Katalog',
          section('catalog', 'katalog-utama', { title: 'Semua beat & jingle', body: 'Cari judul atau urutkan sesuai tempo dan harga.', layout: 'grid', card: 'cover', columns: '2', search: true, sort: true, filters: true })),
        page('lisensi', 'Lisensi',
          section('text', 'lisensi-teks', { title: 'Lisensi yang mudah dipahami', body: 'Setiap beat memiliki tiga pilihan lisensi. Semua lisensi memberi hak untuk memakai beat dalam karya barumu, dengan batas jumlah penayangan dan pendapatan yang jelas.\n\nKredit produser tidak wajib, tetapi selalu dihargai. Beat eksklusif dijual sekali dan ditarik dari katalog setelah terjual.', tone: 'white' }),
          section('chapters', 'jenis-lisensi', { style: 'split', eyebrow: 'Jenis lisensi', title: 'Pilih lisensi sesuai skala pemakaian', body: '', items: [
            { title: 'Basic', body: 'Untuk karya pribadi dan rilisan mandiri dengan penayangan terbatas.' },
            { title: 'Premium', body: 'Untuk rilisan berbayar dan konten merek dengan batas penayangan lebih besar.' },
            { title: 'Eksklusif', body: 'Hak pakai penuh tanpa batas, beat ditarik dari katalog setelah pembelian.' },
            { title: 'Custom jingle', body: 'Dibuat khusus sesuai brief, durasi, dan suasana merekmu.' },
          ] })),
        page('bantuan', 'Bantuan',
          section('faq', 'faq-stem', { question: 'Apakah saya mendapat berkas stem?', answer: 'Semua lisensi berisi WAV dan MP3. Berkas stem terpisah tersedia untuk lisensi Premium dan Eksklusif.' }),
          section('faq', 'faq-revisi', { question: 'Bisakah minta perubahan aransemen?', answer: 'Untuk jingle dan paket custom, satu putaran revisi aransemen sudah termasuk. Perubahan tambahan dihitung per paket.' }),
          section('faq', 'faq-sertifikat', { question: 'Apakah lisensi disertai sertifikat?', answer: 'Ya. Setiap pembelian menyertakan sertifikat lisensi PDF dengan nama pembeli dan cakupan hak pakai.' }),
          section('contact', 'kontak-beat', { title: 'Butuh beat atau jingle khusus?', body: 'Ceritakan referensi suasana dan durasi yang kamu butuhkan, kami bantu buatkan penawaran.' })),
      ],
    };
  },
  demo(): ModularStorefront {
    const site = lisensiBeat.create({
      title: 'Beat dan jingle yang siap mengangkat karyamu ke level berikutnya.',
      description: 'Rilis beat lo-fi, hip-hop, dan jingle iklan dengan kualitas studio dan pilihan lisensi yang transparan.',
    });
    site.header.brand = 'Lisensi Beat';
    site.footer = { title: 'Lisensi Beat', body: 'Beat, loop, dan jingle dengan lisensi jelas untuk kreator dan merek.', links: true, email: '', buttonLabel: 'Baca lisensi', buttonLink: 'page:lisensi' };
    return {
      slug: 'lisensi-beat', name: 'Lisensi Beat', config: { schemaVersion: 2, theme: { accent: 'violet' }, site },
      offers: [
        { slug: 'beat-senja-betawi', name: 'Beat Senja Betawi — Full License', description: 'Beat 88 BPM bernuansa gamelan modern dengan stem lengkap dan lisensi premium.', type: 'DIGITAL', priceIdr: 249000 },
        { slug: 'paket-beat-lofi', name: 'Paket 5 Beat Lo-Fi', description: 'Lima beat santai untuk konten, podcast, dan rilisan mandiri dengan lisensi basic.', type: 'DIGITAL', priceIdr: 399000 },
        { slug: 'jingle-iklan-15-detik', name: 'Jingle Iklan 15 Detik', description: 'Jingle khusus untuk radio dan media sosial, termasuk satu revisi aransemen.', type: 'DIGITAL', priceIdr: 149000 },
      ],
    };
  },
};

const cvPortofolio: Template = {
  id: 'cv-portofolio',
  name: 'CV & Portofolio',
  tagline: 'Toko template CV bergaya koran klasik: kertas koran, garis ganda, dan iklan dua kolom.',
  description: 'Hero bergaya lembar resume bertumpuk di atas foto meja kerja, katalog iklan dua kolom, angka format berkas, daftar isi paket, dan kutipan editor. Pas untuk template CV, resume, portofolio, dan surat lamaran.',
  category: 'Template CV & portofolio',
  tags: ['CV', 'Resume', 'Portofolio'],
  palette: 'classified',
  typeface: 'classic',
  vibe: 'bold',
  create({ title, description }): StoreSite {
    return {
      template: 'cv-portofolio',
      appearance: { typeface: 'classic', spacing: 'compact', palette: 'classified', radius: 'sharp', motion: 'subtle' },
      header: { brand: '', style: 'text', links: true, sticky: true, buttonLabel: 'Ambil template', buttonLink: 'page:katalog' },
      footer: { title: '', body: 'Template CV, resume, dan portofolio siap edit untuk melamar kerja dan menawarkan jasa.', links: true, email: '', buttonLabel: '', buttonLink: '' },
      pages: [
        page('home', 'Beranda',
          section('hero', 'hero-cv', { eyebrow: 'Template CV & portofolio', title, body: description, image: photo('1497032628192-86f99bcd76bc', 1400), artwork: 'stack', layout: 'split', buttonLabel: 'Pilih template', buttonLink: 'page:katalog' }),
          section('catalog', 'katalog-beranda', { title: 'Iklan terbaru', body: 'Template CV dan portofolio siap edit untuk berbagai industri.', layout: 'grid', card: 'minimal', columns: '2', search: false }),
          section('stats', 'angka-cv', { tone: 'white', items: [
            { value: '24', label: 'Desain halaman' }, { value: 'ATS', label: 'Ramah sistem seleksi' },
            { value: 'DOCX · PDF', label: 'Format berkas' }, { value: '3 menit', label: 'Ganti data & kirim' },
          ] }),
          section('chapters', 'isi-paket', { style: 'list', eyebrow: 'Isi paket', title: 'Semua yang kamu butuhkan untuk melamar', body: '', items: [
            { title: 'CV satu halaman', body: 'Format ringkas untuk lamaran awal dan job fair.' },
            { title: 'Resume dua halaman', body: 'Ruang lebih untuk pengalaman dan pencapaian terukur.' },
            { title: 'Portofolio proyek', body: 'Halaman studi kasus dengan struktur masalah, proses, dan hasil.' },
            { title: 'Surat lamaran', body: 'Template surat yang bisa disesuaikan dengan posisi target.' },
          ] }),
          section('quote', 'quote-cv', { quote: 'CV yang rapi tidak menjamin diterima, tapi membuat orang ingin membacanya.', name: 'CV & Portofolio', role: 'Catatan editor', tone: 'white' }),
          section('faq', 'faq-format-cv', { question: 'Apakah bisa diedit di Word dan Google Docs?', answer: 'Bisa. Setiap paket menyertakan berkas DOCX, PDF contoh, dan tautan salinan Google Docs yang bisa langsung diedit.' }),
          section('faq', 'faq-ats', { question: 'Apakah ramah sistem ATS?', answer: 'Desain utama memakai struktur kolom tunggal, judul standar, dan tanpa tabel tersembunyi sehingga mudah dibaca sistem seleksi.' })),
        page('katalog', 'Katalog',
          section('catalog', 'katalog-utama', { title: 'Semua template', body: 'Cari berdasarkan profesi atau saring jenis dokumen.', layout: 'grid', card: 'minimal', columns: '2', search: true, sort: true, filters: true })),
        page('panduan', 'Panduan',
          section('chapters', 'urutan-lamar', { style: 'cards', eyebrow: 'Panduan singkat', title: 'Urutan dokumen yang dilirik perekrut', items: [
            { title: '1 · CV ringkas', body: 'Satu halaman berisi posisi target, pengalaman inti, dan keahlian.' },
            { title: '2 · Portofolio', body: 'Dua sampai tiga studi kasus yang relevan dengan posisi.' },
            { title: '3 · Surat lamaran', body: 'Paragraf pembuka yang menyebut posisi dan alasan melamar.' },
            { title: '4 · Bukti pendukung', body: 'Sertifikat atau rekomendasi, dilampirkan bila diminta.' },
          ] }),
          section('text', 'catatan-panduan', { title: 'Satu halaman sering lebih dari cukup', body: 'Perekrut membaca CV rata-rata kurang dari satu menit. Letakkan pengalaman paling relevan di bagian atas, gunakan angka untuk menunjukkan hasil, dan simpan versi PDF agar tata letak tidak bergeser.', tone: 'white' })),
        page('bantuan', 'Bantuan',
          section('faq', 'faq-font', { question: 'Font apa yang dipakai?', answer: 'Template memakai pasangan font standar sistem yang aman di semua komputer, sehingga tampilan tidak berubah saat dibuka di perangkat lain.' }),
          section('faq', 'faq-foto', { question: 'Apakah harus memakai foto?', answer: 'Tidak wajib. Setiap template punya versi tanpa foto untuk lamaran di negara atau perusahaan yang tidak mengharapkan foto.' }),
          section('faq', 'faq-kustom', { question: 'Bisakah minta warna sesuai merek pribadi?', answer: 'Bisa. Setiap paket menyertakan panduan mengganti warna aksen utama, dan kami menerima permintaan penyesuaian khusus.' }),
          section('contact', 'kontak-cv', { title: 'Minta rekomendasi template', body: 'Ceritakan posisi yang kamu incar dan pengalamanmu, kami bantu pilih template yang paling pas.' })),
      ],
    };
  },
  demo(): ModularStorefront {
    const site = cvPortofolio.create({
      title: 'CV dan portofolio yang membuat perekrut berhenti menggulir.',
      description: 'Template CV, resume, dan portofolio siap edit dengan tata letak rapi, ramah ATS, dan panduan penulisan singkat.',
    });
    site.header.brand = 'CV & Portofolio';
    site.footer = { title: 'CV & Portofolio', body: 'Template CV, resume, dan portofolio siap edit.', links: true, email: '', buttonLabel: 'Baca panduan', buttonLink: 'page:panduan' };
    return {
      slug: 'cv-portofolio', name: 'CV & Portofolio', config: { schemaVersion: 2, theme: { accent: 'violet' }, site },
      offers: [
        { slug: 'cv-ats-profesional', name: 'Template CV ATS Profesional', description: 'CV satu halaman ramah ATS dengan format DOCX, PDF, dan salinan Google Docs.', type: 'DIGITAL', priceIdr: 49000 },
        { slug: 'portofolio-desainer', name: 'Portofolio Desainer Minimalis', description: 'Enam halaman portofolio untuk desainer grafis, UI, dan ilustrator dengan studi kasus.', type: 'DIGITAL', priceIdr: 59000 },
        { slug: 'paket-resume-kreatif', name: 'Paket 10 Halaman Resume Kreatif', description: 'Kumpulan halaman resume untuk profesi kreatif, pemasaran, dan produk digital.', type: 'DIGITAL', priceIdr: 79000 },
      ],
    };
  },
};

const tenangMindful: Template = {
  id: 'tenang-mindful',
  name: 'Tenang',
  tagline: 'Toko audio meditasi dan jurnal bergaya lembut: lavender fajar, kelopak bloom, dan sudut membulat.',
  description: 'Hero tengah dengan artwork kelopak lembut dan foto meditasi, katalog kartu bulat, galeri suasana, kutipan bernapas, langkah kecil, dan program tujuh hari. Pas untuk audio meditasi, jurnal syukur, dan kelas mindfulness.',
  category: 'Audio meditasi & mindfulness',
  tags: ['Meditasi', 'Audio', 'Jurnal'],
  palette: 'dawn',
  typeface: 'soft',
  vibe: 'light',
  create({ title, description }): StoreSite {
    return {
      template: 'tenang-mindful',
      appearance: { typeface: 'soft', spacing: 'relaxed', palette: 'dawn', radius: 'round', motion: 'full' },
      header: { brand: '', style: 'mark', links: true, sticky: false, buttonLabel: 'Coba gratis', buttonLink: 'page:mulai' },
      footer: { title: '', body: 'Audio meditasi, jurnal syukur, dan kelas mindfulness untuk jeda yang menenangkan.', links: true, email: '', buttonLabel: '', buttonLink: '' },
      pages: [
        page('home', 'Beranda',
          section('hero', 'hero-tenang', { eyebrow: 'Audio & jurnal mindfulness', title, body: description, image: photo('1506126613408-eca07ce68773', 1400), artwork: 'bloom', layout: 'center', buttonLabel: 'Lihat koleksi', buttonLink: 'page:koleksi' }),
          section('catalog', 'koleksi-beranda', { title: 'Pilih jeda yang kamu butuhkan', body: 'Audio meditasi, jurnal syukur, dan kelas singkat untuk menenangkan pikiran.', layout: 'grid', card: 'cover', columns: '3', search: false }),
          section('gallery', 'cuplikan-tenang', { style: 'strip', eyebrow: 'Suasana', title: 'Ruang kecil untuk bernapas', body: '', items: [
            { title: 'Meditasi pagi', caption: 'Lima menit sebelum memulai hari', image: photo('1544367567-0f2fcb009e0b', 900) },
            { title: 'Jeda siang', caption: 'Bernapas sebelum rapat berikutnya', image: photo('1501139083538-0139583c060f', 900) },
            { title: 'Jurnal malam', caption: 'Menutup hari dengan rasa syukur', image: photo('1517842645767-c639042777db', 900) },
          ] }),
          section('quote', 'quote-tenang', { quote: 'Kamu tidak perlu mengosongkan pikiran. Cukup beri ruang untuk memperhatikannya.', name: 'Tenang', role: 'Panduan audio', tone: 'white' }),
          section('steps', 'cara-mulai-tenang', { style: 'compact', eyebrow: 'Cara mulai', title: 'Tiga langkah kecil untuk hari yang lebih lapang', body: '', items: [
            { title: 'Pilih audio 5 menit', body: 'Mulai dari sesi terpendek agar tidak terasa memberatkan.' },
            { title: 'Gunakan earphone & duduk nyaman', body: 'Letakkan ponsel tidak jauh dari jangkauan, lalu pejamkan mata.' },
            { title: 'Ulangi 7 hari', body: 'Tandai setiap sesi di jurnal syukur untuk melihat ritmenya.' },
          ] }),
          section('faq', 'faq-tenang-pemula', { question: 'Apakah cocok untuk pemula?', answer: 'Sangat cocok. Sesi dimulai dari lima menit dengan panduan suara yang lembut dan tidak menuntut pengalaman sebelumnya.' }),
          section('faq', 'faq-tenang-perangkat', { question: 'Perangkat apa yang dibutuhkan?', answer: 'Cukup ponsel dan earphone. Berkas audio bisa diputar offline setelah diunduh.' })),
        page('koleksi', 'Koleksi',
          section('catalog', 'katalog-koleksi', { title: 'Semua audio & jurnal', body: 'Cari berdasarkan suasana atau saring jenisnya.', layout: 'grid', card: 'cover', columns: '3', search: true, sort: true, filters: true })),
        page('mulai', 'Mulai',
          section('chapters', 'program-7-hari', { style: 'split', eyebrow: 'Program 7 hari', title: 'Satu tema kecil setiap hari', body: '', items: [
            { title: 'Hari 1–2 · Napas', body: 'Mengenali ritme napas tanpa berusaha mengubahnya.' },
            { title: 'Hari 3–4 · Tubuh', body: 'Memindai rasa tegang dan melepasnya perlahan.' },
            { title: 'Hari 5 · Rasa syukur', body: 'Mencatat tiga hal kecil yang berjalan baik hari ini.' },
            { title: 'Hari 6–7 · Batas diri', body: 'Belajar mengatakan tidak dengan tenang pada hal yang menguras energi.' },
          ] }),
          section('contact', 'kontak-tenang', { title: 'Bingung memilih program?', body: 'Ceritakan rutinitas dan waktu luangmu, kami bantu pilih audio dan jurnal yang paling pas.' })),
        page('tanya-jawab', 'Tanya jawab',
          section('faq', 'faq-tenang-langganan', { question: 'Apakah ada langganan bulanan?', answer: 'Ada. Langganan memberi akses ke seluruh perpustakaan audio dan sesi kelas daring dua kali sepekan.' }),
          section('faq', 'faq-tenang-audio', { question: 'Format audio apa yang diterima?', answer: 'Setiap sesi tersedia dalam MP3 yang bisa diputar di semua ponsel, plus versi tanpa musik latar bila diinginkan.' }),
          section('faq', 'faq-tenang-kelas', { question: 'Bagaimana kelas mindfulness berlangsung?', answer: 'Kelas berlangsung daring selama 60 menit dengan praktik dipandu, tanya jawab singkat, dan rekaman sesi.' })),
      ],
    };
  },
  demo(): ModularStorefront {
    const site = tenangMindful.create({
      title: 'Jeda kecil yang membuat hari terasa lebih lapang.',
      description: 'Audio meditasi berpanduan, jurnal syukur, dan kelas mindfulness untuk membantu pikiran beristirahat tanpa terasa berlebihan.',
    });
    site.header.brand = 'Tenang';
    site.footer = { title: 'Tenang', body: 'Audio meditasi, jurnal syukur, dan kelas mindfulness.', links: true, email: '', buttonLabel: 'Lihat program', buttonLink: 'page:mulai' };
    return {
      slug: 'tenang-mindful', name: 'Tenang', config: { schemaVersion: 2, theme: { accent: 'violet' }, site },
      offers: [
        { slug: 'audio-tidur-nyenyak', name: 'Audio Meditasi Tidur Nyenyak', description: 'Enam sesi audio berpanduan untuk membantu tubuh rileks sebelum tidur.', type: 'DIGITAL', priceIdr: 59000 },
        { slug: 'jurnal-syukur-30-hari', name: 'Jurnal Syukur 30 Hari', description: 'Jurnal harian dengan prompt lembut, ruang refleksi, dan pelacak suasana hati.', type: 'DIGITAL', priceIdr: 49000 },
        { slug: 'kelas-mindfulness-7-hari', name: 'Kelas Mindfulness 7 Hari', description: 'Kelas daring tujuh hari dengan praktik dipandu, lembar refleksi, dan rekaman sesi.', type: 'DIGITAL', priceIdr: 99000 },
      ],
    };
  },
};

const dindingWallpaper: Template = {
  id: 'dinding-wallpaper',
  name: 'Dinding',
  tagline: 'Toko wallpaper dan poster digital bergaya pop art: tangerine, biru listrik, dan tipografi miring.',
  description: 'Hero imersif penuh karya abstrak, katalog masonry poster berbingkai tebal dengan kemiringan bergantian, band angka, testimoni, dan ajakan paket lengkap. Pas untuk wallpaper digital, poster cetak, dan karya digital art.',
  category: 'Wallpaper & poster digital',
  tags: ['Wallpaper', 'Poster', 'Digital art'],
  palette: 'pop',
  typeface: 'editorial',
  vibe: 'bold',
  create({ title, description }): StoreSite {
    return {
      template: 'dinding-wallpaper',
      appearance: { typeface: 'editorial', spacing: 'relaxed', palette: 'pop', radius: 'sharp', motion: 'full' },
      header: { brand: '', style: 'mark', links: true, sticky: false, buttonLabel: 'Lihat galeri', buttonLink: 'page:galeri' },
      footer: { title: '', body: 'Wallpaper ponsel, latar desktop, dan poster siap cetak dari ilustrator independen.', links: true, email: '', buttonLabel: '', buttonLink: '' },
      pages: [
        page('home', 'Beranda',
          section('hero', 'hero-dinding', { eyebrow: 'Wallpaper & poster digital', title, body: description, image: photo('1554188248-986adbb73be4', 1600), artwork: 'none', layout: 'immersive', buttonLabel: 'Lihat galeri', buttonLink: 'page:galeri' }),
          section('catalog', 'galeri-beranda', { title: 'Karya terbaru', body: 'Wallpaper ponsel dan desktop, poster siap cetak, serta paket latar 4K.', layout: 'masonry', card: 'poster', search: false }),
          section('stats', 'angka-dinding', { tone: 'blue', items: [
            { value: '120+', label: 'Karya resolusi tinggi' }, { value: '4K', label: 'Desktop & ponsel' },
            { value: 'A3', label: 'Siap cetak' }, { value: '2×', label: 'Pembaruan tiap bulan' },
          ] }),
          section('testimonials', 'kata-pengguna-dinding', { eyebrow: 'Kata pengguna', title: 'Layar dan dinding yang langsung berubah suasana', items: [
            { quote: 'Wallpaper ponselnya warnanya berani dan tidak bikin ikon susah dibaca. Suka banget.', name: 'Mila P.', role: 'Desainer media sosial' },
            { quote: 'Poster abstraknya saya cetak A3 dan hasilnya tajam. Warnanya sesuai layar.', name: 'Andra K.', role: 'Pemilik kedai kopi' },
          ] }),
          section('feature', 'sorotan-dinding', { eyebrow: 'Paket lengkap', title: 'Semua warna, semua ukuran dalam satu paket', body: 'Wallpaper ponsel, latar desktop 4K, dan poster siap cetak A3 dengan harga lebih hemat.', tone: 'lime', layout: 'center', buttonLabel: 'Ambil paket', buttonLink: 'page:galeri' })),
        page('galeri', 'Galeri',
          section('catalog', 'katalog-galeri', { title: 'Galeri lengkap', body: 'Cari suasana warna atau saring jenis karyanya.', layout: 'masonry', card: 'poster', search: true, sort: true, filters: true })),
        page('cetak', 'Cetak',
          section('text', 'cetak-teks', { title: 'Panduan cetak poster', body: 'Setiap poster dikirim dalam dua ukuran berkas: A3 dan A2 dengan resolusi 300 dpi serta bleed 3 mm untuk percetakan.\n\nUntuk hasil terbaik, gunakan kertas matte 200 gsm atau lebih. Warna di layar bisa sedikit berbeda tergantung profil warna percetakan.', tone: 'white' }),
          section('chapters', 'cara-cetak', { style: 'list', eyebrow: 'Cara cetak', title: 'Tiga langkah poster siap dipajang', body: '', items: [
            { title: 'Pilih karya & ukuran', body: 'Tentukan rasio poster yang sesuai dengan ruang yang tersedia.' },
            { title: 'Unduh berkas cetak', body: 'Berkas beresolusi tinggi tersedia setelah pemesanan terkonfirmasi.' },
            { title: 'Cetak di percetakan langganan', body: 'Minta cetak tanpa penyesuaian warna tambahan agar hasil sesuai contoh.' },
          ] })),
        page('bantuan', 'Bantuan',
          section('faq', 'faq-dinding-lisensi', { question: 'Boleh dipakai untuk keperluan komersial?', answer: 'Wallpaper dan poster boleh dipakai untuk ruang pribadi maupun ruang usaha kecil. Menjual ulang berkas digitalnya tidak diperbolehkan.' }),
          section('faq', 'faq-dinding-ukuran', { question: 'Ukuran apa saja yang tersedia?', answer: 'Wallpaper ponsel 1440 × 3120, desktop 3840 × 2160, dan poster A3 serta A2 beresolusi 300 dpi.' }),
          section('faq', 'faq-dinding-pembaruan', { question: 'Apakah koleksi bertambah?', answer: 'Ya. Dua kali sebulan ada karya baru, dan pembeli paket mendapat tautan pembaruan otomatis.' }),
          section('contact', 'kontak-dinding', { title: 'Pesan karya khusus atau kolaborasi?', body: 'Untuk komisi ilustrasi atau lisensi khusus merek, kirim pesan singkat lewat email di bawah.' })),
      ],
    };
  },
  demo(): ModularStorefront {
    const site = dindingWallpaper.create({
      title: 'Warna yang berani untuk layar dan dindingmu.',
      description: 'Koleksi wallpaper digital, latar 4K, dan poster siap cetak dengan palet ceria dan komposisi yang tidak membosankan.',
    });
    site.header.brand = 'Dinding';
    site.footer = { title: 'Dinding', body: 'Wallpaper ponsel, latar desktop, dan poster siap cetak dari ilustrator independen.', links: true, email: '', buttonLabel: 'Panduan cetak', buttonLink: 'page:cetak' };
    return {
      slug: 'dinding-wallpaper', name: 'Dinding', config: { schemaVersion: 2, theme: { accent: 'violet' }, site },
      offers: [
        { slug: 'wallpaper-ponsel-30', name: '30 Wallpaper Ponsel Estetik', description: 'Tiga puluh wallpaper ponsel resolusi tinggi dengan palet warna yang serasi.', type: 'DIGITAL', priceIdr: 39000 },
        { slug: 'poster-abstrak-a3', name: 'Poster Abstrak Siap Cetak A3', description: 'Poster abstrak beresolusi 300 dpi dengan berkas A3 dan A2 siap cetak.', type: 'DIGITAL', priceIdr: 69000 },
        { slug: 'paket-latar-4k', name: 'Paket Latar 4K Desktop', description: 'Dua puluh latar desktop 4K bergaya abstrak untuk mempercantik meja kerja.', type: 'DIGITAL', priceIdr: 59000 },
        { slug: 'poster-tipografi', name: 'Poster Tipografi Motivasi', description: 'Enam poster tipografi besar dengan warna hangat untuk ruang kerja dan kafe.', type: 'DIGITAL', priceIdr: 49000 },
      ],
    };
  },
};

const kelasFinansial: Template = {
  id: 'kelas-finansial',
  name: 'Kelas Finansial',
  tagline: 'Toko ebook keuangan bergaya buku kas: hijau hutan, krem, emas, dan angka serif.',
  description: 'Hero dengan tumpukan laporan di atas foto analitik, band angka tabular, katalog kartu poster, daftar modul, langkah belajar, dan katalog tabel untuk membandingkan paket. Pas untuk ebook keuangan, template anggaran, dan kelas investasi.',
  category: 'Ebook & kelas finansial',
  tags: ['Keuangan', 'Anggaran', 'Investasi'],
  palette: 'ledger',
  typeface: 'modern',
  vibe: 'cool',
  create({ title, description }): StoreSite {
    return {
      template: 'kelas-finansial',
      appearance: { typeface: 'modern', spacing: 'relaxed', palette: 'ledger', radius: 'sharp', motion: 'subtle' },
      header: { brand: '', style: 'text', links: true, sticky: true, buttonLabel: 'Mulai belajar', buttonLink: 'page:kelas' },
      footer: { title: '', body: 'Ebook keuangan, template anggaran, dan kelas investasi untuk pemula.', links: true, email: '', buttonLabel: '', buttonLink: '' },
      pages: [
        page('home', 'Beranda',
          section('hero', 'hero-finansial', { eyebrow: 'Ebook & kelas finansial', title, body: description, image: photo('1460925895917-afdab827c52f', 1400), artwork: 'stack', layout: 'split', buttonLabel: 'Lihat kelas', buttonLink: 'page:kelas' }),
          section('stats', 'angka-finansial', { tone: 'blue', items: [
            { value: 'Rp 0', label: 'Utang konsumtif baru' }, { value: '3 bulan', label: 'Dana darurat pertama' },
            { value: '10%', label: 'Target tabungan rutin' }, { value: '4,8/5', label: 'Rating peserta' },
          ] }),
          section('catalog', 'kelas-beranda', { title: 'Mulai dari kebutuhanmu', body: 'Ebook, template anggaran, dan kelas yang bisa diikuti sesuai ritme.', layout: 'grid', card: 'poster', columns: '3', search: false }),
          section('chapters', 'isi-kelas', { style: 'split', eyebrow: 'Isi kelas', title: 'Empat modul utama', body: '', items: [
            { title: 'Memetakan arus uang', body: 'Mencatat pemasukan dan pengeluaran tanpa aplikasi rumit.' },
            { title: 'Dana darurat', body: 'Menentukan target dan menyimpannya di tempat yang mudah dicairkan.' },
            { title: 'Melunasi utang berbunga', body: 'Urutan pelunasan dan strategi menjaga biaya tetap kecil.' },
            { title: 'Mulai berinvestasi', body: 'Memahami risiko dasar sebelum menempatkan dana pertama.' },
          ] }),
          section('steps', 'cara-belajar-finansial', { style: 'compact', eyebrow: 'Cara belajar', title: 'Tiga langkah memulai', body: '', items: [
            { title: 'Pilih kelas', body: 'Mulai dari ebook dasar bila baru pertama kali mencatat keuangan.' },
            { title: 'Isi lembar anggaran', body: 'Gunakan template spreadsheet untuk melihat arus uang bulan ini.' },
            { title: 'Evaluasi tiap bulan', body: 'Tinjau pengeluaran, tabungan, dan target berikutnya di akhir bulan.' },
          ] }),
          section('quote', 'quote-finansial', { quote: 'Keuangan yang sehat bukan soal pintar berhitung, tapi soal punya sistem yang mudah diikuti.', name: 'Kelas Finansial', role: 'Catatan pengajar', tone: 'lime' })),
        page('kelas', 'Kelas',
          section('catalog', 'katalog-kelas', { title: 'Semua ebook & kelas', body: 'Bandingkan isi dan pilih yang sesuai tahap keuanganmu.', layout: 'table', card: 'minimal', search: true, sort: true, filters: true })),
        page('anggaran', 'Anggaran',
          section('chapters', 'modul-anggaran', { style: 'list', eyebrow: 'Modul anggaran', title: 'Lima bagian lembar anggaran', body: '', items: [
            { title: 'Pemasukan', body: 'Gaji, penghasilan sampingan, dan pemasukan tidak rutin.' },
            { title: 'Pengeluaran tetap', body: 'Sewa, cicilan, langganan, dan tagihan bulanan.' },
            { title: 'Pengeluaran variabel', body: 'Makan, transportasi, dan hiburan yang mudah berubah.' },
            { title: 'Tabungan & target', body: 'Dana darurat, tujuan jangka menengah, dan investasi.' },
            { title: 'Tinjauan bulanan', body: 'Catatan apa yang berjalan baik dan apa yang perlu diubah.' },
          ] }),
          section('text', 'catatan-anggaran', { title: 'Mulai dari angka yang benar-benar terjadi', body: 'Jangan menebak pengeluaran. Catat selama satu bulan penuh, lalu bandingkan dengan target. Template anggaran sudah menyiapkan grafik otomatis agar selisihnya mudah terlihat.', tone: 'white' }),
          section('contact', 'kontak-finansial', { title: 'Tanya kelas atau template?', body: 'Ceritakan tujuan keuanganmu, kami bantu pilih kelas dan template yang paling pas.' })),
        page('tanya-jawab', 'Tanya jawab',
          section('faq', 'faq-finansial-pemula', { question: 'Apakah cocok untuk pemula total?', answer: 'Ya. Semua istilah dijelaskan dengan bahasa sehari-hari dan contoh angka yang sederhana.' }),
          section('faq', 'faq-finansial-aplikasi', { question: 'Butuh aplikasi khusus?', answer: 'Tidak. Template anggaran bisa dipakai di Google Sheets atau Excel gratis, dan ebook cukup dibaca di ponsel.' }),
          section('faq', 'faq-finansial-akses', { question: 'Berapa lama akses kelas?', answer: 'Akses rekaman dan pembaruan materi tersedia tanpa batas waktu untuk pembeli yang sama.' })),
      ],
    };
  },
  demo(): ModularStorefront {
    const site = kelasFinansial.create({
      title: 'Rapikan keuanganmu dengan sistem yang sederhana dan bisa dijalani.',
      description: 'Ebook keuangan, template anggaran siap pakai, dan kelas investasi pemula yang menjelaskan semuanya tanpa istilah rumit.',
    });
    site.header.brand = 'Kelas Finansial';
    site.footer = { title: 'Kelas Finansial', body: 'Ebook keuangan, template anggaran, dan kelas investasi untuk pemula.', links: true, email: '', buttonLabel: 'Lihat modul', buttonLink: 'page:anggaran' };
    return {
      slug: 'kelas-finansial', name: 'Kelas Finansial', config: { schemaVersion: 2, theme: { accent: 'violet' }, site },
      offers: [
        { slug: 'ebook-kelola-gaji', name: 'Ebook Kelola Gaji 30 Hari', description: 'Panduan harian mengatur gaji, membangun dana darurat, dan melunasi utang konsumtif.', type: 'DIGITAL', priceIdr: 79000 },
        { slug: 'template-anggaran', name: 'Template Anggaran Bulanan (Spreadsheet)', description: 'Template spreadsheet dengan rumus otomatis, grafik pengeluaran, dan lembar tinjauan bulanan.', type: 'DIGITAL', priceIdr: 59000 },
        { slug: 'kelas-investasi-pemula', name: 'Kelas Investasi Pemula 7 Hari', description: 'Kelas video singkat tentang risiko, diversifikasi, dan langkah membuka rekening investasi.', type: 'DIGITAL', priceIdr: 149000 },
      ],
    };
  },
};

const gridKerja: Template = {
  id: 'grid-kerja',
  name: 'Grid Kerja',
  tagline: 'Toko template spreadsheet bergaya sel: hijau lembar kerja, grid rapat, dan angka monospace.',
  description: 'Hero jendela aplikasi bergaris sel spreadsheet, katalog grid bergaya sel dengan garis tipis, angka pengguna, daftar isi, dan langkah pakai. Pas untuk template spreadsheet, dasbor penjualan, dan rencana bisnis.',
  category: 'Template spreadsheet & dasbor',
  tags: ['Spreadsheet', 'Dashboard', 'Template'],
  palette: 'sheet',
  typeface: 'modern',
  vibe: 'cool',
  create({ title, description }): StoreSite {
    return {
      template: 'grid-kerja',
      appearance: { typeface: 'modern', spacing: 'compact', palette: 'sheet', radius: 'sharp', motion: 'subtle' },
      header: { brand: '', style: 'mark', links: true, sticky: true, buttonLabel: 'Lihat template', buttonLink: 'page:katalog' },
      footer: { title: '', body: 'Template spreadsheet dan dasbor siap pakai untuk usaha kecil dan tim.', links: true, email: '', buttonLabel: '', buttonLink: '' },
      pages: [
        page('home', 'Beranda',
          section('hero', 'hero-grid', { eyebrow: 'Template spreadsheet & dasbor', title, body: description, image: photo('1504868584819-f8e8b4b6d7e3', 1400), artwork: 'window', layout: 'split', buttonLabel: 'Lihat template', buttonLink: 'page:katalog' }),
          section('catalog', 'katalog-beranda', { title: 'Template terlaris', body: 'Spreadsheet siap pakai dengan rumus otomatis dan panduan singkat.', layout: 'grid', card: 'cover', columns: '3', search: false }),
          section('stats', 'angka-grid', { tone: 'blue', items: [
            { value: '120+', label: 'Formula siap pakai' }, { value: 'Sheets · Excel', label: 'Kompatibel' },
            { value: '4 rb+', label: 'Pengguna template' }, { value: '15 mnt', label: 'Video panduan' },
          ] }),
          section('chapters', 'isi-paket-grid', { style: 'cards', eyebrow: 'Isi tiap template', title: 'Bukan cuma tabel kosong', body: '', items: [
            { title: 'Dasbor ringkas', body: 'Ringkasan angka penting dengan grafik yang otomatis diperbarui.' },
            { title: 'Input data rapi', body: 'Lembar khusus untuk mencatat transaksi tanpa merusak rumus.' },
            { title: 'Rumus otomatis', body: 'Perhitungan total, rata-rata, dan kategori berjalan sendiri.' },
            { title: 'Grafik siap pakai', body: 'Visual tren bulanan dan perbandingan target yang mudah dibaca.' },
          ] }),
          section('steps', 'cara-pakai-grid', { style: 'compact', eyebrow: 'Cara pakai', title: 'Tiga langkah dari unduhan ke laporan', body: '', items: [
            { title: 'Salin template', body: 'Buka tautan template lalu buat salinan di Google Sheets atau unduh untuk Excel.' },
            { title: 'Ganti data contoh', body: 'Hapus data contoh dan masukkan transaksi pertamamu.' },
            { title: 'Perbarui dasbor', body: 'Grafik dan ringkasan angka langsung menyesuaikan data baru.' },
          ] }),
          section('faq', 'faq-grid-format', { question: 'Apakah bisa dipakai di Excel dan Google Sheets?', answer: 'Bisa. Setiap template tersedia dalam tautan salinan Google Sheets dan berkas XLSX untuk Excel.' }),
          section('faq', 'faq-grid-rumus', { question: 'Apakah rumusnya bisa diubah?', answer: 'Bisa. Semua lembar tidak diproteksi, dan setiap rumus utama diberi catatan cara kerjanya.' })),
        page('katalog', 'Katalog',
          section('catalog', 'katalog-utama', { title: 'Semua template spreadsheet', body: 'Cari nama template atau saring jenisnya.', layout: 'grid', card: 'cover', columns: '3', search: true, sort: true, filters: true })),
        page('fitur', 'Fitur',
          section('chapters', 'daftar-fitur', { style: 'list', eyebrow: 'Fitur', title: 'Semua yang ada di dalam berkas', body: '', items: [
            { title: 'Lembar petunjuk', body: 'Panduan singkat cara mengisi dan memperbarui template.' },
            { title: 'Validasi data', body: 'Pilihan kategori dan format tanggal agar data konsisten.' },
            { title: 'Dasbor visual', body: 'Grafik batang dan garis yang dihitung otomatis.' },
            { title: 'Lembar arsip', body: 'Tempat menyimpan data bulan sebelumnya tanpa mengganggu dasbor.' },
          ] }),
          section('text', 'catatan-fitur-grid', { title: 'Dibuat untuk dipakai berulang', body: 'Template ini dirancang untuk dipakai bulan demi bulan. Salin lembar arsip sebelum memulai periode baru, lalu ganti data di lembar input. Rumus dan grafik akan mengikuti secara otomatis.', tone: 'white' }),
          section('contact', 'kontak-grid', { title: 'Butuh template khusus untuk usahamu?', body: 'Ceritakan pencatatan yang ingin dirapikan, kami bantu menyesuaikan template atau membuatkan versi baru.' })),
        page('bantuan', 'Bantuan',
          section('faq', 'faq-grid-gratis', { question: 'Apakah butuh langganan Google Workspace?', answer: 'Tidak. Template berjalan di akun Google Sheets gratis dan berkas XLSX bisa dibuka di Excel versi apa pun.' }),
          section('faq', 'faq-grid-pembaruan', { question: 'Apakah template mendapat pembaruan?', answer: 'Perbaikan rumus dan tambahan fitur untuk template yang sama dikirim tanpa biaya tambahan.' }),
          section('faq', 'faq-grid-refund', { question: 'Bagaimana jika rumus tidak berjalan?', answer: 'Hubungi kami dalam tujuh hari dengan tangkapan layar kendala, kami bantu perbaiki atau kembalikan dana.' })),
      ],
    };
  },
  demo(): ModularStorefront {
    const site = gridKerja.create({
      title: 'Laporan rapi dalam hitungan menit, tanpa menulis rumus dari nol.',
      description: 'Template spreadsheet dengan rumus otomatis, validasi data, dan dasbor visual untuk keuangan, penjualan, dan rencana bisnis.',
    });
    site.header.brand = 'Grid Kerja';
    site.footer = { title: 'Grid Kerja', body: 'Template spreadsheet dan dasbor siap pakai untuk usaha kecil.', links: true, email: '', buttonLabel: 'Lihat fitur', buttonLink: 'page:fitur' };
    return {
      slug: 'grid-kerja', name: 'Grid Kerja', config: { schemaVersion: 2, theme: { accent: 'violet' }, site },
      offers: [
        { slug: 'template-laporan-keuangan', name: 'Template Laporan Keuangan Bulanan', description: 'Spreadsheet arus kas, laba rugi sederhana, dan grafik tren bulanan untuk usaha kecil.', type: 'DIGITAL', priceIdr: 89000 },
        { slug: 'dasbor-penjualan', name: 'Dasbor Penjualan & Stok', description: 'Template pencatatan pesanan, stok barang, dan dasbor omzet harian.', type: 'DIGITAL', priceIdr: 79000 },
        { slug: 'template-rencana-bisnis', name: 'Template Rencana Bisnis 3 Tahun', description: 'Lembar proyeksi pendapatan, biaya, dan kebutuhan modal untuk rencana usaha.', type: 'DIGITAL', priceIdr: 99000 },
      ],
    };
  },
};

const potongVideo: Template = {
  id: 'potong-video',
  name: 'Potong Video',
  tagline: 'Toko aset editing video bergaya linimasa: kuning stabilo, hitam tegas, dan track klip.',
  description: 'Hero dengan artwork linimasa editing dan foto meja monitor, katalog kartu bergaris klapper, angka teknis, galeri strip dengan tombol putar, daftar isi, dan langkah pasang. Pas untuk overlay, transisi, dan template video pendek.',
  category: 'Aset editing video',
  tags: ['Overlay', 'Transisi', 'Reels'],
  palette: 'timeline',
  typeface: 'tech',
  vibe: 'bold',
  create({ title, description }): StoreSite {
    return {
      template: 'potong-video',
      appearance: { typeface: 'tech', spacing: 'compact', palette: 'timeline', radius: 'sharp', motion: 'full' },
      header: { brand: '', style: 'mark', links: true, sticky: true, buttonLabel: 'Ambil paket', buttonLink: 'page:katalog' },
      footer: { title: '', body: 'Overlay, transisi, dan template video siap impor untuk kreator konten.', links: true, email: '', buttonLabel: '', buttonLink: '' },
      pages: [
        page('home', 'Beranda',
          section('hero', 'hero-video', { eyebrow: 'Overlay & template video', title, body: description, image: photo('1492619375914-88005aa9e8fb', 1400), artwork: 'timeline', layout: 'split', buttonLabel: 'Lihat paket', buttonLink: 'page:katalog' }),
          section('catalog', 'katalog-beranda', { title: 'Paket terlaris', body: 'Overlay, transisi, dan template siap impor ke editor favoritmu.', layout: 'grid', card: 'poster', columns: '3', search: false }),
          section('stats', 'angka-video', { tone: 'white', items: [
            { value: '4K', label: 'Resolusi overlay' }, { value: '60 fps', label: 'Transisi halus' },
            { value: '3 editor', label: 'Premiere · CapCut · DaVinci' }, { value: '30+', label: 'Template siap pakai' },
          ] }),
          section('gallery', 'cuplikan-video', { style: 'strip', eyebrow: 'Cuplikan', title: 'Tampilan di dalam paket', body: '', items: [
            { title: 'Pembuka vlog', caption: 'Klapper dan judul dengan animasi cepat', image: photo('1485846234645-a62644f84728', 900) },
            { title: 'Transisi glitch', caption: 'Dua puluh transisi siap tarik lepas', image: photo('1610337673044-720471f83677', 900) },
            { title: 'Lower third', caption: 'Nama dan jabatan yang mudah diedit', image: photo('1526170375885-4d8ecf77b99f', 900) },
          ] }),
          section('steps', 'cara-pasang-video', { style: 'compact', eyebrow: 'Cara pakai', title: 'Tiga langkah memasang overlay', body: '', items: [
            { title: 'Unduh & ekstrak', body: 'Simpan folder overlay, transisi, dan panduan di satu tempat.' },
            { title: 'Seret ke timeline', body: 'Letakkan overlay di track atas dan atur durasi sesuai kebutuhan.' },
            { title: 'Sesuaikan warna & teks', body: 'Ganti teks pada template dan samakan tone warna dengan videomu.' },
          ] }),
          section('faq', 'faq-video-kompatibel', { question: 'Editor apa yang didukung?', answer: 'Berkas dibuat untuk Premiere Pro, CapCut, dan DaVinci Resolve. Overlay PNG juga bisa dipakai di aplikasi editing lain.' }),
          section('faq', 'faq-video-format', { question: 'Format berkas apa yang saya terima?', answer: 'Overlay tersedia dalam PNG transparan dan ProRes 4444, transisi dalam berkas siap impor, serta panduan PDF.' })),
        page('katalog', 'Katalog',
          section('catalog', 'katalog-utama', { title: 'Semua paket aset video', body: 'Cari berdasarkan gaya atau saring jenisnya.', layout: 'grid', card: 'cover', columns: '3', search: true, sort: true, filters: true })),
        page('tutorial', 'Tutorial',
          section('chapters', 'isi-paket-video', { style: 'cards', eyebrow: 'Isi paket', title: 'Apa saja yang ada di dalam unduhan', body: '', items: [
            { title: 'Overlay PNG & ProRes', body: 'Berkas transparan resolusi 4K untuk semua jenis video.' },
            { title: 'Transisi siap impor', body: 'Transisi halus dan glitch dengan preset yang tinggal pakai.' },
            { title: 'Template teks', body: 'Judul pembuka, lower third, dan penutup yang mudah diedit.' },
            { title: 'Panduan impor', body: 'PDF singkat berisi langkah pemasangan per aplikasi editing.' },
          ] }),
          section('text', 'catatan-video', { title: 'Dirancang untuk alur kerja cepat', body: 'Semua berkas diberi nama sesuai jenis dan durasi sehingga mudah dicari di dalam folder proyek. Overlay diletakkan di atas track video utama tanpa perlu chroma key.', tone: 'white' }),
          section('contact', 'kontak-video', { title: 'Butuh paket khusus untuk brand?', body: 'Ceritakan gaya video dan durasi yang biasa kamu buat, kami bantu susun paket overlay yang pas.' })),
        page('bantuan', 'Bantuan',
          section('faq', 'faq-video-resolusi', { question: 'Apakah overlay bisa dipakai untuk video vertikal?', answer: 'Bisa. Setiap overlay memiliki ruang aman di tengah sehingga tetap rapi untuk rasio 9:16, 1:1, maupun 16:9.' }),
          section('faq', 'faq-video-pembaruan', { question: 'Apakah paket mendapat pembaruan?', answer: 'Paket yang sama mendapat tambahan overlay musiman tanpa biaya tambahan.' }),
          section('faq', 'faq-video-lisensi', { question: 'Boleh dipakai untuk video klien?', answer: 'Boleh. Aset boleh dipakai untuk konten pribadi dan pekerjaan klien, tetapi tidak dijual ulang sebagai berkas aset.' })),
      ],
    };
  },
  demo(): ModularStorefront {
    const site = potongVideo.create({
      title: 'Editing video lebih cepat dengan overlay dan transisi yang tinggal pakai.',
      description: 'Paket overlay, transisi, dan template teks beresolusi 4K untuk kreator konten yang ingin produksi lebih rapi dan konsisten.',
    });
    site.header.brand = 'Potong Video';
    site.footer = { title: 'Potong Video', body: 'Overlay, transisi, dan template video siap impor untuk kreator.', links: true, email: '', buttonLabel: 'Baca tutorial', buttonLink: 'page:tutorial' };
    return {
      slug: 'potong-video', name: 'Potong Video', config: { schemaVersion: 2, theme: { accent: 'violet' }, site },
      offers: [
        { slug: 'paket-overlay-vlog', name: 'Paket Overlay Vlog 50', description: 'Lima puluh overlay transparan untuk pembuka, penutup, dan penanda bab video vlog.', type: 'DIGITAL', priceIdr: 99000 },
        { slug: 'transisi-sinematik-reels', name: 'Transisi Sinematik untuk Reels', description: 'Dua puluh transisi halus dan glitch untuk video pendek dan reels beresolusi 4K.', type: 'DIGITAL', priceIdr: 79000 },
        { slug: 'template-lower-third', name: 'Template Lower Third Profesional', description: 'Dua belas template nama dan jabatan dengan animasi bersih untuk wawancara dan presentasi.', type: 'DIGITAL', priceIdr: 59000 },
      ],
    };
  },
};

const rutinKulit: Template = {
  id: 'rutin-kulit',
  name: 'Rutin Kulit',
  tagline: 'Toko panduan skincare bergaya lembut: blush, foto berbingkai blob, dan kartu bulat.',
  description: 'Hero terang dengan foto berbentuk blob organik, katalog kartu bersudut bulat, daftar isi dua kolom, langkah rutin, dan kutipan lembut. Pas untuk ebook skincare, planner perawatan kulit, dan panduan bahan aktif.',
  category: 'Ebook & planner skincare',
  tags: ['Skincare', 'Rutinitas', 'Planner'],
  palette: 'blush',
  typeface: 'soft',
  vibe: 'warm',
  create({ title, description }): StoreSite {
    return {
      template: 'rutin-kulit',
      appearance: { typeface: 'soft', spacing: 'relaxed', palette: 'blush', radius: 'round', motion: 'full' },
      header: { brand: '', style: 'mark', links: true, sticky: false, buttonLabel: 'Mulai rutin', buttonLink: 'page:katalog' },
      footer: { title: '', body: 'Panduan dan planner perawatan kulit yang realistis untuk dipakai setiap hari.', links: true, email: '', buttonLabel: '', buttonLink: '' },
      pages: [
        page('home', 'Beranda',
          section('hero', 'hero-kulit', { eyebrow: 'Panduan & planner skincare', title, body: description, image: photo('1596755389378-c31d21fd1273', 1400), artwork: 'photo', layout: 'split', buttonLabel: 'Lihat panduan', buttonLink: 'page:katalog' }),
          section('catalog', 'katalog-beranda', { title: 'Panduan & planner', body: 'Ebook dan lembar rutin yang realistis untuk kulitmu.', layout: 'grid', card: 'cover', columns: '3', search: false }),
          section('chapters', 'isi-panduan-kulit', { style: 'split', eyebrow: 'Isi panduan', title: 'Belajar memahami kulit sebelum membeli produk', body: '', items: [
            { title: 'Kenali jenis kulit', body: 'Ciri kulit kering, berminyak, dan kombinasi dengan bahasa sederhana.' },
            { title: 'Urutan pagi', body: 'Pembersih, pelembap, dan tabir surya yang cukup untuk memulai.' },
            { title: 'Urutan malam', body: 'Langkah perawatan malam tanpa menumpuk terlalu banyak produk.' },
            { title: 'Bahan aktif & jeda', body: 'Cara memakai bahan aktif bergantian agar kulit tidak kewalahan.' },
          ] }),
          section('steps', 'cara-rutin-kulit', { style: 'compact', eyebrow: 'Cara pakai planner', title: 'Tiga langkah merawat tanpa ribet', body: '', items: [
            { title: 'Isi profil kulit', body: 'Catat jenis kulit dan masalah utama yang ingin dirawat.' },
            { title: 'Ikuti checklist harian', body: 'Centang langkah pagi dan malam selama tiga puluh hari.' },
            { title: 'Evaluasi tiap dua pekan', body: 'Foto wajah dengan cahaya sama dan bandingkan perkembangannya.' },
          ] }),
          section('quote', 'quote-kulit', { quote: 'Kulit yang sehat datang dari rutinitas yang konsisten, bukan dari sepuluh produk baru setiap bulan.', name: 'Rutin Kulit', role: 'Catatan penulis', tone: 'white' }),
          section('faq', 'faq-kulit-pemula', { question: 'Apakah cocok untuk pemula?', answer: 'Cocok. Panduan dimulai dari rutinitas paling dasar: membersihkan, melembapkan, dan melindungi kulit dari matahari.' }),
          section('faq', 'faq-kulit-tenaga', { question: 'Apakah ini menggantikan saran dokter?', answer: 'Tidak. Panduan ini bersifat edukasi umum. Untuk masalah kulit tertentu, tetap konsultasikan dengan dokter atau tenaga kesehatan.' })),
        page('katalog', 'Katalog',
          section('catalog', 'katalog-utama-kulit', { title: 'Semua ebook & planner', body: 'Cari berdasarkan topik atau saring jenisnya.', layout: 'grid', card: 'cover', columns: '3', search: true, sort: true, filters: true })),
        page('rutinitas', 'Rutinitas',
          section('steps', 'urutan-pagi-malam', { style: 'timeline', eyebrow: 'Urutan dasar', title: 'Urutan yang mudah diingat', body: '', items: [
            { title: 'Pembersih', body: 'Gunakan pembersih lembut pagi dan malam, hindari menggosok terlalu kuat.' },
            { title: 'Pelembap', body: 'Aplikasikan ke kulit yang masih sedikit lembap agar mudah meresap.' },
            { title: 'Tabir surya (pagi)', body: 'Dua ruas jari untuk wajah, ulangi bila sering beraktivitas di luar.' },
            { title: 'Perawatan malam', body: 'Tambahkan satu bahan aktif saja, beri jeda bila kulit terasa perih.' },
          ] }),
          section('contact', 'kontak-kulit', { title: 'Bingung memilih produk?', body: 'Ceritakan jenis kulit dan rutinitasmu saat ini, kami bantu pilih langkah yang paling perlu dibenahi.' })),
        page('tanya-jawab', 'Tanya jawab',
          section('faq', 'faq-kulit-format', { question: 'Format apa yang saya terima?', answer: 'Ebook berformat PDF dan planner tersedia sebagai PDF siap cetak serta salinan Notion yang bisa diisi di ponsel.' }),
          section('faq', 'faq-kulit-produk', { question: 'Apakah panduan menyebut merek tertentu?', answer: 'Tidak. Panduan fokus pada jenis bahan dan urutan pemakaian, sehingga kamu bebas memakai produk yang cocok dan terjangkau.' }),
          section('faq', 'faq-kulit-pembaruan', { question: 'Apakah ada pembaruan?', answer: 'Perbaikan materi dan tambahan lembar pelacak dikirim ke pembeli yang sama tanpa biaya tambahan.' })),
      ],
    };
  },
  demo(): ModularStorefront {
    const site = rutinKulit.create({
      title: 'Rutinitas kulit yang masuk akal, bukan ikut-ikutan tren.',
      description: 'Ebook dan planner skincare yang membantu kamu memahami kulit sendiri dan memilih langkah perawatan yang benar-benar dibutuhkan.',
    });
    site.header.brand = 'Rutin Kulit';
    site.footer = { title: 'Rutin Kulit', body: 'Panduan dan planner perawatan kulit yang realistis.', links: true, email: '', buttonLabel: 'Lihat urutan', buttonLink: 'page:rutinitas' };
    return {
      slug: 'rutin-kulit', name: 'Rutin Kulit', config: { schemaVersion: 2, theme: { accent: 'violet' }, site },
      offers: [
        { slug: 'ebook-urutan-skincare', name: 'Ebook Urutan Skincare Pagi–Malam', description: 'Panduan memahami jenis kulit dan menyusun urutan perawatan pagi serta malam.', type: 'DIGITAL', priceIdr: 59000 },
        { slug: 'planner-kulit-30-hari', name: 'Planner Kulit 30 Hari', description: 'Lembar pelacak harian untuk mencatat produk, reaksi kulit, dan perkembangan.', type: 'DIGITAL', priceIdr: 39000 },
        { slug: 'panduan-bahan-aktif', name: 'Panduan Bahan Aktif & Jeda', description: 'Penjelasan sederhana bahan aktif populer dan cara memakainya bergantian dengan aman.', type: 'DIGITAL', priceIdr: 49000 },
      ],
    };
  },
};

const denahInterior: Template = {
  id: 'denah-interior',
  name: 'Denah Interior',
  tagline: 'Toko template denah bergaya kertas gambar: grid drafting, garis tipis, dan crop mark.',
  description: 'Hero dengan tumpukan lembar denah di atas foto arsitek, katalog kartu bertanda crop mark, angka teknis, daftar isi paket, dan langkah merencanakan ruang. Pas untuk template denah, planner renovasi, dan gambar kerja interior.',
  category: 'Template denah & renovasi',
  tags: ['Denah', 'Renovasi', 'Interior'],
  palette: 'draft',
  typeface: 'modern',
  vibe: 'warm',
  create({ title, description }): StoreSite {
    return {
      template: 'denah-interior',
      appearance: { typeface: 'modern', spacing: 'compact', palette: 'draft', radius: 'sharp', motion: 'subtle' },
      header: { brand: '', style: 'text', links: true, sticky: true, buttonLabel: 'Lihat template', buttonLink: 'page:katalog' },
      footer: { title: '', body: 'Template denah siap edit dan panduan renovasi untuk rumah maupun ruang usaha.', links: true, email: '', buttonLabel: '', buttonLink: '' },
      pages: [
        page('home', 'Beranda',
          section('hero', 'hero-denah', { eyebrow: 'Template denah & renovasi', title, body: description, image: photo('1503387762-592deb58ef4e', 1400), artwork: 'stack', layout: 'split', buttonLabel: 'Jelajahi template', buttonLink: 'page:katalog' }),
          section('catalog', 'katalog-beranda', { title: 'Paket gambar & planner', body: 'Template denah siap edit dan panduan renovasi langkah demi langkah.', layout: 'grid', card: 'cover', columns: '3', search: false }),
          section('stats', 'angka-denah', { tone: 'white', items: [
            { value: '2 lantai', label: 'Template rumah utama' }, { value: 'A3 · PDF · DWG', label: 'Format berkas' },
            { value: '90 hari', label: 'Planner renovasi' }, { value: '1:100', label: 'Skala standar' },
          ] }),
          section('chapters', 'isi-paket-denah', { style: 'list', eyebrow: 'Isi paket', title: 'Dari denah kasar ke gambar kerja', body: '', items: [
            { title: 'Denah lantai', body: 'Tata letak ruang, pintu, jendela, dan sirkulasi utama.' },
            { title: 'Tampak & potongan', body: 'Gambaran tinggi plafon, bukaan, dan hubungan antarruang.' },
            { title: 'Rencana anggaran', body: 'Lembar perkiraan biaya material dan jasa per pekerjaan.' },
            { title: 'Jadwal renovasi', body: 'Urutan pekerjaan mingguan agar renovasi tidak tumpang tindih.' },
          ] }),
          section('steps', 'cara-pakai-denah', { style: 'compact', eyebrow: 'Cara pakai', title: 'Tiga langkah merencanakan ruang', body: '', items: [
            { title: 'Pilih template terdekat', body: 'Mulai dari denah yang paling mendekati ukuran dan bentuk ruangmu.' },
            { title: 'Ubah ukuran ruang', body: 'Sesuaikan dimensi di aplikasi gambar atau cetak untuk sketsa manual.' },
            { title: 'Cetak atau kirim ke kontraktor', body: 'Ekspor PDF A3 dengan skala 1:100 untuk diskusi anggaran.' },
          ] }),
          section('quote', 'quote-denah', { quote: 'Ruang yang nyaman dimulai dari denah yang jujur tentang cara kita hidup.', name: 'Denah Interior', role: 'Catatan arsitek', tone: 'lime' })),
        page('katalog', 'Katalog',
          section('catalog', 'katalog-utama-denah', { title: 'Semua template denah', body: 'Cari tipe hunian atau saring jenis gambarnya.', layout: 'grid', card: 'cover', columns: '3', search: true, sort: true, filters: true })),
        page('proyek', 'Proyek',
          section('steps', 'tahapan-renovasi', { style: 'timeline', eyebrow: 'Tahapan', title: 'Empat tahap renovasi yang terukur', body: '', items: [
            { title: 'Survei & ukur', body: 'Catat dimensi ruang, posisi colokan, dan cahaya alami.' },
            { title: 'Denah & anggaran', body: 'Susun tata letak lalu hitung perkiraan biaya per pekerjaan.' },
            { title: 'Pelaksanaan', body: 'Ikuti urutan pekerjaan dan simpan bukti perubahan di lapangan.' },
            { title: 'Evaluasi & sentuhan akhir', body: 'Periksa hasil akhir, pencahayaan, dan kenyamanan furnitur.' },
          ] }),
          section('contact', 'kontak-denah', { title: 'Butuh saran tata letak?', body: 'Ceritakan ukuran ruang dan kebutuhan penghuninya, kami bantu memilih template denah yang paling dekat.' })),
        page('tanya-jawab', 'Tanya jawab',
          section('faq', 'faq-denah-format', { question: 'Aplikasi apa yang dibutuhkan untuk membuka berkas?', answer: 'Berkas tersedia dalam PDF siap cetak dan DWG yang bisa dibuka di aplikasi CAD populer. Untuk sketsa cepat, cukup cetak PDF A3.' }),
          section('faq', 'faq-denah-kontraktor', { question: 'Apakah bisa langsung diberikan ke kontraktor?', answer: 'Template ini membantu komunikasi awal dan perkiraan biaya. Untuk pekerjaan struktural, tetap minta gambar kerja final dari arsitek atau kontraktor.' }),
          section('faq', 'faq-denah-ukuran', { question: 'Apakah ukuran ruang bisa diubah?', answer: 'Bisa. Semua denah dibuat dengan skala 1:100 sehingga mudah diukur ulang dan disesuaikan dengan ruangmu.' })),
      ],
    };
  },
  demo(): ModularStorefront {
    const site = denahInterior.create({
      title: 'Rencanakan renovasi dengan denah yang jelas dan anggaran yang terukur.',
      description: 'Template denah siap edit, planner renovasi 90 hari, dan panduan tahapan proyek untuk rumah maupun ruang usaha.',
    });
    site.header.brand = 'Denah Interior';
    site.footer = { title: 'Denah Interior', body: 'Template denah siap edit dan panduan renovasi terukur.', links: true, email: '', buttonLabel: 'Lihat tahapan', buttonLink: 'page:proyek' };
    return {
      slug: 'denah-interior', name: 'Denah Interior', config: { schemaVersion: 2, theme: { accent: 'violet' }, site },
      offers: [
        { slug: 'denah-rumah-2-lantai', name: 'Template Denah Rumah 2 Lantai', description: 'Paket denah rumah dua lantai skala 1:100 dengan tampak, potongan, dan lembar anggaran.', type: 'DIGITAL', priceIdr: 179000 },
        { slug: 'planner-renovasi-90-hari', name: 'Planner Renovasi 90 Hari', description: 'Lembar perencanaan anggaran, jadwal pekerjaan, dan checklist harian renovasi.', type: 'DIGITAL', priceIdr: 69000 },
        { slug: 'gambar-kerja-interior', name: 'Paket Gambar Kerja Interior', description: 'Template gambar kerja ruang tamu, dapur, dan kamar tidur untuk diskusi dengan tukang.', type: 'DIGITAL', priceIdr: 149000 },
      ],
    };
  },
};

const ceritaAnak: Template = {
  id: 'cerita-anak',
  name: 'Cerita Anak',
  tagline: 'Toko ebook cerita anak bergaya krayon: warna ceria, sudut bulat, dan bingkai tebal.',
  description: 'Hero ceria dengan tile warna dan foto anak berkarya, katalog kartu berbingkai tebal, keunggulan untuk orang tua, daftar isi paket, dan kutipan pendongeng. Pas untuk ebook cerita anak, lembar aktivitas printable, dan paket dongeng audio.',
  category: 'Ebook & aktivitas anak',
  tags: ['Cerita anak', 'Printable', 'Aktivitas'],
  palette: 'crayon',
  typeface: 'soft',
  vibe: 'warm',
  create({ title, description }): StoreSite {
    return {
      template: 'cerita-anak',
      appearance: { typeface: 'soft', spacing: 'relaxed', palette: 'crayon', radius: 'round', motion: 'full' },
      header: { brand: '', style: 'mark', links: true, sticky: false, buttonLabel: 'Pilih cerita', buttonLink: 'page:katalog' },
      footer: { title: '', body: 'Ebook cerita anak dan lembar aktivitas printable untuk belajar sambil bermain.', links: true, email: '', buttonLabel: '', buttonLink: '' },
      pages: [
        page('home', 'Beranda',
          section('hero', 'hero-anak', { eyebrow: 'Ebook & aktivitas anak', title, body: description, image: photo('1503454537195-1dcabb73ffb9', 1400), artwork: 'bento', layout: 'split', buttonLabel: 'Lihat cerita', buttonLink: 'page:katalog' }),
          section('catalog', 'cerita-beranda', { title: 'Cerita & aktivitas favorit', body: 'Ebook bergambar dan lembar printable yang bikin anak betah belajar.', layout: 'grid', card: 'cover', columns: '3', search: false }),
          section('perks', 'kenapa-anak', { style: 'cards', columns: '3', eyebrow: 'Untuk orang tua', title: 'Belajar sambil bermain, tanpa layar tambahan', body: '', items: [
            { title: 'Cerita pendek 5 menit', body: 'Cukup singkat untuk dibaca sebelum tidur.' },
            { title: 'Lembar aktivitas printable', body: 'Mewarnai, menghitung, dan mengenal huruf dengan gambar sederhana.' },
            { title: 'Panduan mendampingi', body: 'Pertanyaan pemantik untuk mengajak anak bercerita.' },
          ] }),
          section('chapters', 'isi-paket-anak', { style: 'cards', eyebrow: 'Isi paket', title: 'Tiga bagian dalam setiap ebook', body: '', items: [
            { title: 'Cerita bergambar', body: 'Halaman penuh warna dengan kalimat pendek yang mudah diikuti.' },
            { title: 'Pertanyaan bercerita', body: 'Tiga pertanyaan sederhana untuk membahas perasaan dan pilihan tokoh.' },
            { title: 'Lembar mewarnai', body: 'Gambar garis tebal yang nyaman diwarnai anak usia dini.' },
          ] }),
          section('quote', 'quote-anak', { quote: 'Anak yang sering dibacakan cerita belajar bahwa kata-kata bisa menjadi petualangan.', name: 'Cerita Anak', role: 'Catatan pendongeng', tone: 'lime' }),
          section('faq', 'faq-anak-usia', { question: 'Untuk usia berapa buku ini?', answer: 'Cerita dan aktivitas dirancang untuk anak usia 3 sampai 8 tahun, dengan pendampingan orang tua untuk usia yang lebih kecil.' }),
          section('faq', 'faq-anak-cetak', { question: 'Apakah bisa dicetak di rumah?', answer: 'Bisa. Berkas PDF diatur untuk kertas A4 dengan margin aman sehingga nyaman dicetak di printer rumahan.' })),
        page('katalog', 'Katalog',
          section('catalog', 'katalog-utama-anak', { title: 'Semua cerita & aktivitas', body: 'Cari judul atau saring usia dan jenisnya.', layout: 'grid', card: 'cover', columns: '3', search: true, sort: true, filters: true })),
        page('aktivitas', 'Aktivitas',
          section('steps', 'cara-mendampingi', { style: 'cards', eyebrow: 'Cara mendampingi', title: 'Tiga langkah membaca bersama', body: '', items: [
            { title: 'Baca dengan suara', body: 'Gunakan intonasi berbeda untuk tiap tokoh agar cerita lebih hidup.' },
            { title: 'Tanyakan perasaan tokoh', body: 'Ajak anak menebak apa yang dirasakan tokoh di halaman itu.' },
            { title: 'Kerjakan lembar aktivitas', body: 'Selesaikan satu lembar mewarnai atau menghitung setelah membaca.' },
          ] }),
          section('contact', 'kontak-anak', { title: 'Usul tema cerita baru?', body: 'Kami senang mendengar ide dari orang tua dan guru. Kirim pesan singkat lewat email di bawah.' })),
        page('untuk-orangtua', 'Untuk orang tua',
          section('faq', 'faq-anak-format', { question: 'Format apa yang saya terima?', answer: 'Ebook cerita dikirim dalam PDF berwarna, dan lembar aktivitas tersedia dalam PDF hitam putih yang lebih hemat tinta.' }),
          section('faq', 'faq-anak-audio', { question: 'Apakah ada audio cerita?', answer: 'Paket dongeng menyertakan audio cerita yang dibacakan dengan tempo lambat, cocok untuk didengarkan sebelum tidur.' }),
          section('faq', 'faq-anak-lisensi', { question: 'Boleh dipakai di kelas atau taman bacaan?', answer: 'Untuk pemakaian pribadi di rumah, satu pembelian sudah cukup. Untuk kelas atau taman bacaan, tersedia lisensi khusus di halaman kontak.' })),
      ],
    };
  },
  demo(): ModularStorefront {
    const site = ceritaAnak.create({
      title: 'Cerita dan aktivitas yang bikin anak semangat membaca setiap malam.',
      description: 'Ebook cerita bergambar, lembar mewarnai printable, dan dongeng audio untuk waktu belajar yang hangat bersama orang tua.',
    });
    site.header.brand = 'Cerita Anak';
    site.footer = { title: 'Cerita Anak', body: 'Ebook cerita anak dan lembar aktivitas printable.', links: true, email: '', buttonLabel: 'Untuk orang tua', buttonLink: 'page:untuk-orangtua' };
    return {
      slug: 'cerita-anak', name: 'Cerita Anak', config: { schemaVersion: 2, theme: { accent: 'violet' }, site },
      offers: [
        { slug: 'cerita-awan-kecil', name: 'Ebook Cerita: Petualangan Awan Kecil', description: 'Cerita bergambar 24 halaman tentang awan kecil yang belajar berbagi hujan.', type: 'DIGITAL', priceIdr: 45000 },
        { slug: 'lembar-aktivitas-50', name: '50 Lembar Aktivitas Printable', description: 'Kumpulan lembar mewarnai, menghitung, dan mengenal huruf untuk anak usia dini.', type: 'DIGITAL', priceIdr: 39000 },
        { slug: 'paket-dongeng-audio', name: 'Paket Dongeng + Audio', description: 'Tiga ebook cerita dengan audio dongeng yang dibacakan lembut untuk waktu tidur.', type: 'DIGITAL', priceIdr: 69000 },
      ],
    };
  },
};

const strategiKonten: Template = {
  id: 'strategi-konten',
  name: 'Strategi Konten',
  tagline: 'Toko playbook marketing bergaya majalah: headline kapital, oranye-hitam, dan katalog bento.',
  description: 'Hero banner besar dengan foto rapat tim, katalog bento dengan kartu pertama serba hitam, band angka oranye, daftar bab, dan kutipan tebal. Pas untuk playbook konten, template audit media sosial, dan peta peluncuran produk.',
  category: 'Playbook marketing digital',
  tags: ['Marketing', 'Konten', 'Playbook'],
  palette: 'headline',
  typeface: 'modern',
  vibe: 'bold',
  create({ title, description }): StoreSite {
    return {
      template: 'strategi-konten',
      appearance: { typeface: 'modern', spacing: 'compact', palette: 'headline', radius: 'sharp', motion: 'full' },
      header: { brand: '', style: 'text', links: true, sticky: true, buttonLabel: 'Ambil playbook', buttonLink: 'page:katalog' },
      footer: { title: '', body: 'Playbook dan template konten untuk tim marketing yang ingin bergerak terukur.', links: true, email: '', buttonLabel: '', buttonLink: '' },
      pages: [
        page('home', 'Beranda',
          section('hero', 'hero-konten', { eyebrow: 'Playbook marketing digital', title, body: description, image: photo('1556761175-b413da4baf72', 1400), artwork: 'none', layout: 'banner', buttonLabel: 'Lihat playbook', buttonLink: 'page:katalog' }),
          section('catalog', 'katalog-beranda', { title: 'Playbook & template', body: 'Panduan dan lembar kerja yang bisa langsung dipakai tim marketing.', layout: 'bento', card: 'cover', columns: '3', search: false }),
          section('stats', 'angka-konten', { tone: 'blue', items: [
            { value: '90 hari', label: 'Rencana konten' }, { value: '48', label: 'Format & template' },
            { value: '12', label: 'Studi kasus merek lokal' }, { value: '4,9/5', label: 'Rating pembaca' },
          ] }),
          section('chapters', 'isi-playbook', { style: 'list', eyebrow: 'Isi playbook', title: 'Lima bab yang bisa dieksekusi minggu ini', body: '', items: [
            { title: 'Riset audiens', body: 'Pertanyaan wawancara dan cara merangkum temuan jadi pilar konten.' },
            { title: 'Pilar konten', body: 'Menentukan tiga sampai empat tema yang membuat merek mudah diingat.' },
            { title: 'Kalender 90 hari', body: 'Alur mingguan yang realistis untuk tim kecil dengan sumber daya terbatas.' },
            { title: 'Produksi & distribusi', body: 'Format ulang konten untuk berbagai kanal tanpa menambah beban kerja.' },
            { title: 'Evaluasi mingguan', body: 'Metrik sederhana yang benar-benar perlu dilihat tiap pekan.' },
          ] }),
          section('feature', 'sorotan-konten', { eyebrow: 'Template', title: 'Semua lembar kerja tersedia dalam Notion & Spreadsheet', body: 'Pilih format yang paling nyaman untuk timmu, isinya sama lengkap.', tone: 'blue', layout: 'row', buttonLabel: 'Lihat katalog', buttonLink: 'page:katalog' }),
          section('quote', 'quote-konten', { quote: 'Konten yang konsisten bukan hasil ide brilian tiap hari, tapi sistem yang berjalan tiap minggu.', name: 'Strategi Konten', role: 'Catatan playbook', tone: 'lime' })),
        page('katalog', 'Katalog',
          section('catalog', 'katalog-utama-konten', { title: 'Semua playbook & template', body: 'Saring berdasarkan jenis atau cari topiknya.', layout: 'bento', card: 'cover', columns: '3', search: true, sort: true, filters: true })),
        page('playbook', 'Playbook',
          section('chapters', 'bab-playbook', { style: 'split', eyebrow: 'Bab inti', title: 'Empat lembar kerja yang paling sering dipakai', body: '', items: [
            { title: 'Peta audiens', body: 'Profil pembaca, pertanyaan mereka, dan kanal tempat mereka berkumpul.' },
            { title: 'Kalender 90 hari', body: 'Lembar perencanaan mingguan dengan status produksi tiap konten.' },
            { title: 'Lembar brief konten', body: 'Format ringkas agar penulis dan desainer punya pemahaman yang sama.' },
            { title: 'Dasbor evaluasi', body: 'Ringkasan metrik mingguan dengan keputusan tindak lanjut.' },
          ] }),
          section('text', 'catatan-playbook', { title: 'Dibuat dari kerja nyata tim kecil', body: 'Semua kerangka di playbook ini diuji di tim pemasaran berisi dua sampai lima orang. Fokusnya bukan mengejar tren, melainkan membangun kebiasaan produksi yang bisa diulang dan diukur.', tone: 'white' }),
          section('contact', 'kontak-konten', { title: 'Butuh pendampingan tim?', body: 'Untuk pelatihan internal atau penyesuaian playbook dengan industri kamu, kirim pesan singkat lewat email.' })),
        page('tanya-jawab', 'Tanya jawab',
          section('faq', 'faq-konten-pemula', { question: 'Apakah cocok untuk merek yang baru mulai?', answer: 'Cocok. Bab pertama membantu menentukan audiens dan pilar konten sebelum tim memproduksi konten dalam jumlah banyak.' }),
          section('faq', 'faq-konten-format', { question: 'Format apa yang saya terima?', answer: 'Setiap playbook tersedia dalam PDF siap cetak, salinan Notion, dan template Google Sheets untuk kalender serta dasbor.' }),
          section('faq', 'faq-konten-tim', { question: 'Boleh dipakai berapa orang dalam tim?', answer: 'Satu pembelian berlaku untuk satu tim berisi hingga lima orang di dalam satu perusahaan.' })),
      ],
    };
  },
  demo(): ModularStorefront {
    const site = strategiKonten.create({
      title: 'Sistem konten yang berjalan tiap minggu, bukan sekadar ide spontan.',
      description: 'Playbook, kalender 90 hari, dan lembar kerja praktis untuk tim marketing kecil yang ingin konsisten tanpa kelelahan.',
    });
    site.header.brand = 'Strategi Konten';
    site.footer = { title: 'Strategi Konten', body: 'Playbook dan template konten untuk tim marketing yang bergerak terukur.', links: true, email: '', buttonLabel: 'Baca bab inti', buttonLink: 'page:playbook' };
    return {
      slug: 'strategi-konten', name: 'Strategi Konten', config: { schemaVersion: 2, theme: { accent: 'violet' }, site },
      offers: [
        { slug: 'playbook-konten-90-hari', name: 'Playbook Konten 90 Hari', description: 'Panduan lengkap menyusun pilar konten, kalender 90 hari, dan ritme evaluasi mingguan.', type: 'DIGITAL', priceIdr: 99000 },
        { slug: 'template-audit-medsos', name: 'Template Audit Media Sosial', description: 'Lembar audit untuk menilai performa kanal, konten, dan pesan merek dalam satu jam.', type: 'DIGITAL', priceIdr: 49000 },
        { slug: 'peta-peluncuran-produk', name: 'Peta Peluncuran Produk', description: 'Kerangka kampanye peluncuran dari teaser, peluncuran, sampai evaluasi pasca-rilis.', type: 'DIGITAL', priceIdr: 79000 },
      ],
    };
  },
};

const stikerCetak: Template = {
  id: 'stiker-cetak',
  name: 'Stiker Cetak',
  tagline: 'Toko printable stiker bergaya buku tempel: ungu lembut, kartu bergaris putus-putus, dan lembar stiker.',
  description: 'Hero dengan artwork lembar stiker dan foto pensil warna, katalog kartu bergaris potong putus-putus, keunggulan printable, daftar isi, dan langkah cetak. Pas untuk stiker planner, lembar catatan, dan label hadiah.',
  category: 'Printable stiker & planner',
  tags: ['Stiker', 'Printable', 'Planner'],
  palette: 'sticker',
  typeface: 'soft',
  vibe: 'light',
  create({ title, description }): StoreSite {
    return {
      template: 'stiker-cetak',
      appearance: { typeface: 'soft', spacing: 'relaxed', palette: 'sticker', radius: 'round', motion: 'full' },
      header: { brand: '', style: 'mark', links: true, sticky: false, buttonLabel: 'Lihat paket', buttonLink: 'page:katalog' },
      footer: { title: '', body: 'Stiker dan lembar printable siap cetak untuk planner, hadiah, dan catatan harian.', links: true, email: '', buttonLabel: '', buttonLink: '' },
      pages: [
        page('home', 'Beranda',
          section('hero', 'hero-stiker', { eyebrow: 'Printable stiker & planner', title, body: description, image: photo('1513542789411-b6a5d4f31634', 1400), artwork: 'sheet', layout: 'split', buttonLabel: 'Lihat paket', buttonLink: 'page:katalog' }),
          section('catalog', 'katalog-beranda', { title: 'Paket printable terlaris', body: 'Stiker, lembar catatan, dan label hadiah siap cetak di kertas A4.', layout: 'grid', card: 'cover', columns: '3', search: false }),
          section('perks', 'kenapa-stiker', { style: 'cards', columns: '3', eyebrow: 'Kenapa printable', title: 'Cetak sendiri, ulangi sesuka hati', body: '', items: [
            { title: 'Sekali beli, cetak berkali-kali', body: 'Berkas bisa dipakai ulang untuk kebutuhan pribadi tanpa biaya tambahan.' },
            { title: 'Format A4 & Letter', body: 'Dua ukuran kertas paling umum sudah disiapkan dalam satu paket.' },
            { title: 'Panduan cetak jelas', body: 'Rekomendasi jenis kertas, skala cetak, dan cara memotong rapi.' },
          ] }),
          section('chapters', 'isi-paket-stiker', { style: 'cards', eyebrow: 'Isi tiap paket', title: 'Apa yang kamu unduh', body: '', items: [
            { title: 'File PDF siap cetak', body: 'Tata letak rapi dengan garis potong dan margin aman.' },
            { title: 'Lembar instruksi ukuran', body: 'Panduan skala 100% agar ukuran stiker tidak bergeser.' },
            { title: 'Rekomendasi kertas & tinta', body: 'Pilihan kertas stiker, label, atau HVS sesuai kebutuhanmu.' },
          ] }),
          section('quote', 'quote-stiker', { quote: 'Meja yang rapi dimulai dari satu lembar stiker yang tepat.', name: 'Stiker Cetak', role: 'Catatan perancang', tone: 'white' })),
        page('katalog', 'Katalog',
          section('catalog', 'katalog-utama-stiker', { title: 'Semua printable', body: 'Cari tema atau saring jenisnya.', layout: 'grid', card: 'cover', columns: '3', search: true, sort: true, filters: true })),
        page('panduan-cetak', 'Panduan cetak',
          section('steps', 'cara-cetak-stiker', { style: 'timeline', eyebrow: 'Cara cetak', title: 'Tiga langkah mencetak di rumah', body: '', items: [
            { title: 'Unduh PDF', body: 'Simpan berkas ke perangkat yang terhubung dengan printer.' },
            { title: 'Atur ukuran 100%', body: 'Pilih opsi ukuran aktual, bukan fit to page, agar dimensi tetap pas.' },
            { title: 'Potong mengikuti garis', body: 'Gunakan gunting atau pemotong kertas di sepanjang garis potong.' },
          ] }),
          section('text', 'catatan-cetak', { title: 'Tips kertas dan tinta', body: 'Untuk stiker tempel, gunakan kertas stiker matte atau label A4. Untuk lembar catatan, kertas HVS 80 gsm sudah nyaman dipakai. Cetak dengan mode kualitas terbaik agar warna tetap cerah.', tone: 'white' })),
        page('bantuan', 'Bantuan',
          section('faq', 'faq-stiker-format', { question: 'Format berkas apa yang saya terima?', answer: 'Semua paket dikirim dalam PDF siap cetak dengan versi kertas A4 dan Letter dalam satu unduhan.' }),
          section('faq', 'faq-stiker-pemakaian', { question: 'Boleh dicetak untuk hadiah atau acara?', answer: 'Boleh untuk pemakaian pribadi, hadiah, dan acara kecil. Untuk dijual kembali sebagai stiker fisik, dibutuhkan lisensi khusus.' }),
          section('faq', 'faq-stiker-pembaruan', { question: 'Apakah ada paket printable baru?', answer: 'Paket baru dirilis hampir setiap bulan, dan pembeli paket yang sama mendapat pembaruan desain tanpa biaya tambahan.' }),
          section('contact', 'kontak-stiker', { title: 'Minta tema stiker khusus?', body: 'Ceritakan tema atau acara yang sedang disiapkan, kami bantu membuat paket printable yang sesuai.' })),
      ],
    };
  },
  demo(): ModularStorefront {
    const site = stikerCetak.create({
      title: 'Stiker dan lembar printable yang bikin planner terasa lebih menyenangkan.',
      description: 'Paket stiker lucu, lembar catatan harian, dan label hadiah siap cetak dengan garis potong rapi dan panduan lengkap.',
    });
    site.header.brand = 'Stiker Cetak';
    site.footer = { title: 'Stiker Cetak', body: 'Stiker dan lembar printable siap cetak untuk planner dan hadiah.', links: true, email: '', buttonLabel: 'Panduan cetak', buttonLink: 'page:panduan-cetak' };
    return {
      slug: 'stiker-cetak', name: 'Stiker Cetak', config: { schemaVersion: 2, theme: { accent: 'violet' }, site },
      offers: [
        { slug: 'paket-stiker-planner', name: 'Paket Stiker Planner Digital', description: 'Sepuluh lembar stiker siap cetak untuk penanda tanggal, cuaca, dan suasana hati.', type: 'DIGITAL', priceIdr: 35000 },
        { slug: 'lembar-catatan-harian', name: 'Lembar Catatan Harian Printable', description: 'Lembar catatan harian dan mingguan dengan tata letak lapang untuk dicetak di A4.', type: 'DIGITAL', priceIdr: 25000 },
        { slug: 'label-hadiah-stiker', name: 'Label Hadiah & Stiker Nama', description: 'Label hadiah dan stiker nama dengan desain lembut untuk acara keluarga dan ulang tahun.', type: 'DIGITAL', priceIdr: 29000 },
      ],
    };
  },
};

const mockupStudio: Template = {
  id: 'mockup-studio',
  name: 'Mockup Studio',
  tagline: 'Toko mockup bergaya studio netral: tulang, arang, tanah liat, dan label tipis.',
  description: 'Hero tenang dengan tumpukan papan presentasi di atas foto meja mockup, katalog kartu matte bersih, angka teknis, daftar isi paket, dan langkah mengganti desain. Pas untuk mockup stationery, kemasan produk, dan presentasi branding.',
  category: 'Mockup & presentasi desain',
  tags: ['Mockup', 'Branding', 'PSD'],
  palette: 'bone',
  typeface: 'modern',
  vibe: 'light',
  create({ title, description }): StoreSite {
    return {
      template: 'mockup-studio',
      appearance: { typeface: 'modern', spacing: 'relaxed', palette: 'bone', radius: 'sharp', motion: 'subtle' },
      header: { brand: '', style: 'text', links: true, sticky: true, buttonLabel: 'Lihat koleksi', buttonLink: 'page:katalog' },
      footer: { title: '', body: 'Mockup siap pakai untuk memamerkan karya desain tanpa sesi foto.', links: true, email: '', buttonLabel: '', buttonLink: '' },
      pages: [
        page('home', 'Beranda',
          section('hero', 'hero-mockup', { eyebrow: 'Mockup produk & branding', title, body: description, image: photo('1586953208448-b95a79798f07', 1400), artwork: 'stack', layout: 'split', buttonLabel: 'Lihat koleksi', buttonLink: 'page:katalog' }),
          section('catalog', 'katalog-beranda', { title: 'Koleksi mockup', body: 'Scene siap pakai untuk memamerkan karya tanpa sesi foto.', layout: 'grid', card: 'cover', columns: '3', search: false }),
          section('stats', 'angka-mockup', { tone: 'white', items: [
            { value: 'PSD · Figma', label: 'Format berkas' }, { value: '4K', label: 'Resolusi kanvas' },
            { value: '120+', label: 'Scene & objek' }, { value: '1 klik', label: 'Ganti desain via smart object' },
          ] }),
          section('chapters', 'isi-paket-mockup', { style: 'list', eyebrow: 'Isi paket', title: 'Semua berkas tertata per kategori', body: '', items: [
            { title: 'Mockup stationery', body: 'Kartu nama, kop surat, amplop, dan notebook dengan bayangan lembut.' },
            { title: 'Kemasan & label', body: 'Botol, kotak, dan pouch dengan label yang bisa diganti.' },
            { title: 'Layar & perangkat', body: 'Ponsel, tablet, dan laptop dengan tampilan layar siap tempel.' },
            { title: 'Scene interior', body: 'Meja kerja, rak, dan ruang pamer untuk presentasi brand.' },
          ] }),
          section('steps', 'cara-pakai-mockup', { style: 'compact', eyebrow: 'Cara pakai', title: 'Tiga langkah mengganti desain', body: '', items: [
            { title: 'Buka berkas', body: 'Pilih scene sesuai kebutuhan di Photoshop atau Figma.' },
            { title: 'Ganti smart object', body: 'Klik dua kali lapisan desain, tempel karyamu, lalu simpan.' },
            { title: 'Ekspor hasil', body: 'Simpan sebagai JPG atau PNG resolusi tinggi untuk portofolio.' },
          ] }),
          section('faq', 'faq-mockup-aplikasi', { question: 'Aplikasi apa yang dibutuhkan?', answer: 'Berkas tersedia untuk Photoshop (PSD) dan Figma. Smart object di PSD sudah diatur sehingga desain mengikuti perspektif objek.' }),
          section('faq', 'faq-mockup-pemula', { question: 'Apakah bisa dipakai pemula?', answer: 'Bisa. Setiap berkas disertai panduan singkat dan video 60 detik cara mengganti desain.' })),
        page('katalog', 'Katalog',
          section('catalog', 'katalog-utama-mockup', { title: 'Semua mockup', body: 'Cari berdasarkan jenis atau saring formatnya.', layout: 'grid', card: 'cover', columns: '3', search: true, sort: true, filters: true })),
        page('cara-pakai', 'Cara pakai',
          section('chapters', 'tips-mockup', { style: 'split', eyebrow: 'Tips', title: 'Empat hal yang membuat presentasi desain terlihat mahal', body: '', items: [
            { title: 'Pilih latar yang tenang', body: 'Warna netral membuat karya desain menjadi pusat perhatian.' },
            { title: 'Perhatikan arah cahaya', body: 'Samakan bayangan karya dengan arah cahaya pada scene.' },
            { title: 'Beri ruang bernapas', body: 'Jangan memenuhi seluruh kanvas; sisakan ruang kosong di sekitar objek.' },
            { title: 'Konsisten antarhalaman', body: 'Gunakan palet dan pencahayaan serupa di seluruh presentasi.' },
          ] }),
          section('text', 'catatan-mockup', { title: 'Dibuat oleh desainer untuk desainer', body: 'Setiap mockup diuji dengan berbagai rasio desain, dari kartu nama sampai kemasan tinggi. Smart object tidak terkunci sehingga kamu bisa menyesuaikan pencahayaan dan bayangan bila perlu.', tone: 'white' }),
          section('contact', 'kontak-mockup', { title: 'Butuh scene mockup khusus?', body: 'Ceritakan produk yang ingin dipamerkan, kami bantu pilih scene yang paling pas atau buatkan sesuai kebutuhan.' })),
        page('tanya-jawab', 'Tanya jawab',
          section('faq', 'faq-mockup-lisensi', { question: 'Boleh dipakai untuk presentasi klien?', answer: 'Boleh. Mockup boleh dipakai untuk portofolio dan presentasi klien, tetapi berkas aslinya tidak boleh dijual ulang.' }),
          section('faq', 'faq-mockup-pembaruan', { question: 'Apakah koleksi bertambah?', answer: 'Scene baru ditambahkan berkala, dan pembeli paket mendapat scene tambahan tanpa biaya lagi.' }),
          section('faq', 'faq-mockup-resolusi', { question: 'Berapa resolusi berkasnya?', answer: 'Kanvas utama berukuran 4000 piksel pada sisi terpanjang, cukup untuk cetak dan presentasi resolusi tinggi.' })),
      ],
    };
  },
  demo(): ModularStorefront {
    const site = mockupStudio.create({
      title: 'Presentasikan karya desainmu dengan mockup yang terlihat seperti sesi foto nyata.',
      description: 'Mockup stationery, kemasan produk, dan perangkat layar beresolusi tinggi dengan smart object yang mudah diganti.',
    });
    site.header.brand = 'Mockup Studio';
    site.footer = { title: 'Mockup Studio', body: 'Mockup siap pakai untuk memamerkan karya desain.', links: true, email: '', buttonLabel: 'Baca tips', buttonLink: 'page:cara-pakai' };
    return {
      slug: 'mockup-studio', name: 'Mockup Studio', config: { schemaVersion: 2, theme: { accent: 'violet' }, site },
      offers: [
        { slug: 'mockup-stationery-branding', name: 'Mockup Stationery & Branding', description: 'Dua puluh lima scene kartu nama, kop surat, amplop, dan notebook untuk presentasi identitas merek.', type: 'DIGITAL', priceIdr: 129000 },
        { slug: 'mockup-kemasan-produk', name: 'Mockup Kemasan & Label Produk', description: 'Delapan belas mockup botol, kotak, dan pouch dengan label siap ganti.', type: 'DIGITAL', priceIdr: 149000 },
        { slug: 'mockup-perangkat-layar', name: 'Mockup Perangkat & Layar', description: 'Dua puluh scene ponsel, tablet, dan laptop untuk menampilkan situs atau aplikasi.', type: 'DIGITAL', priceIdr: 99000 },
      ],
    };
  },
};

const motifPola: Template = {
  id: 'motif-pola',
  name: 'Motif Pola',
  tagline: 'Toko motif dan tekstur bergaya studio pola: karang-biru, kotak warna, dan artwork tile motif.',
  description: 'Hero dengan artwork empat tile motif di atas foto warna-warni, katalog kartu poster 4 kolom berbingkai tinta, band angka, daftar cara pakai, dan kutipan desainer. Pas untuk pattern seamless, latar abstrak, dan tekstur siap cetak.',
  category: 'Motif & tekstur digital',
  tags: ['Pattern', 'Tekstur', 'Latar'],
  palette: 'motif',
  typeface: 'modern',
  vibe: 'cool',
  create({ title, description }): StoreSite {
    return {
      template: 'motif-pola',
      appearance: { typeface: 'modern', spacing: 'compact', palette: 'motif', radius: 'sharp', motion: 'full' },
      header: { brand: '', style: 'mark', links: true, sticky: false, buttonLabel: 'Lihat motif', buttonLink: 'page:katalog' },
      footer: { title: '', body: 'Motif seamless, latar abstrak, dan tekstur siap pakai untuk proyek digital maupun cetak.', links: true, email: '', buttonLabel: '', buttonLink: '' },
      pages: [
        page('home', 'Beranda',
          section('hero', 'hero-motif', { eyebrow: 'Motif & tekstur digital', title, body: description, image: photo('1541701494587-cb58502866ab', 1400), artwork: 'pattern', layout: 'split', buttonLabel: 'Jelajahi motif', buttonLink: 'page:katalog' }),
          section('catalog', 'katalog-beranda', { title: 'Paket motif terbaru', body: 'Pattern seamless siap pakai untuk kain, kemasan, dan latar digital.', layout: 'grid', card: 'poster', columns: '4', search: false }),
          section('stats', 'angka-motif', { tone: 'blue', items: [
            { value: '100+', label: 'Motif seamless' }, { value: '4K', label: 'Resolusi latar' },
            { value: 'SVG · PNG', label: 'Format berkas' }, { value: 'CMYK', label: 'Siap cetak kain' },
          ] }),
          section('chapters', 'cara-pakai-motif', { style: 'split', eyebrow: 'Cara pakai', title: 'Empat cara memakai motif', body: '', items: [
            { title: 'Kemasan produk', body: 'Bungkus, label, dan kantong kertas dengan motif yang senada.' },
            { title: 'Latar presentasi', body: 'Gunakan versi resolusi tinggi sebagai latar slide atau sampul.' },
            { title: 'Kain & fashion', body: 'Berkas CMYK siap dicetak pada kain dan merchandise.' },
            { title: 'Situs web', body: 'Motif mulus untuk hero, kartu, dan pola latar halaman.' },
          ] }),
          section('quote', 'quote-motif', { quote: 'Motif yang baik terasa akrab tanpa membuat mata lelah.', name: 'Motif Pola', role: 'Catatan desainer', tone: 'lime' }),
          section('feature', 'sorotan-motif', { eyebrow: 'Lisensi', title: 'Bebas dipakai untuk proyek klien', body: 'Satu pembelian untuk satu kreator, termasuk pekerjaan klien dan produk berbayar.', tone: 'blue', layout: 'center', buttonLabel: 'Baca lisensi', buttonLink: 'page:lisensi' })),
        page('katalog', 'Katalog',
          section('catalog', 'katalog-utama-motif', { title: 'Semua motif & tekstur', body: 'Cari nama motif atau saring jenisnya.', layout: 'grid', card: 'poster', columns: '4', search: true, sort: true, filters: true })),
        page('lisensi', 'Lisensi',
          section('text', 'lisensi-motif', { title: 'Lisensi pemakaian', body: 'Satu pembelian memberi hak pakai untuk satu kreator di proyek pribadi dan pekerjaan klien, termasuk produk berbayar.\n\nBerkas asli tidak boleh dijual ulang atau dibagikan sebagai paket motif. Untuk tim atau studio, tersedia lisensi tim di halaman kontak.', tone: 'white' }),
          section('faq', 'faq-motif-lisensi', { question: 'Apakah boleh dipakai untuk produk berbayar?', answer: 'Boleh. Motif boleh dipakai pada kemasan, kain, dan produk berbayar selama bukan menjual ulang berkas motifnya.' }),
          section('contact', 'kontak-motif', { title: 'Butuh motif khusus untuk merek?', body: 'Ceritakan gaya dan warna yang kamu inginkan, kami bantu susun motif khusus sesuai identitas merekmu.' })),
        page('pakai', 'Panduan',
          section('steps', 'cara-pasang-motif', { style: 'compact', eyebrow: 'Cara pakai', title: 'Tiga langkah memakai motif di proyek', body: '', items: [
            { title: 'Pilih format', body: 'Gunakan SVG untuk vektor tajam atau PNG 4K untuk cepat.' },
            { title: 'Atur skala motif', body: 'Uji skala kecil dan besar untuk melihat ritme pola yang nyaman.' },
            { title: 'Uji warna cetak', body: 'Untuk kain atau kemasan, minta uji cetak kecil sebelum produksi.' },
          ] }),
          section('text', 'catatan-pakai-motif', { title: 'Motif mulus tanpa sambungan terlihat', body: 'Semua pattern dibuat dengan pengulangan yang sudah diuji pada sumbu horizontal dan vertikal. Saat memasang, gunakan mode tile atau repeat dan pastikan skala tidak terpotong di tepi.', tone: 'white' })),
      ],
    };
  },
  demo(): ModularStorefront {
    const site = motifPola.create({
      title: 'Motif dan tekstur yang membuat proyekmu langsung terasa punya karakter.',
      description: 'Koleksi pattern seamless, latar abstrak 4K, dan tekstur siap cetak dengan warna yang serasi dan lisensi jelas.',
    });
    site.header.brand = 'Motif Pola';
    site.footer = { title: 'Motif Pola', body: 'Motif seamless, latar abstrak, dan tekstur siap pakai.', links: true, email: '', buttonLabel: 'Baca lisensi', buttonLink: 'page:lisensi' };
    return {
      slug: 'motif-pola', name: 'Motif Pola', config: { schemaVersion: 2, theme: { accent: 'violet' }, site },
      offers: [
        { slug: 'motif-seamless-kain', name: '100 Motif Seamless Kain', description: 'Seratus motif vektor mulus untuk kain, kemasan, dan merchandise dalam format SVG dan PNG.', type: 'DIGITAL', priceIdr: 149000 },
        { slug: 'paket-latar-abstrak-4k', name: 'Paket Latar Abstrak 4K', description: 'Tiga puluh latar abstrak resolusi 4K untuk presentasi, situs, dan konten media sosial.', type: 'DIGITAL', priceIdr: 99000 },
        { slug: 'tekstur-kertas-grain', name: 'Tekstur Kertas & Grain', description: 'Dua puluh tekstur kertas, kain, dan grain halus untuk memberi kedalaman pada desain.', type: 'DIGITAL', priceIdr: 69000 },
        { slug: 'motif-gradasi-retro', name: 'Motif Gradasi Retro', description: 'Lima belas latar gradasi bernuansa retro untuk poster, sampul, dan hero situs.', type: 'DIGITAL', priceIdr: 59000 },
      ],
    };
  },
};

const naskahAcara: Template = {
  id: 'naskah-acara',
  name: 'Naskah Acara',
  tagline: 'Toko naskah MC dan acara bergaya panggung: burgundy, emas, serif klasik, dan bingkai cue.',
  description: 'Hero dengan kartu cue bergaya klasik di atas foto panggung, katalog daftar naskah yang mudah dipindai, galeri bingkai emas, daftar isi segmen acara, dan langkah latihan. Pas untuk naskah MC, pidato formal, dan susunan acara.',
  category: 'Template naskah & acara',
  tags: ['MC', 'Pidato', 'Susunan acara'],
  palette: 'panggung',
  typeface: 'editorial',
  vibe: 'warm',
  create({ title, description }): StoreSite {
    return {
      template: 'naskah-acara',
      appearance: { typeface: 'editorial', spacing: 'relaxed', palette: 'panggung', radius: 'sharp', motion: 'subtle' },
      header: { brand: '', style: 'text', links: true, sticky: false, buttonLabel: 'Lihat naskah', buttonLink: 'page:katalog' },
      footer: { title: '', body: 'Naskah MC, pidato, dan susunan acara yang tinggal disesuaikan dengan acaramu.', links: true, email: '', buttonLabel: '', buttonLink: '' },
      pages: [
        page('home', 'Beranda',
          section('hero', 'hero-naskah', { eyebrow: 'Naskah MC & acara', title, body: description, image: photo('1511578314322-379afb476865', 1400), artwork: 'cards', layout: 'split', buttonLabel: 'Pilih naskah', buttonLink: 'page:katalog' }),
          section('catalog', 'katalog-beranda', { title: 'Naskah paling sering dipakai', body: 'Template naskah, susunan acara, dan kartu cue yang tinggal disesuaikan.', layout: 'list', card: 'minimal', search: false }),
          section('gallery', 'cuplikan-acara', { style: 'tiles', eyebrow: 'Cuplikan', title: 'Acara yang bisa kamu siapkan', body: '', items: [
            { title: 'Pembukaan acara', caption: 'Sambutan, doa, dan pembuka formal', image: photo('1505373877841-8d25f7d46678', 900) },
            { title: 'Puncak acara', caption: 'Transisi segmen dan pengumuman utama', image: photo('1492684223066-81342ee5ff30', 900) },
            { title: 'Penutup', caption: 'Ucapan terima kasih dan foto bersama', image: photo('1540575467063-178a50c2df87', 900) },
          ] }),
          section('chapters', 'isi-naskah', { style: 'list', eyebrow: 'Isi naskah', title: 'Tersusun rapi per segmen acara', body: '', items: [
            { title: 'Pembukaan & salam', body: 'Kalimat sapaan, perkenalan diri, dan pengantar acara.' },
            { title: 'Sambutan & doa', body: 'Transisi ke sambutan tamu kehormatan dan doa pembuka.' },
            { title: 'Rangkaian acara inti', body: 'Naskah transisi tiap segmen dengan catatan waktu.' },
            { title: 'Penutup & foto bersama', body: 'Ucapan terima kasih, informasi lanjutan, dan ajakan berfoto.' },
          ] }),
          section('quote', 'quote-naskah', { quote: 'MC yang tenang adalah MC yang naskahnya sudah dilatih dua kali.', name: 'Naskah Acara', role: 'Catatan pembawa acara', tone: 'lime' })),
        page('katalog', 'Katalog',
          section('catalog', 'katalog-utama-naskah', { title: 'Semua naskah & template acara', body: 'Cari jenis acara atau saring formatnya.', layout: 'list', card: 'minimal', search: true, sort: true, filters: true })),
        page('panduan', 'Panduan',
          section('steps', 'cara-latihan', { style: 'timeline', eyebrow: 'Latihan', title: 'Tiga langkah melatih naskah', body: '', items: [
            { title: 'Baca keras sekali', body: 'Baca seluruh naskah dengan suara jelas untuk menandai kalimat yang sulit.' },
            { title: 'Tandai jeda & penekanan', body: 'Beri garis miring untuk jeda dan garis bawah untuk kata yang ditekankan.' },
            { title: 'Latihan dengan timer', body: 'Ukur durasi tiap segmen agar sesuai dengan susunan acara.' },
          ] }),
          section('text', 'catatan-panduan', { title: 'Siapkan rencana cadangan', body: 'Setiap naskah menyertakan catatan segmen opsional dan kalimat alternatif bila urutan acara berubah di menit terakhir. Simpan versi cetak kecil di atas panggung sebagai pegangan.', tone: 'white' })),
        page('bantuan', 'Bantuan',
          section('faq', 'faq-naskah-format', { question: 'Format apa yang saya terima?', answer: 'Naskah dikirim dalam DOCX dan PDF dengan tata letak yang nyaman dibaca di panggung, plus kartu cue versi cetak.' }),
          section('faq', 'faq-naskah-edit', { question: 'Boleh diubah sesuai acara?', answer: 'Boleh. Semua naskah dibuat untuk disesuaikan: ganti nama, jabatan, dan urutan segmen sesuai kebutuhan acaramu.' }),
          section('faq', 'faq-naskah-lisensi', { question: 'Boleh dipakai untuk banyak acara?', answer: 'Satu pembelian berlaku untuk pemakaian pribadi sebagai MC atau panitia. Untuk agensi atau tim event, tersedia lisensi tim.' }),
          section('contact', 'kontak-acara', { title: 'Butuh naskah khusus untuk acaramu?', body: 'Ceritakan jenis acara, durasi, dan susunan panitia, kami bantu menyusun naskah yang sesuai.' })),
      ],
    };
  },
  demo(): ModularStorefront {
    const site = naskahAcara.create({
      title: 'Naskah MC yang rapi membuat acara terasa lebih tenang dan berkesan.',
      description: 'Template naskah MC, pidato formal, dan susunan acara yang tinggal disesuaikan, lengkap dengan kartu cue dan catatan latihan.',
    });
    site.header.brand = 'Naskah Acara';
    site.footer = { title: 'Naskah Acara', body: 'Naskah MC, pidato, dan susunan acara siap disesuaikan.', links: true, email: '', buttonLabel: 'Lihat panduan', buttonLink: 'page:panduan' };
    return {
      slug: 'naskah-acara', name: 'Naskah Acara', config: { schemaVersion: 2, theme: { accent: 'violet' }, site },
      offers: [
        { slug: 'naskah-mc-pernikahan', name: 'Paket Naskah MC Pernikahan', description: 'Naskah lengkap akad dan resepsi dengan susunan acara, kartu cue, dan kalimat cadangan.', type: 'DIGITAL', priceIdr: 69000 },
        { slug: 'template-pidato-formal', name: 'Template Pidato Formal & Sambutan', description: 'Sepuluh kerangka pidato untuk pembukaan acara, sambutan, dan penutupan resmi.', type: 'DIGITAL', priceIdr: 45000 },
        { slug: 'susunan-acara-seminar', name: 'Susunan Acara Seminar & Konferensi', description: 'Susunan acara, naskah moderator, dan catatan teknis untuk seminar sehari.', type: 'DIGITAL', priceIdr: 55000 },
      ],
    };
  },
};

const kebunRumah: Template = {
  id: 'kebun-rumah',
  name: 'Kebun Rumah',
  tagline: 'Toko panduan berkebun bergaya jurnal taman: hijau daun, krem hangat, dan artwork tunas.',
  description: 'Hero dengan tunas dan foto tangan menanam, katalog kartu lembut, linimasa menanam, galeri tanaman berfoto, serta kutipan bergaya catatan pekebun. Pas untuk panduan berkebun, kalender tanam, dan ebook hidroponik rumahan.',
  category: 'Panduan berkebun & tanaman',
  tags: ['Berkebun', 'Tanaman', 'Ebook'],
  palette: 'kebun',
  typeface: 'editorial',
  vibe: 'warm',
  create({ title, description }): StoreSite {
    return {
      template: 'kebun-rumah',
      appearance: { typeface: 'editorial', spacing: 'relaxed', palette: 'kebun', radius: 'soft', motion: 'subtle' },
      announcement: { text: 'Musim tanam baru: panduan kebun rumahan edisi 2027 sudah tersedia.', tone: 'soft', buttonLabel: 'Lihat panduan', buttonLink: 'page:panduan' },
      header: { brand: '', style: 'text', links: true, sticky: false, buttonLabel: 'Mulai berkebun', buttonLink: 'page:kebun' },
      footer: { title: '', body: 'Panduan berkebun rumahan untuk lahan sempit, pot, dan hidroponik.', links: true, email: '', buttonLabel: '', buttonLink: '' },
      pages: [
        page('home', 'Beranda',
          section('hero', 'hero-kebun', { eyebrow: 'Panduan berkebun rumahan', title, body: description, image: photo('1416879595882-3373a0480b5b', 1400), artwork: 'sprout', layout: 'split', buttonLabel: 'Jelajahi kebun', buttonLink: 'page:kebun' }),
          section('catalog', 'katalog-beranda', { title: 'Panduan pilihan pekan ini', body: 'Panduan praktis untuk lahan sempit, pot, dan hidroponik rumahan.', layout: 'grid', card: 'cover', columns: '3', search: false }),
          section('steps', 'langkah-menanam', { style: 'timeline', eyebrow: 'Mulai dari nol', title: 'Empat langkah menanam di rumah', body: '', items: [
            { title: 'Petakan cahaya', body: 'Amati arah matahari di balkon atau halaman selama satu hari penuh.' },
            { title: 'Siapkan media tanam', body: 'Campur tanah, kompos, dan sekam dengan perbandingan sederhana.' },
            { title: 'Pilih tanaman sesuai ruang', body: 'Mulai dari sayuran daun dan herbs yang cepat panen.' },
            { title: 'Rawat dan catat', body: 'Catat penyiraman dan pertumbuhan di kalender tanam.' },
          ] }),
          section('perks', 'kenapa-kebun', { style: 'list', columns: '2', eyebrow: 'Kenapa panduan ini', title: 'Dibuat untuk pekebun kota', body: '', items: [
            { title: 'Lahan sempit', body: 'Resep pot dan rak vertikal untuk balkon serta teras sempit.' },
            { title: 'Bahan mudah', body: 'Media tanam dan pupuk yang tersedia di toko pertanian terdekat.' },
            { title: 'Kalender jelas', body: 'Jadwal semai, pindah tanam, dan panen untuk setiap musim.' },
            { title: 'Tanpa alat mahal', body: 'Cukup sekop kecil, pot, dan botol semprot untuk memulai.' },
          ] }),
          section('gallery', 'cuplikan-kebun', { style: 'tiles', eyebrow: 'Dari kebun pembaca', title: 'Tanaman yang tumbuh dari panduan ini', body: '', items: [
            { title: 'Semai di tray', caption: 'Bibit sayuran siap pindah ke pot', image: photo('1466692476868-aef1dfb1e735', 900) },
            { title: 'Sukulen di pot mint', caption: 'Tanaman kecil untuk meja kerja', image: photo('1485955900006-10f4d324d411', 900) },
            { title: 'Bonsai di teras', caption: 'Merawat tanaman lambat tumbuh', image: photo('1520412099551-62b6bafeb5bb', 900) },
          ] }),
          section('quote', 'quote-kebun', { quote: 'Menanam satu pot hari ini lebih baik daripada menunggu halaman luas tahun depan.', name: 'Kebun Rumah', role: 'Catatan penulis', tone: 'white' })),
        page('kebun', 'Kebun',
          section('catalog', 'katalog-kebun', { title: 'Semua panduan & kalender', body: 'Cari tanaman atau saring jenis panduannya.', layout: 'grid', card: 'cover', columns: '3', search: true, sort: true, filters: true })),
        page('panduan', 'Panduan',
          section('chapters', 'isi-panduan', { style: 'list', eyebrow: 'Isi buku', title: 'Empat bab utama', body: '', items: [
            { title: 'Menyiapkan ruang tanam', body: 'Memilih lokasi, pot, dan media tanam sesuai cahaya yang tersedia.' },
            { title: 'Menanam & menyemai', body: 'Kedalaman tanam, jarak, dan cara menyiram bibit muda.' },
            { title: 'Merawat tiap pekan', body: 'Pupuk, hama, dan tanda-tanda tanaman butuh lebih banyak air.' },
            { title: 'Panen & menanam ulang', body: 'Waktu panen dan cara menyiapkan pot untuk siklus berikutnya.' },
          ] }),
          section('text', 'catatan-panduan', { title: 'Dari balkon ke meja makan', body: 'Panduan ini ditulis untuk rumah dengan ruang terbatas. Setiap bab dimulai dari satu pot, lalu berkembang ke rak dan hidroponik sederhana sesuai kenyamananmu.\n\nTidak perlu membeli semua alat sekaligus. Mulai dari satu jenis tanaman yang paling sering kamu pakai di dapur.', tone: 'white' }),
          section('contact', 'kontak-kebun', { title: 'Tanya tanaman atau musim tanam?', body: 'Ceritakan kondisi cahaya dan ruang yang kamu punya, kami bantu pilih tanaman yang paling pas.' })),
        page('tanya-jawab', 'Tanya jawab',
          section('faq', 'faq-balkon', { question: 'Apakah panduan cocok untuk balkon sempit?', answer: 'Cocok. Ada bagian khusus yang membahas pot gantung, rak vertikal, dan tanaman yang tetap tumbuh di bawah sinar matahari tidak langsung.' }),
          section('faq', 'faq-format-kebun', { question: 'Format apa yang saya terima?', answer: 'Setiap panduan dikirim dalam PDF berwarna yang nyaman dibaca di ponsel maupun dicetak. Kalender tanam tersedia dalam versi PDF dan salinan digital.' }),
          section('faq', 'faq-pembaruan-kebun', { question: 'Apakah ada pembaruan musiman?', answer: 'Ya. Pembeli panduan yang sama mendapat pembaruan kalender tanam setiap musim tanpa biaya tambahan.' })),
      ],
    };
  },
  demo(): ModularStorefront {
    const site = kebunRumah.create({
      title: 'Kebun kecil yang rajin berbuah, bahkan di balkon sempit.',
      description: 'Panduan menanam sayuran dan herbs di rumah dengan langkah sederhana, kalender tanam, dan tips merawat tanaman dari pot pertama.',
    });
    site.header.brand = 'Kebun Rumah';
    site.footer = { title: 'Kebun Rumah', body: 'Panduan berkebun rumahan untuk lahan sempit, pot, dan hidroponik.', links: true, email: '', buttonLabel: 'Kenali kebun kami', buttonLink: 'page:panduan' };
    return {
      slug: 'kebun-rumah', name: 'Kebun Rumah', config: { schemaVersion: 2, theme: { accent: 'violet' }, site },
      offers: [
        { slug: 'panduan-berkebun-pemula', name: 'Panduan Berkebun untuk Pemula', description: 'Ebook 80 halaman berisi cara memilih pot, media tanam, dan merawat sayuran dari semai sampai panen.', type: 'DIGITAL', priceIdr: 59000 },
        { slug: 'kalender-tanam-12-bulan', name: 'Kalender Tanam 12 Bulan', description: 'Jadwal semai, pindah tanam, dan panen untuk 24 tanaman sayur dan herbs populer.', type: 'DIGITAL', priceIdr: 39000 },
        { slug: 'panduan-hidroponik-rumah', name: 'Panduan Hidroponik Rumahan', description: 'Sistem wick dan NFT sederhana dengan daftar alat, nutrisi, dan perawatan mingguan.', type: 'DIGITAL', priceIdr: 69000 },
      ],
    };
  },
};

const kopiRumahan: Template = {
  id: 'kopi-rumahan',
  name: 'Kopi Rumahan',
  tagline: 'Toko panduan seduh kopi bernuansa kafe malam: cokelat espresso, emas hangat, dan artwork dripper.',
  description: 'Hero gelap dengan artwork dripper dan foto pour-over, katalog menu dua kolom, daftar bab, galeri suasana seduh, serta kutipan serif miring. Pas untuk panduan manual brew, kartu resep rasio, dan kelas roasting rumahan.',
  category: 'Panduan kopi & manual brew',
  tags: ['Kopi', 'Manual brew', 'Kelas'],
  palette: 'espresso',
  typeface: 'classic',
  vibe: 'warm',
  create({ title, description }): StoreSite {
    return {
      template: 'kopi-rumahan',
      appearance: { typeface: 'classic', spacing: 'relaxed', palette: 'espresso', radius: 'sharp', motion: 'subtle' },
      announcement: { text: 'Edisi baru: kartu resep rasio 1:15 dan 1:16 sudah masuk paket.', tone: 'accent', buttonLabel: 'Lihat menu', buttonLink: 'page:menu' },
      header: { brand: '', style: 'mark', links: true, sticky: true, buttonLabel: 'Lihat menu', buttonLink: 'page:menu' },
      footer: { title: '', body: 'Panduan seduh kopi rumahan dengan takaran yang bisa diulang setiap pagi.', links: true, email: '', buttonLabel: '', buttonLink: '' },
      pages: [
        page('home', 'Beranda',
          section('hero', 'hero-kopi', { eyebrow: 'Panduan manual brew', title, body: description, image: photo('1442512595331-e89e73853f31', 1400), artwork: 'dripper', layout: 'split', buttonLabel: 'Jelajahi menu', buttonLink: 'page:menu' }),
          section('catalog', 'menu-beranda', { title: 'Racikan pilihan pekan ini', body: 'Panduan seduh, kartu resep, dan kelas singkat untuk kopi rumahan.', layout: 'grid', card: 'cover', columns: '2', search: false }),
          section('chapters', 'isi-panduan-kopi', { style: 'list', eyebrow: 'Isi panduan', title: 'Dari biji ke cangkir tanpa alat mahal', body: '', items: [
            { title: 'Kenali sangrai', body: 'Perbedaan sangrai terang dan gelap serta pengaruhnya pada rasa.' },
            { title: 'Rasio & gilingan', body: 'Takaran kopi dan air yang mudah ditimbang tanpa timbangan digital.' },
            { title: 'Teknik seduh', body: 'Pour-over, french press, dan kopi tubruk dengan hasil konsisten.' },
            { title: 'Mencatat rasa', body: 'Lembar catatan sederhana untuk mengulang seduhan favorit.' },
          ] }),
          section('gallery', 'suasana-seduh', { style: 'strip', eyebrow: 'Suasana seduh', title: 'Ritual pagi yang bisa diulang', body: '', items: [
            { title: 'Latte di meja kayu', caption: 'Menu susu untuk akhir pekan', image: photo('1509042239860-f550ce710b93', 900) },
            { title: 'Cangkir di atas biji', caption: 'Menakar rasio dari biji yang baru digiling', image: photo('1512568400610-62da28bc8a13', 900) },
            { title: 'Biji & latte', caption: 'Perbandingan sangrai untuk racikan rumahan', image: photo('1511920170033-f8396924c348', 900) },
          ] }),
          section('quote', 'quote-kopi', { quote: 'Secangkir kopi yang enak dimulai dari takaran yang dicatat, bukan dari alat yang mahal.', name: 'Kopi Rumahan', role: 'Catatan barista', tone: 'white' })),
        page('menu', 'Menu',
          section('catalog', 'katalog-menu', { title: 'Semua resep & panduan', body: 'Cari gaya seduh atau saring jenis panduannya.', layout: 'grid', card: 'cover', columns: '2', search: true, sort: true, filters: true })),
        page('racik', 'Cara seduh',
          section('steps', 'ritual-pour-over', { style: 'timeline', eyebrow: 'Ritual 4 menit', title: 'Langkah seduh pour-over di rumah', body: '', items: [
            { title: 'Panaskan air & bilas filter', body: 'Air sekitar 92 derajat Celsius, bilas filter kertas agar tidak berbau.' },
            { title: 'Masukkan kopi & blooming', body: 'Tuang air dua kali lipat berat kopi, diamkan 30 detik.' },
            { title: 'Tuang bertahap', body: 'Tuang melingkar pelan sampai total air sesuai rasio.' },
            { title: 'Aduk & nikmati', body: 'Aduk ringan carafe, tunggu suhu turun, lalu catat rasanya.' },
          ] }),
          section('text', 'catatan-rasio', { title: 'Catat rasio, ulangi rasio favoritmu', body: 'Rasio 1:15 menghasilkan seduhan yang lebih pekat, sedangkan 1:16 terasa lebih ringan. Mulailah dari salah satu, lalu ubah satu variabel saja setiap kali menyeduh: rasio, gilingan, atau suhu.\n\nDengan mencatat perubahan kecil, kamu akan menemukan resep yang paling cocok dengan biji kopi langgananmu.', tone: 'white' }),
          section('contact', 'kontak-kopi', { title: 'Bingung memilih alat seduh?', body: 'Ceritakan kebiasaan minum kopimu, kami bantu pilih alat dan panduan yang paling pas.' })),
        page('tanya-jawab', 'Tanya jawab',
          section('faq', 'faq-alat-kopi', { question: 'Apakah butuh alat mahal?', answer: 'Tidak. Semua resep diuji dengan dripper keramik sederhana, french press, dan gelas ukur rumahan.' }),
          section('faq', 'faq-biji-kopi', { question: 'Biji kopi apa yang cocok untuk pemula?', answer: 'Biji sangrai sedang dari petani lokal mudah ditemukan dan memaafkan variasi kecil saat menyeduh.' }),
          section('faq', 'faq-kelas-roasting', { question: 'Apakah kelas roasting memakai alat khusus?', answer: 'Kelas memakai wajan dan oven rumahan. Daftar alat lengkap dikirim sebelum kelas dimulai.' })),
      ],
    };
  },
  demo(): ModularStorefront {
    const site = kopiRumahan.create({
      title: 'Racikan kopi rumahan yang konsisten, tanpa perlu alat mahal.',
      description: 'Panduan manual brew, kartu resep rasio, dan kelas roasting singkat untuk menikmati kopi yang lebih enak setiap pagi.',
    });
    site.header.brand = 'Kopi Rumahan';
    site.footer = { title: 'Kopi Rumahan', body: 'Panduan seduh kopi rumahan dengan takaran yang bisa diulang.', links: true, email: '', buttonLabel: 'Baca cara seduh', buttonLink: 'page:racik' };
    return {
      slug: 'kopi-rumahan', name: 'Kopi Rumahan', config: { schemaVersion: 2, theme: { accent: 'violet' }, site },
      offers: [
        { slug: 'panduan-manual-brew', name: 'Panduan Manual Brew di Rumah', description: 'Ebook resep pour-over, french press, dan kopi tubruk dengan takaran gram yang mudah diikuti.', type: 'DIGITAL', priceIdr: 49000 },
        { slug: 'kartu-resep-kopi', name: 'Kartu Resep Rasio Kopi', description: 'Dua puluh kartu resep rasio dan gilingan siap cetak untuk ditempel di dapur.', type: 'DIGITAL', priceIdr: 29000 },
        { slug: 'kelas-roasting-rumahan', name: 'Kelas Roasting Kopi Rumahan', description: 'Kelas video singkat menyangrai biji kopi dengan wajan dan oven rumahan.', type: 'DIGITAL', priceIdr: 69000 },
      ],
    };
  },
};

const fotografiDasar: Template = {
  id: 'fotografi-dasar',
  name: 'Fotografi Dasar',
  tagline: 'Toko kelas fotografi bergaya darkroom: hitam pekat, merah safelight, dan artwork diafragma.',
  description: 'Hero gelap dengan artwork diafragma dan foto kamera, katalog kartu poster berbingkai merah, materi kurikulum, strip galeri, serta kutipan bergaya catatan ruang gelap. Pas untuk kelas fotografi, preset warna, dan ebook komposisi.',
  category: 'Kelas fotografi & preset',
  tags: ['Fotografi', 'Kelas', 'Preset'],
  palette: 'darkroom',
  typeface: 'tech',
  vibe: 'dark',
  create({ title, description }): StoreSite {
    return {
      template: 'fotografi-dasar',
      appearance: { typeface: 'tech', spacing: 'compact', palette: 'darkroom', radius: 'sharp', motion: 'subtle' },
      announcement: { text: 'Kelas batch baru dibuka: kuota 30 peserta per angkatan.', tone: 'accent', buttonLabel: 'Lihat kelas', buttonLink: 'page:kelas' },
      header: { brand: '', style: 'mark', links: true, sticky: true, buttonLabel: 'Ikut kelas', buttonLink: 'page:kelas' },
      footer: { title: '', body: 'Kelas fotografi digital, preset warna, dan panduan komposisi untuk pemula.', links: true, email: '', buttonLabel: '', buttonLink: '' },
      pages: [
        page('home', 'Beranda',
          section('hero', 'hero-foto', { eyebrow: 'Kelas fotografi digital', title, body: description, image: photo('1492691527719-9d1e07e534b4', 1400), artwork: 'aperture', layout: 'split', buttonLabel: 'Lihat kelas', buttonLink: 'page:kelas' }),
          section('catalog', 'kelas-beranda-foto', { title: 'Kelas & preset pilihan', body: 'Dari memahami segitiga eksposur sampai menyunting warna secara konsisten.', layout: 'grid', card: 'poster', columns: '3', search: false }),
          section('chapters', 'kurikulum-foto', { style: 'cards', eyebrow: 'Kurikulum', title: 'Empat bab yang bikin kamu paham kamera', body: '', items: [
            { title: 'Segitiga eksposur', body: 'ISO, diafragma, dan kecepatan rana dengan contoh nyata.' },
            { title: 'Cahaya & komposisi', body: 'Membaca arah cahaya dan menyusun bingkai yang enak dilihat.' },
            { title: 'Potret & jalanan', body: 'Pendekatan memotret orang dan momen tanpa membuat canggung.' },
            { title: 'Penyuntingan warna', body: 'Alur kerja dasar dan preset untuk hasil yang konsisten.' },
          ] }),
          section('steps', 'langkah-foto', { style: 'compact', eyebrow: 'Cara belajar', title: 'Tiga langkah mulai memotret manual', body: '', items: [
            { title: 'Kuasai mode manual', body: 'Mulai dari satu lensa dan satu objek selama sepekan.' },
            { title: 'Ikuti tugas mingguan', body: 'Setiap pekan ada tema dan batas jumlah bingkai.' },
            { title: 'Bahas hasil', body: 'Unggah tiga foto terbaik untuk mendapat umpan balik.' },
          ] }),
          section('gallery', 'galeri-foto', { style: 'strip', eyebrow: 'Dunia di balik lensa', title: 'Peralatan & suasana yang menemani', body: '', items: [
            { title: 'Kamera klasik', caption: 'Belajar membaca cahaya dari kamera sederhana', image: photo('1510127034890-ba27508e9f1c', 900) },
            { title: 'Cetak instan', caption: 'Menikmati hasil tanpa layar', image: photo('1526170375885-4d8ecf77b99f', 900) },
            { title: 'Meja penyuntingan', caption: 'Merapikan warna sebelum dibagikan', image: photo('1492619375914-88005aa9e8fb', 900) },
          ] }),
          section('faq', 'faq-kamera-hp', { question: 'Apakah perlu kamera mirrorless?', answer: 'Tidak wajib. Materi dasar bisa diikuti dengan kamera apa pun, termasuk kamera ponsel yang memiliki mode manual.' }),
          section('faq', 'faq-daring-foto', { question: 'Bagaimana kelas berlangsung?', answer: 'Kelas terdiri dari video singkat, tugas mingguan, dan sesi tanya jawab daring setiap Sabtu.' })),
        page('kelas', 'Kelas',
          section('catalog', 'katalog-kelas-foto', { title: 'Semua kelas & preset', body: 'Cari topik atau saring jenis materinya.', layout: 'grid', card: 'cover', columns: '3', search: true, sort: true, filters: true })),
        page('kurikulum', 'Kurikulum',
          section('chapters', 'daftar-kurikulum-foto', { style: 'split', eyebrow: 'Peta belajar', title: 'Empat keterampilan inti', body: '', items: [
            { title: 'Melihat cahaya', body: 'Mengenali arah, kualitas, dan warna cahaya di sekitar.' },
            { title: 'Mengatur kamera', body: 'Memilih diafragma dan kecepatan rana tanpa ragu.' },
            { title: 'Menyusun bingkai', body: 'Ruang negatif, garis, dan ritme visual di dalam foto.' },
            { title: 'Menyunting warna', body: 'Menjaga konsistensi warna untuk portofolio.' },
          ] }),
          section('text', 'catatan-kurikulum-foto', { title: 'Belajar dengan tugas kecil yang terukur', body: 'Setiap bab disertai tugas 15 menit dan daftar periksa penilaian diri. Kamu bisa mengulang tugas selama sepekan sebelum lanjut ke bab berikutnya.\n\nSemua contoh foto diambil oleh pengajar dengan peralatan sederhana agar mudah dibandingkan dengan hasilmu sendiri.', tone: 'white' }),
          section('contact', 'kontak-foto', { title: 'Tanya kamera atau lensa?', body: 'Sebutkan kamera yang kamu punya dan gaya foto yang ingin dikuasai, kami bantu pilih kelas yang paling pas.' })),
        page('tanya-jawab', 'Tanya jawab',
          section('faq', 'faq-pemula-foto', { question: 'Apakah cocok untuk pemula total?', answer: 'Cocok. Kelas dimulai dari fungsi dasar kamera dan tidak mengandaikan pengalaman fotografi sebelumnya.' }),
          section('faq', 'faq-preset-aplikasi', { question: 'Preset untuk aplikasi apa?', answer: 'Preset tersedia untuk Lightroom Classic, Lightroom mobile, dan Adobe Camera Raw.' }),
          section('faq', 'faq-akses-foto', { question: 'Berapa lama akses kelas?', answer: 'Rekaman kelas dan pembaruan materi bisa diakses tanpa batas waktu oleh pembeli yang sama.' })),
      ],
    };
  },
  demo(): ModularStorefront {
    const site = fotografiDasar.create({
      title: 'Belajar memotret manual tanpa istilah yang bikin pusing.',
      description: 'Kelas fotografi digital dengan tugas mingguan, preset warna siap pakai, dan panduan komposisi yang bisa dipraktikkan dengan kamera apa pun.',
    });
    site.header.brand = 'Fotografi Dasar';
    site.footer = { title: 'Fotografi Dasar', body: 'Kelas fotografi digital dan preset warna untuk pemula.', links: true, email: '', buttonLabel: 'Lihat kurikulum', buttonLink: 'page:kurikulum' };
    return {
      slug: 'fotografi-dasar', name: 'Fotografi Dasar', config: { schemaVersion: 2, theme: { accent: 'violet' }, site },
      offers: [
        { slug: 'kelas-fotografi-dasar', name: 'Kelas Fotografi Dasar 30 Hari', description: 'Kelas video dan tugas mingguan tentang eksposur, komposisi, potret, dan penyuntingan warna dasar.', type: 'DIGITAL', priceIdr: 149000 },
        { slug: 'preset-warna-hangat', name: 'Preset Warna Hangat untuk Lightroom', description: 'Dua belas preset warna hangat untuk foto jalanan, potret, dan suasana sore.', type: 'DIGITAL', priceIdr: 59000 },
        { slug: 'panduan-komposisi-30-hari', name: 'Panduan Komposisi 30 Hari', description: 'Ebook latihan komposisi harian dengan 30 tugas foto dan lembar evaluasi diri.', type: 'DIGITAL', priceIdr: 69000 },
      ],
    };
  },
};

const rasiLangit: Template = {
  id: 'rasi-langit',
  name: 'Rasi Langit',
  tagline: 'Toko panduan langit malam bernuansa observatorium: indigo pekat, emas bintang, dan artwork rasi.',
  description: 'Hero gelap dengan artwork rasi bintang dan foto galaksi, katalog kartu peta, deretan angka langit, daftar bab, galeri benda langit, serta kutipan miring di antara garis emas. Pas untuk peta bintang, jurnal pengamatan, dan kelas astrofotografi.',
  category: 'Panduan astronomi & jurnal langit',
  tags: ['Astronomi', 'Peta bintang', 'Jurnal'],
  palette: 'langit',
  typeface: 'editorial',
  vibe: 'cool',
  create({ title, description }): StoreSite {
    return {
      template: 'rasi-langit',
      appearance: { typeface: 'editorial', spacing: 'relaxed', palette: 'langit', radius: 'soft', motion: 'subtle' },
      announcement: { text: 'Jurnal langit edisi 2027 dengan peta bintang per bulan sudah tersedia.', tone: 'soft', buttonLabel: 'Lihat jurnal', buttonLink: 'page:jurnal' },
      header: { brand: '', style: 'text', links: true, sticky: false, buttonLabel: 'Lihat peta', buttonLink: 'page:peta' },
      footer: { title: '', body: 'Peta bintang, jurnal pengamatan, dan panduan astrofotografi untuk langit Indonesia.', links: true, email: '', buttonLabel: '', buttonLink: '' },
      pages: [
        page('home', 'Beranda',
          section('hero', 'hero-langit', { eyebrow: 'Panduan langit malam', title, body: description, image: photo('1519681393784-d120267933ba', 1400), artwork: 'constellation', layout: 'split', buttonLabel: 'Jelajahi peta', buttonLink: 'page:peta' }),
          section('catalog', 'peta-beranda', { title: 'Peta & jurnal langit', body: 'Panduan mengamati bintang, mencatat fase bulan, dan memotret langit malam.', layout: 'grid', card: 'cover', columns: '3', search: false }),
          section('stats', 'angka-langit', { tone: 'white', items: [
            { value: '88', label: 'Rasi terpetakan' }, { value: '12', label: 'Peta bulanan' },
            { value: '30', label: 'Lembar jurnal' }, { value: '4,9/5', label: 'Rating pembaca' },
          ] }),
          section('chapters', 'isi-jurnal', { style: 'list', eyebrow: 'Isi jurnal', title: 'Empat bagian untuk mengenal langit', body: '', items: [
            { title: 'Mengenal arah & rasi', body: 'Cara membaca peta bintang dan menemukan rasi utama.' },
            { title: 'Fase bulan', body: 'Kalender fase bulan dan waktu terbaik mengamatinya.' },
            { title: 'Catatan pengamatan', body: 'Lembar log tanggal, cuaca, dan objek yang terlihat.' },
            { title: 'Fotografi langit malam', body: 'Pengaturan dasar kamera dan ponsel untuk menangkap bintang.' },
          ] }),
          section('gallery', 'cuplikan-langit', { style: 'tiles', eyebrow: 'Cuplikan', title: 'Langit yang akan kamu pelajari', body: '', items: [
            { title: 'Pita Bima Sakti', caption: 'Waktu terbaik melihatnya di luar kota', image: photo('1444703686981-a3abbc4d4fe3', 900) },
            { title: 'Bulan purnama', caption: 'Mengenali permukaan bulan dengan teleskop kecil', image: photo('1532693322450-2cb5c511067d', 900) },
            { title: 'Galaksi jauh', caption: 'Objek langit dalam yang terlihat dengan binokular', image: photo('1543722530-d2c3201371e7', 900) },
          ] }),
          section('quote', 'quote-langit', { quote: 'Langit malam tidak pernah sama dua kali. Jurnal membuatmu memperhatikan bedanya.', name: 'Rasi Langit', role: 'Catatan pengamat', tone: 'white' })),
        page('peta', 'Peta bintang',
          section('catalog', 'katalog-peta', { title: 'Semua peta & panduan', body: 'Cari rasi atau saring jenis panduannya.', layout: 'grid', card: 'poster', columns: '3', search: true, sort: true, filters: true })),
        page('jurnal', 'Jurnal',
          section('chapters', 'bagian-jurnal', { style: 'cards', eyebrow: 'Cara mengisi', title: 'Empat halaman yang diulang tiap bulan', body: '', items: [
            { title: 'Peta bulan ini', body: 'Posisi rasi utama dan fase bulan sepanjang bulan berjalan.' },
            { title: 'Log pengamatan', body: 'Catat tanggal, jam, cuaca, dan objek yang berhasil dilihat.' },
            { title: 'Sketsa langit', body: 'Ruang gambar untuk menandai posisi bintang dan planet.' },
            { title: 'Refleksi bulanan', body: 'Tiga pertanyaan singkat tentang apa yang paling menarik bulan ini.' },
          ] }),
          section('text', 'catatan-langit', { title: 'Cukup 15 menit di depan jendela', body: 'Tidak perlu teleskop untuk mulai mengamati. Sebagian besar bab bisa diikuti dari halaman rumah dengan mata telanjang atau binokular sederhana.\n\nJurnal dirancang untuk iklim tropis dengan catatan musim hujan dan awan yang sering menutup langit.', tone: 'white' }),
          section('contact', 'kontak-langit', { title: 'Tanya waktu pengamatan di kotamu?', body: 'Sebutkan kota dan bulan pengamatanmu, kami bantu perkirakan objek langit yang paling mudah dilihat.' })),
        page('tanya-jawab', 'Tanya jawab',
          section('faq', 'faq-cetak-langit', { question: 'Apakah peta bisa dicetak?', answer: 'Bisa. Setiap peta disiapkan dalam ukuran A4 dan A3 dengan latar gelap yang nyaman dibaca malam hari.' }),
          section('faq', 'faq-teleskop', { question: 'Apakah perlu teleskop?', answer: 'Tidak. Bab pengamatan dirancang untuk mata telanjang dan binokular 10x50, dengan catatan tambahan bila memakai teleskop.' }),
          section('faq', 'faq-pembaruan-langit', { question: 'Apakah peta diperbarui?', answer: 'Peta edisi 2027 disertai pembaruan posisi bulan dan planet setiap awal bulan tanpa biaya tambahan.' })),
      ],
    };
  },
  demo(): ModularStorefront {
    const site = rasiLangit.create({
      title: 'Langit malam yang penuh cerita, kalau tahu ke mana harus melihat.',
      description: 'Peta bintang, jurnal pengamatan, dan panduan astrofotografi pemula yang disusun untuk langit tropis Indonesia.',
    });
    site.header.brand = 'Rasi Langit';
    site.footer = { title: 'Rasi Langit', body: 'Peta bintang, jurnal pengamatan, dan panduan astrofotografi.', links: true, email: '', buttonLabel: 'Baca isi jurnal', buttonLink: 'page:jurnal' };
    return {
      slug: 'rasi-langit', name: 'Rasi Langit', config: { schemaVersion: 2, theme: { accent: 'violet' }, site },
      offers: [
        { slug: 'peta-bintang-2027', name: 'Peta Bintang 2027 (A4 & A3)', description: 'Dua belas peta langit bulanan beresolusi cetak tinggi untuk wilayah ekuator.', type: 'DIGITAL', priceIdr: 79000 },
        { slug: 'jurnal-pengamatan-langit', name: 'Jurnal Pengamatan Langit', description: 'Jurnal 30 lembar untuk mencatat fase bulan, rasi, cuaca, dan sketsa langit malam.', type: 'DIGITAL', priceIdr: 49000 },
        { slug: 'kelas-astrofotografi-pemula', name: 'Kelas Astrofotografi Pemula', description: 'Kelas video singkat memotret Bima Sakti dengan kamera mirrorless maupun ponsel.', type: 'DIGITAL', priceIdr: 149000 },
      ],
    };
  },
};

const papanCatur: Template = {
  id: 'papan-catur',
  name: 'Papan Catur',
  tagline: 'Toko buku catur bergaya klub klasik: hijau botol, krem, kayu, dan artwork papan catur.',
  description: 'Hero dengan papan catur miring dan foto bidak kayu, katalog kartu poster berbingkai tinta, angka rating, daftar bab, langkah latihan, serta kutipan berlatar emas. Pas untuk ebook pembukaan catur, kartu taktik, dan puzzle harian.',
  category: 'Buku & latihan catur',
  tags: ['Catur', 'Taktik', 'Buku'],
  palette: 'catur',
  typeface: 'heavy',
  vibe: 'bold',
  create({ title, description }): StoreSite {
    return {
      template: 'papan-catur',
      appearance: { typeface: 'heavy', spacing: 'compact', palette: 'catur', radius: 'sharp', motion: 'full' },
      announcement: { text: 'Kelas pembukaan catur untuk pemula dibuka setiap Sabtu pagi.', tone: 'accent', buttonLabel: 'Lihat kelas', buttonLink: 'page:kelas' },
      header: { brand: '', style: 'mark', links: true, sticky: true, buttonLabel: 'Mulai belajar', buttonLink: 'page:katalog' },
      footer: { title: '', body: 'Buku pembukaan, kartu taktik, dan puzzle catur untuk latihan rutin di rumah.', links: true, email: '', buttonLabel: '', buttonLink: '' },
      pages: [
        page('home', 'Beranda',
          section('hero', 'hero-catur', { eyebrow: 'Buku & kartu catur', title, body: description, image: photo('1529699211952-734e80c4d42b', 1400), artwork: 'chess', layout: 'split', buttonLabel: 'Lihat katalog', buttonLink: 'page:katalog' }),
          section('catalog', 'pilihan-catur', { title: 'Pilihan catur klub', body: 'Buku pembukaan, kartu taktik, dan puzzle untuk latihan rutin.', layout: 'grid', card: 'poster', columns: '3', search: false }),
          section('stats', 'angka-catur', { tone: 'blue', items: [
            { value: '1600', label: 'Rating pemula' }, { value: '120', label: 'Kombinasi taktik' },
            { value: '24', label: 'Bab pembukaan' }, { value: '30 mnt', label: 'Latihan harian' },
          ] }),
          section('chapters', 'struktur-buku', { style: 'split', eyebrow: 'Struktur buku', title: 'Empat bagian sebelum bermain', body: '', items: [
            { title: 'Papan & notasi', body: 'Mengenal petak, bidak, dan cara membaca notasi langkah.' },
            { title: 'Prinsip pembukaan', body: 'Kontrol pusat, pengembangan bidak, dan keamanan raja.' },
            { title: 'Taktik dasar', body: 'Garpu, tusukan, skak terungkap, dan serangan ganda.' },
            { title: 'Analisis partai', body: 'Cara meninjau ulang permainan sendiri tanpa mesin.' },
          ] }),
          section('steps', 'kebiasaan-catur', { style: 'compact', eyebrow: 'Cara latihan', title: 'Tiga kebiasaan pemain klub', body: '', items: [
            { title: 'Puzzle 10 menit', body: 'Kerjakan lima puzzle taktik sebelum membuka papan permainan.' },
            { title: 'Satu partai pelan', body: 'Mainkan satu partai 15 menit dan catat alasan setiap langkah.' },
            { title: 'Tinjau kekalahan', body: 'Tandai satu kesalahan utama untuk dipelajari keesokan hari.' },
          ] }),
          section('quote', 'quote-catur', { quote: 'Catur mengajarkan satu hal: langkah yang tenang hampir selalu lebih baik dari langkah yang tergesa-gesa.', name: 'Papan Catur', role: 'Catatan pelatih', tone: 'lime' })),
        page('katalog', 'Katalog',
          section('catalog', 'katalog-catur', { title: 'Semua buku & kartu', body: 'Cari judul atau saring jenis materinya.', layout: 'grid', card: 'cover', columns: '3', search: true, sort: true, filters: true })),
        page('kelas', 'Kelas',
          section('chapters', 'kurikulum-catur', { style: 'cards', eyebrow: 'Kurikulum kelas', title: 'Empat pekan dari langkah pertama ke partai utuh', body: '', items: [
            { title: 'Pekan 1 · Papan & bidak', body: 'Gerakan setiap bidak, nilai bidak, dan tujuan permainan.' },
            { title: 'Pekan 2 · Pembukaan', body: 'Tiga pembukaan putih dan dua pertahanan hitam yang aman.' },
            { title: 'Pekan 3 · Taktik', body: 'Latihan pola garpu, pin, dan skak terungkap.' },
            { title: 'Pekan 4 · Partai latihan', body: 'Bermain 15 menit lalu membahas keputusan penting bersama pelatih.' },
          ] }),
          section('text', 'catatan-kelas-catur', { title: 'Belajar dengan papan nyata maupun daring', body: 'Kelas berlangsung daring dalam kelompok kecil maksimal delapan orang. Setiap sesi memadukan penjelasan singkat, latihan berpasangan, dan satu partai yang dianalisis bersama.\n\nPeserta cukup memiliki papan lipat sederhana atau akun catur daring gratis.', tone: 'white' }),
          section('contact', 'kontak-catur', { title: 'Tanya level atau jadwal kelas?', body: 'Ceritakan pengalaman caturmu selama ini, kami bantu pilih kelas dan materi yang paling pas.' })),
        page('bantuan', 'Bantuan',
          section('faq', 'faq-pemula-catur', { question: 'Apakah cocok untuk yang belum pernah bermain?', answer: 'Cocok. Bab pertama menjelaskan papan, gerakan bidak, dan tujuan permainan dari nol.' }),
          section('faq', 'faq-format-catur', { question: 'Format apa yang saya terima?', answer: 'Buku dikirim dalam PDF siap cetak dan versi tablet, kartu taktik dalam PDF A6, serta puzzle dalam berkas latihan interaktif.' }),
          section('faq', 'faq-pembaruan-catur', { question: 'Apakah puzzle ditambah?', answer: 'Setiap bulan ada tambahan sepuluh puzzle baru yang dikirim ke pembeli paket tanpa biaya lagi.' })),
      ],
    };
  },
  demo(): ModularStorefront {
    const site = papanCatur.create({
      title: 'Langkah pertama yang benar membuat permainan terasa lebih mudah.',
      description: 'Buku pembukaan catur, kartu taktik, dan puzzle harian yang disusun untuk pemula yang ingin naik level dengan latihan teratur.',
    });
    site.header.brand = 'Papan Catur';
    site.footer = { title: 'Papan Catur', body: 'Buku pembukaan, kartu taktik, dan puzzle catur untuk latihan rutin.', links: true, email: '', buttonLabel: 'Lihat kurikulum', buttonLink: 'page:kelas' };
    return {
      slug: 'papan-catur', name: 'Papan Catur', config: { schemaVersion: 2, theme: { accent: 'violet' }, site },
      offers: [
        { slug: 'pembukaan-catur-pemula', name: 'Pembukaan Catur untuk Pemula', description: 'Buku 24 bab tentang pembukaan, prinsip pengembangan bidak, dan kesalahan umum pemula.', type: 'DIGITAL', priceIdr: 79000 },
        { slug: 'kartu-taktik-120', name: 'Kartu Taktik 120 Kombinasi', description: 'Kartu latihan taktik bergradasi dari mudah ke sulit, lengkap dengan kunci jawaban.', type: 'DIGITAL', priceIdr: 39000 },
        { slug: 'puzzle-catur-harian', name: 'Puzzle Catur Harian (30 Hari)', description: 'Tiga puluh set puzzle harian dengan lembar catatan pola dan evaluasi.', type: 'DIGITAL', priceIdr: 49000 },
      ],
    };
  },
};

const lembarGuru: Template = {
  id: 'lembar-guru',
  name: 'Lembar Guru',
  tagline: 'Toko perangkat ajar bergaya ruang kelas: papan tulis hijau, krem kapur, dan artwork papan tulis.',
  description: 'Hero dengan papan tulis kapur dan foto kelas, katalog kartu bersudut lembut, keunggulan guru, daftar isi modul, serta kutipan bergaya buku catatan bergaris. Pas untuk modul ajar, RPP, dan lembar kerja siswa.',
  category: 'Perangkat ajar guru',
  tags: ['Guru', 'Modul ajar', 'Worksheet'],
  palette: 'kapur',
  typeface: 'soft',
  vibe: 'light',
  create({ title, description }): StoreSite {
    return {
      template: 'lembar-guru',
      appearance: { typeface: 'soft', spacing: 'relaxed', palette: 'kapur', radius: 'soft', motion: 'full' },
      announcement: { text: 'Paket Kurikulum Merdeka semester genap sudah diperbarui.', tone: 'soft', buttonLabel: 'Lihat perangkat', buttonLink: 'page:perangkat' },
      header: { brand: '', style: 'mark', links: true, sticky: false, buttonLabel: 'Lihat perangkat', buttonLink: 'page:perangkat' },
      footer: { title: '', body: 'Modul ajar, RPP, dan lembar kerja yang siap dipakai di ruang kelas.', links: true, email: '', buttonLabel: '', buttonLink: '' },
      pages: [
        page('home', 'Beranda',
          section('hero', 'hero-guru', { eyebrow: 'Perangkat ajar guru', title, body: description, image: photo('1509062522246-3755977927d7', 1400), artwork: 'chalkboard', layout: 'split', buttonLabel: 'Lihat perangkat', buttonLink: 'page:perangkat' }),
          section('catalog', 'perangkat-beranda', { title: 'Perangkat ajar terbaru', body: 'Modul ajar, RPP, dan lembar kerja yang bisa langsung dipakai di kelas.', layout: 'grid', card: 'cover', columns: '3', search: false }),
          section('perks', 'kenapa-guru', { style: 'cards', columns: '3', eyebrow: 'Kenapa guru suka', title: 'Dibuat oleh guru, untuk ruang kelas nyata', body: '', items: [
            { title: 'Siap pakai', body: 'Tinggal sesuaikan nama sekolah dan kelas sebelum mengajar.' },
            { title: 'Selaras capaian', body: 'Setiap modul memuat tujuan pembelajaran dan asesmen singkat.' },
            { title: 'Hemat waktu', body: 'Lembar kerja dan rubrik sudah disusun dalam satu berkas.' },
          ] }),
          section('chapters', 'isi-modul', { style: 'cards', eyebrow: 'Isi paket', title: 'Tiga bagian dalam setiap modul', body: '', items: [
            { title: 'Rencana pembelajaran', body: 'Langkah kegiatan pembuka, inti, dan penutup per pertemuan.' },
            { title: 'Lembar kerja siswa', body: 'Latihan bertingkat dengan ruang jawaban yang lapang.' },
            { title: 'Asesmen & rubrik', body: 'Soal formatif dan rubrik penilaian yang mudah dipakai.' },
          ] }),
          section('quote', 'quote-guru', { quote: 'Rencana pelajaran yang rapi memberi guru ruang untuk memperhatikan murid.', name: 'Lembar Guru', role: 'Catatan penyusun', tone: 'white' }),
          section('faq', 'faq-kurikulum', { question: 'Apakah mengikuti Kurikulum Merdeka?', answer: 'Ya. Struktur modul mengikuti capaian pembelajaran terbaru dan bisa disesuaikan untuk kurikulum sekolahmu.' }),
          section('faq', 'faq-edit-guru', { question: 'Apakah berkasnya bisa diedit?', answer: 'Semua berkas tersedia dalam DOCX, PDF, dan tautan salinan Google Docs sehingga mudah disunting.' })),
        page('perangkat', 'Perangkat',
          section('catalog', 'katalog-perangkat', { title: 'Semua perangkat ajar', body: 'Cari mata pelajaran atau saring jenis berkasnya.', layout: 'grid', card: 'cover', columns: '3', search: true, sort: true, filters: true })),
        page('kurikulum', 'Kurikulum',
          section('steps', 'alur-semester', { style: 'timeline', eyebrow: 'Alur semester', title: 'Empat tahap menyiapkan semester', body: '', items: [
            { title: 'Petakan capaian', body: 'Pilih capaian pembelajaran yang akan dicapai di semester ini.' },
            { title: 'Susun pertemuan', body: 'Bagi materi ke dalam pertemuan mingguan dengan kegiatan singkat.' },
            { title: 'Siapkan asesmen', body: 'Tentukan asesmen formatif dan sumatif yang sesuai.' },
            { title: 'Evaluasi & revisi', body: 'Catat bagian yang berjalan baik untuk diperbaiki di semester berikutnya.' },
          ] }),
          section('text', 'catatan-kurikulum-guru', { title: 'Fleksibel untuk kondisi kelas', body: 'Setiap modul punya versi kegiatan 60 menit dan 90 menit. Bila jam pelajaran berkurang, kamu bisa memakai versi ringkas tanpa kehilangan latihan inti.\n\nSemua saran kegiatan memakai alat yang umum tersedia di sekolah, termasuk kelas tanpa proyektor.', tone: 'white' }),
          section('contact', 'kontak-guru', { title: 'Butuh perangkat untuk mapel tertentu?', body: 'Ceritakan kelas dan topik yang sedang diajarkan, kami bantu carikan modul yang paling dekat.' })),
        page('bantuan', 'Bantuan',
          section('faq', 'faq-format-guru', { question: 'Format berkas apa yang saya terima?', answer: 'Setiap paket berisi DOCX, PDF siap cetak, dan tautan salinan Google Docs untuk kelas daring.' }),
          section('faq', 'faq-lisensi-guru', { question: 'Boleh dipakai di beberapa kelas?', answer: 'Satu pembelian berlaku untuk satu guru dan seluruh kelas yang diajarnya di satu sekolah.' }),
          section('faq', 'faq-pembaruan-guru', { question: 'Apakah ada pembaruan?', answer: 'Perbaikan materi dan tambahan lembar kerja untuk paket yang sama dikirim tanpa biaya tambahan.' })),
      ],
    };
  },
  demo(): ModularStorefront {
    const site = lembarGuru.create({
      title: 'Perangkat ajar rapi, waktu mengajar lebih fokus pada murid.',
      description: 'Modul ajar, RPP, dan lembar kerja siswa yang siap edit untuk membantu guru menyiapkan kelas tanpa lembur setiap malam.',
    });
    site.header.brand = 'Lembar Guru';
    site.footer = { title: 'Lembar Guru', body: 'Modul ajar, RPP, dan lembar kerja siap pakai.', links: true, email: '', buttonLabel: 'Lihat alur semester', buttonLink: 'page:kurikulum' };
    return {
      slug: 'lembar-guru', name: 'Lembar Guru', config: { schemaVersion: 2, theme: { accent: 'violet' }, site },
      offers: [
        { slug: 'modul-ajar-kelas-4', name: 'Modul Ajar Kelas 4 Semester Genap', description: 'Paket modul ajar lengkap dengan lembar kerja dan asesmen untuk semester genap.', type: 'DIGITAL', priceIdr: 69000 },
        { slug: 'paket-rpp-satu-tahun', name: 'Paket RPP Satu Tahun Ajaran', description: 'RPP seluruh mata pelajaran inti dengan format DOCX dan salinan Google Docs.', type: 'DIGITAL', priceIdr: 129000 },
        { slug: 'lembar-kerja-siswa', name: 'Lembar Kerja Siswa Bertingkat', description: 'Lima puluh lembar kerja bertingkat untuk latihan mandiri dan tugas rumah.', type: 'DIGITAL', priceIdr: 49000 },
      ],
    };
  },
};

const naskahFilm: Template = {
  id: 'naskah-film',
  name: 'Naskah Film',
  tagline: 'Toko naskah film bergaya lembar skenario: hitam tegas, merah bioskop, dan artwork halaman naskah.',
  description: 'Hero dengan halaman naskah dan klapper, katalog kartu ala lembar skenario, dokumen produksi, langkah penulisan, strip galeri bioskop, serta kutipan bergaya dialog. Pas untuk template naskah film pendek, shot list, dan panduan produksi.',
  category: 'Template naskah & produksi film',
  tags: ['Naskah', 'Film pendek', 'Produksi'],
  palette: 'sinema',
  typeface: 'tech',
  vibe: 'bold',
  create({ title, description }): StoreSite {
    return {
      template: 'naskah-film',
      appearance: { typeface: 'tech', spacing: 'compact', palette: 'sinema', radius: 'sharp', motion: 'subtle' },
      announcement: { text: 'Template naskah film pendek edisi festival sudah tersedia.', tone: 'accent', buttonLabel: 'Lihat naskah', buttonLink: 'page:katalog' },
      header: { brand: '', style: 'mark', links: true, sticky: true, buttonLabel: 'Lihat naskah', buttonLink: 'page:katalog' },
      footer: { title: '', body: 'Template naskah, shot list, dan panduan produksi untuk film pendek.', links: true, email: '', buttonLabel: '', buttonLink: '' },
      pages: [
        page('home', 'Beranda',
          section('hero', 'hero-film', { eyebrow: 'Naskah & produksi film pendek', title, body: description, image: photo('1594909122845-11baa439b7bf', 1400), artwork: 'script', layout: 'split', buttonLabel: 'Pilih naskah', buttonLink: 'page:katalog' }),
          section('catalog', 'paket-beranda-film', { title: 'Paket naskah & produksi', body: 'Template naskah, shot list, dan panduan produksi untuk film pendek.', layout: 'grid', card: 'cover', columns: '3', search: false }),
          section('chapters', 'isi-paket-film', { style: 'cards', eyebrow: 'Isi paket', title: 'Empat dokumen yang menyertai naskah', body: '', items: [
            { title: 'Naskah film pendek', body: 'Format industri dengan slugline, aksi, dan dialog siap cetak.' },
            { title: 'Breakdown adegan', body: 'Daftar lokasi, properti, pemain, dan kebutuhan hari syuting.' },
            { title: 'Shot list', body: 'Tabel ukuran shot, gerakan kamera, dan estimasi durasi.' },
            { title: 'Jadwal produksi', body: 'Lembar jadwal syuting harian dan daftar periksa kru.' },
          ] }),
          section('steps', 'alur-film', { style: 'compact', eyebrow: 'Alur produksi', title: 'Tiga tahap dari ide ke layar', body: '', items: [
            { title: 'Tulis & revisi', body: 'Susun naskah dalam format standar lalu minta masukan pembaca.' },
            { title: 'Rencanakan syuting', body: 'Pecah naskah menjadi shot list dan jadwal yang realistis.' },
            { title: 'Syuting & sunting', body: 'Ikuti shot list, tandai klapper, dan siapkan berkas untuk penyuntingan.' },
          ] }),
          section('gallery', 'referensi-film', { style: 'strip', eyebrow: 'Referensi', title: 'Suasana layar lebar', body: '', items: [
            { title: 'Kursi bioskop', caption: 'Menulis dengan membayangkan penonton', image: photo('1489599849927-2ee91cede3ba', 900) },
            { title: 'Klapper', caption: 'Setiap adegan punya nomor dan catatan', image: photo('1485846234645-a62644f84728', 900) },
            { title: 'Meja sunting', caption: 'Dari naskah ke timeline', image: photo('1492619375914-88005aa9e8fb', 900) },
          ] }),
          section('quote', 'quote-film', { quote: 'Naskah yang rapi membuat seluruh kru membaca halaman yang sama.', name: 'Naskah Film', role: 'Catatan penulis skenario', tone: 'white' })),
        page('katalog', 'Katalog',
          section('catalog', 'katalog-film', { title: 'Semua paket naskah', body: 'Cari genre atau saring jenis dokumennya.', layout: 'grid', card: 'poster', columns: '3', search: true, sort: true, filters: true })),
        page('format', 'Format naskah',
          section('text', 'standar-format-film', { title: 'Format naskah yang mudah dibaca kru', body: 'Naskah yang baik memakai spasi dan margin yang membuat satu halaman kira-kira setara satu menit layar. Template ini sudah mengatur jenis huruf, indentasi dialog, dan posisi slugline.\n\nSetiap paket menyertakan versi DOCX, PDF, dan salinan Google Docs yang bisa dibagikan ke tim.', tone: 'white' }),
          section('steps', 'cara-menulis-film', { style: 'timeline', eyebrow: 'Proses menulis', title: 'Empat langkah menyelesaikan film pendek', body: '', items: [
            { title: 'Tentukan premis', body: 'Tulis satu kalimat tentang tokoh, konflik, dan perubahan di akhir cerita.' },
            { title: 'Buat outline adegan', body: 'Bagi cerita menjadi 6 sampai 10 adegan dengan tujuan masing-masing.' },
            { title: 'Tulis draf pertama', body: 'Fokus menyelesaikan cerita tanpa menyunting berlebihan.' },
            { title: 'Revisi & baca keras', body: 'Baca dialog dengan suara untuk menemukan kalimat yang janggal.' },
          ] }),
          section('contact', 'kontak-film', { title: 'Butuh masukan untuk naskahmu?', body: 'Kirim sinopsis singkat dan genre ceritamu, kami bantu tunjukkan paket yang paling sesuai.' })),
        page('bantuan', 'Bantuan',
          section('faq', 'faq-format-template-film', { question: 'Aplikasi apa yang dibutuhkan?', answer: 'Berkas utama memakai format DOCX dan PDF sehingga bisa dibuka dengan Word, Google Docs, atau Final Draft.' }),
          section('faq', 'faq-durasi-film', { question: 'Untuk durasi berapa template ini?', answer: 'Template cocok untuk film pendek 5 sampai 15 menit. Contoh naskah disertai versi 5 menit dan 12 menit.' }),
          section('faq', 'faq-lisensi-film', { question: 'Boleh dipakai untuk proyek berbayar?', answer: 'Boleh. Naskah dan dokumen produksi boleh dipakai untuk proyek pribadi, tugas sekolah, maupun produksi klien.' })),
      ],
    };
  },
  demo(): ModularStorefront {
    const site = naskahFilm.create({
      title: 'Cerita yang layak difilmkan dimulai dari naskah yang rapi.',
      description: 'Template naskah film pendek, shot list, dan panduan produksi yang membantu penulis dan tim kru bergerak dengan halaman yang sama.',
    });
    site.header.brand = 'Naskah Film';
    site.footer = { title: 'Naskah Film', body: 'Template naskah, shot list, dan panduan produksi film pendek.', links: true, email: '', buttonLabel: 'Baca format naskah', buttonLink: 'page:format' };
    return {
      slug: 'naskah-film', name: 'Naskah Film', config: { schemaVersion: 2, theme: { accent: 'violet' }, site },
      offers: [
        { slug: 'template-naskah-film-pendek', name: 'Template Naskah Film Pendek', description: 'Template naskah format industri dengan contoh naskah 5 dan 12 menit dalam DOCX dan PDF.', type: 'DIGITAL', priceIdr: 59000 },
        { slug: 'panduan-shot-list', name: 'Panduan Shot List & Storyboard', description: 'Lembar shot list, storyboard kosong, dan panduan menandai adegan untuk syuting hemat.', type: 'DIGITAL', priceIdr: 39000 },
        { slug: 'paket-produksi-film-pendek', name: 'Paket Produksi Film Pendek', description: 'Naskah, breakdown, jadwal syuting, dan daftar periksa kru dalam satu paket siap cetak.', type: 'DIGITAL', priceIdr: 89000 },
      ],
    };
  },
};

const kriyaKayu: Template = {
  id: 'kriya-kayu',
  name: 'Kriya Kayu',
  tagline: 'Toko rencana kayu bergaya bengkel pertukangan: walnut, krem serbuk gergaji, dan artwork papan & penggaris.',
  description: 'Hero dengan papan kayu dan penggaris berfoto tukang kayu, katalog kartu berbayang tegas, angka skala, daftar isi rencana, langkah pengerjaan, serta kutipan beraksen samping. Pas untuk denah meja, panduan joinery, dan pola rak dinding.',
  category: 'Rencana kayu & pertukangan',
  tags: ['Kayu', 'Rencana', 'DIY'],
  palette: 'kayu',
  typeface: 'modern',
  vibe: 'warm',
  create({ title, description }): StoreSite {
    return {
      template: 'kriya-kayu',
      appearance: { typeface: 'modern', spacing: 'compact', palette: 'kayu', radius: 'sharp', motion: 'subtle' },
      announcement: { text: 'Rencana meja kayu solid edisi 2027 sudah masuk katalog.', tone: 'soft', buttonLabel: 'Lihat rencana', buttonLink: 'page:katalog' },
      header: { brand: '', style: 'text', links: true, sticky: false, buttonLabel: 'Lihat katalog', buttonLink: 'page:katalog' },
      footer: { title: '', body: 'Rencana kayu siap potong, panduan joinery, dan pola furnitur untuk bengkel rumahan.', links: true, email: '', buttonLabel: '', buttonLink: '' },
      pages: [
        page('home', 'Beranda',
          section('hero', 'hero-kayu', { eyebrow: 'Rencana kayu & panduan bengkel', title, body: description, image: photo('1610259998914-d1b9afe0dc55', 1400), artwork: 'plank', layout: 'split', buttonLabel: 'Jelajahi rencana', buttonLink: 'page:katalog' }),
          section('catalog', 'rencana-beranda', { title: 'Rencana kayu terlaris', body: 'Gambar kerja, daftar potongan, dan langkah perakitan untuk pemula bengkel rumahan.', layout: 'grid', card: 'cover', columns: '3', search: false }),
          section('stats', 'angka-kayu', { tone: 'white', items: [
            { value: '1:10', label: 'Skala gambar' }, { value: 'SVG · PDF', label: 'Format berkas' },
            { value: '18', label: 'Proyek siap potong' }, { value: '3', label: 'Tingkat kesulitan' },
          ] }),
          section('chapters', 'isi-rencana-kayu', { style: 'split', eyebrow: 'Isi setiap rencana', title: 'Empat halaman untuk satu proyek', body: '', items: [
            { title: 'Gambar kerja', body: 'Tampak depan, samping, dan detail sambungan dengan ukuran.' },
            { title: 'Daftar potongan', body: 'Tabel panjang, lebar, tebal, dan jumlah setiap papan.' },
            { title: 'Langkah perakitan', body: 'Urutan memotong, membentuk, dan menyatukan komponen.' },
            { title: 'Finishing', body: 'Pilihan amplas, minyak kayu, dan perawatan akhir.' },
          ] }),
          section('steps', 'cara-mulai-kayu', { style: 'compact', eyebrow: 'Cara memulai', title: 'Tiga langkah dari papan ke furnitur', body: '', items: [
            { title: 'Pilih rencana sesuai alat', body: 'Mulai dari proyek yang hanya membutuhkan gergaji dan bor.' },
            { title: 'Potong sesuai daftar', body: 'Tandai setiap papan dan periksa ukuran sebelum merakit.' },
            { title: 'Rakit & finishing', body: 'Gunakan lem kayu dan sekrup, lalu haluskan permukaan.' },
          ] }),
          section('quote', 'quote-kayu', { quote: 'Ukur dua kali, potong sekali. Kalimat lama yang tetap menyelamatkan proyek kayu.', name: 'Kriya Kayu', role: 'Catatan tukang kayu', tone: 'lime' })),
        page('katalog', 'Katalog',
          section('catalog', 'katalog-kayu', { title: 'Semua rencana kayu', body: 'Cari jenis furnitur atau saring tingkat kesulitannya.', layout: 'grid', card: 'poster', columns: '3', search: true, sort: true, filters: true })),
        page('proyek', 'Proyek',
          section('gallery', 'galeri-kayu', { style: 'tiles', eyebrow: 'Suasana bengkel', title: 'Alat dan bahan yang menemani', body: '', items: [
            { title: 'Palu & paku', caption: 'Sambungan sederhana yang cepat selesai', image: photo('1571505280193-4b4e29712a77', 900) },
            { title: 'Pahat kayu', caption: 'Merapikan sambungan dan profil tepi', image: photo('1687818800037-325ba3b2752a', 900) },
            { title: 'Papan siap pakai', caption: 'Memilih papan yang lurus dan kering', image: photo('1522923034308-c53a7abf36b8', 900) },
          ] }),
          section('steps', 'tahap-proyek-kayu', { style: 'timeline', eyebrow: 'Tahapan proyek', title: 'Empat tahap mengerjakan rencana kayu', body: '', items: [
            { title: 'Siapkan bahan', body: 'Beli papan dengan ukuran lebih 1 cm untuk cadangan pemotongan.' },
            { title: 'Potong & tandai', body: 'Beri label pada setiap potongan sesuai daftar potongan.' },
            { title: 'Rakit & periksa', body: 'Pasang lem dan sekrup, lalu periksa siku sebelum mengencangkan.' },
            { title: 'Amplas & finishing', body: 'Amplas bertahap dan olesi minyak kayu sesuai petunjuk.' },
          ] }),
          section('contact', 'kontak-kayu', { title: 'Bingung memilih rencana pertama?', body: 'Sebutkan alat yang kamu punya, kami bantu pilih proyek yang paling pas untuk dimulai.' })),
        page('bantuan', 'Bantuan',
          section('faq', 'faq-alat-kayu', { question: 'Alat apa yang perlu disiapkan?', answer: 'Setiap rencana mencantumkan daftar alat. Sebagian besar proyek pemula cukup memakai meteran, gergaji, bor, dan amplas.' }),
          section('faq', 'faq-format-kayu', { question: 'Format gambar apa yang saya terima?', answer: 'Setiap rencana tersedia dalam PDF siap cetak A3 dan berkas SVG yang bisa dibuka di aplikasi gambar gratis.' }),
          section('faq', 'faq-pembaruan-kayu', { question: 'Apakah ada rencana baru?', answer: 'Rencana baru ditambahkan setiap dua bulan, dan pembeli paket mendapat tambahan gratis.' })),
      ],
    };
  },
  demo(): ModularStorefront {
    const site = kriyaKayu.create({
      title: 'Rencana kayu yang jelas, hasil furniture yang rapi.',
      description: 'Gambar kerja, daftar potongan, dan panduan perakitan untuk membuat meja, rak, dan furnitur kayu di bengkel rumahan.',
    });
    site.header.brand = 'Kriya Kayu';
    site.footer = { title: 'Kriya Kayu', body: 'Rencana kayu siap potong dan panduan bengkel rumahan.', links: true, email: '', buttonLabel: 'Lihat tahapan proyek', buttonLink: 'page:proyek' };
    return {
      slug: 'kriya-kayu', name: 'Kriya Kayu', config: { schemaVersion: 2, theme: { accent: 'violet' }, site },
      offers: [
        { slug: 'denah-meja-kayu', name: 'Rencana Meja Kayu Solid', description: 'Gambar kerja meja kayu 120 x 60 cm dengan daftar potongan dan langkah perakitan lengkap.', type: 'DIGITAL', priceIdr: 89000 },
        { slug: 'panduan-joinery-dasar', name: 'Panduan Joinery Dasar', description: 'Ebook sambungan kayu dasar: butt joint, dado, dan dowel dengan ilustrasi langkah.', type: 'DIGITAL', priceIdr: 59000 },
        { slug: 'pola-rak-dinding', name: 'Pola Rak Dinding Minimalis', description: 'Tiga variasi rak dinding dari papan pinus dengan skala gambar 1:10.', type: 'DIGITAL', priceIdr: 49000 },
      ],
    };
  },
};

const aquascape: Template = {
  id: 'aquascape',
  name: 'Aquascape',
  tagline: 'Toko panduan aquascape bergaya akuarium: biru air, hijau tanaman, dan artwork tank mini.',
  description: 'Hero dengan artwork akuarium mini dan foto bawah air, katalog kartu membulat, linimasa membangun tank, daftar perawatan, strip galeri ikan hias, serta kutipan bernuansa biru. Pas untuk panduan aquascape, desain tank nano, dan ebook ikan hias air tawar.',
  category: 'Panduan aquascape & ikan hias',
  tags: ['Aquascape', 'Ikan hias', 'Panduan'],
  palette: 'aqua',
  typeface: 'modern',
  vibe: 'cool',
  create({ title, description }): StoreSite {
    return {
      template: 'aquascape',
      appearance: { typeface: 'modern', spacing: 'relaxed', palette: 'aqua', radius: 'round', motion: 'full' },
      announcement: { text: 'Panduan aquascape nano edisi baru sudah tersedia.', tone: 'accent', buttonLabel: 'Lihat panduan', buttonLink: 'page:koleksi' },
      header: { brand: '', style: 'mark', links: true, sticky: false, buttonLabel: 'Jelajahi koleksi', buttonLink: 'page:koleksi' },
      footer: { title: '', body: 'Panduan aquascape, desain tank nano, dan perawatan ikan hias air tawar.', links: true, email: '', buttonLabel: '', buttonLink: '' },
      pages: [
        page('home', 'Beranda',
          section('hero', 'hero-aquascape', { eyebrow: 'Panduan aquascape & ikan hias', title, body: description, image: photo('1544551763-46a013bb70d5', 1400), artwork: 'tank', layout: 'split', buttonLabel: 'Lihat koleksi', buttonLink: 'page:koleksi' }),
          section('catalog', 'tank-beranda', { title: 'Panduan & desain tank', body: 'Dari memilih substrat sampai merawat tanaman aquascape pertama.', layout: 'grid', card: 'cover', columns: '3', search: false }),
          section('steps', 'tahap-aquascape', { style: 'timeline', eyebrow: 'Langkah pertama', title: 'Empat tahap membangun aquascape', body: '', items: [
            { title: 'Siapkan tank & filter', body: 'Cuci substrat, pasang filter, dan pastikan tidak ada kebocoran.' },
            { title: 'Tata hardscape', body: 'Susun batu dan kayu sebelum menanam agar komposisi seimbang.' },
            { title: 'Tanam & cycling', body: 'Tanam tanaman cepat tumbuh lalu jalankan siklus air 2 sampai 4 pekan.' },
            { title: 'Masukkan ikan bertahap', body: 'Tambahkan ikan sedikit demi sedikit setelah air matang.' },
          ] }),
          section('perks', 'kenapa-aquascape', { style: 'list', columns: '2', eyebrow: 'Kenapa panduan ini', title: 'Dibuat untuk tank pertama', body: '', items: [
            { title: 'Tank nano', body: 'Ukuran 30 sampai 60 cm dengan alat yang mudah didapat.' },
            { title: 'Air matang', body: 'Cara menguji amonia dan nitrit tanpa alat laboratorium.' },
            { title: 'Tanaman mudah', body: 'Enam tanaman rendah perawatan yang cocok untuk pemula.' },
            { title: 'Ikan damai', body: 'Pilihan ikan yang tidak merusak tanaman dan cocok bersama.' },
          ] }),
          section('gallery', 'galeri-aquascape', { style: 'strip', eyebrow: 'Inspirasi', title: 'Warna yang bisa kamu susun di dalam tank', body: '', items: [
            { title: 'Ikan badut & anemon', caption: 'Kontras oranye dan putih di air laut', image: photo('1535591273668-578e31182c4f', 900) },
            { title: 'Cupang di tank nano', caption: 'Ikan tenang untuk akuarium kecil', image: photo('1534043464124-3be32fe000c9', 900) },
            { title: 'Ikan oranye di air tenang', caption: 'Memilih penghuni yang damai', image: photo('1522069169874-c58ec4b76be5', 900) },
          ] }),
          section('quote', 'quote-aquascape', { quote: 'Aquascape yang sehat dimulai dari air yang matang, bukan dari tanaman yang mahal.', name: 'Aquascape', role: 'Catatan perawat tank', tone: 'blue' })),
        page('koleksi', 'Koleksi',
          section('catalog', 'katalog-aquascape', { title: 'Semua panduan & desain', body: 'Cari jenis tank atau saring jenis panduannya.', layout: 'grid', card: 'cover', columns: '3', search: true, sort: true, filters: true })),
        page('perawatan', 'Perawatan',
          section('chapters', 'rutin-perawatan', { style: 'cards', eyebrow: 'Rutin perawatan', title: 'Empat kegiatan yang menjaga tank tetap jernih', body: '', items: [
            { title: 'Ganti air mingguan', body: 'Ganti 20 sampai 30 persen air dengan suhu yang sama.' },
            { title: 'Bersihkan kaca & filter', body: 'Menjaga aliran filter dan cahaya tetap masuk ke tanaman.' },
            { title: 'Pangkas tanaman', body: 'Memangkas tanaman cepat tumbuh agar bentuknya rapi.' },
            { title: 'Periksa penghuni', body: 'Mengamati nafsu makan dan perilaku ikan setiap hari.' },
          ] }),
          section('text', 'catatan-aquascape', { title: 'Air jernih bukan kebetulan', body: 'Tank baru sering terlihat keruh pada pekan pertama. Itu bagian dari proses cycling dan biasanya hilang setelah bakteri baik tumbuh.\n\nJangan tergoda mengganti seluruh air atau menambah ikan terlalu cepat. Kesabaran dua sampai empat pekan awal membuat perawatan berikutnya jauh lebih ringan.', tone: 'white' }),
          section('contact', 'kontak-aquascape', { title: 'Tankmu keruh atau tanaman menguning?', body: 'Ceritakan ukuran tank, filter, dan kondisi airmu, kami bantu petakan kemungkinan penyebabnya.' })),
        page('bantuan', 'Bantuan',
          section('faq', 'faq-ukuran-tank', { question: 'Apakah cocok untuk tank kecil?', answer: 'Cocok. Panduan tank nano dirancang untuk akuarium 30 sampai 45 cm dengan filter sederhana.' }),
          section('faq', 'faq-biaya-aquascape', { question: 'Berapa perkiraan biaya memulai?', answer: 'Setiap panduan mencantumkan daftar alat dan kisaran harga, mulai dari tank, lampu, filter, substrat, dan tanaman.' }),
          section('faq', 'faq-pembaruan-aquascape', { question: 'Apakah ada desain baru?', answer: 'Desain tank dan panduan ikan bertambah setiap musim. Pembeli paket yang sama mendapat pembaruan tanpa biaya lagi.' })),
      ],
    };
  },
  demo(): ModularStorefront {
    const site = aquascape.create({
      title: 'Akuarium jernih yang hidup, bahkan untuk tank pertama di rumah.',
      description: 'Panduan aquascape pemula, desain tank nano, dan perawatan ikan hias air tawar dengan langkah yang sabar dan mudah diikuti.',
    });
    site.header.brand = 'Aquascape';
    site.footer = { title: 'Aquascape', body: 'Panduan aquascape, desain tank nano, dan perawatan ikan hias.', links: true, email: '', buttonLabel: 'Baca rutin perawatan', buttonLink: 'page:perawatan' };
    return {
      slug: 'aquascape', name: 'Aquascape', config: { schemaVersion: 2, theme: { accent: 'violet' }, site },
      offers: [
        { slug: 'panduan-aquascape-pemula', name: 'Panduan Aquascape Pemula', description: 'Ebook 64 halaman tentang hardscape, tanaman, cycling air, dan perawatan tank nano.', type: 'DIGITAL', priceIdr: 69000 },
        { slug: 'desain-tank-nano', name: 'Desain Tank Nano 30 cm', description: 'Lima tata letak tank nano lengkap dengan daftar tanaman, hardscape, dan estimasi biaya.', type: 'DIGITAL', priceIdr: 49000 },
        { slug: 'panduan-ikan-hias-air-tawar', name: 'Panduan Ikan Hias Air Tawar', description: 'Panduan memilih ikan damai untuk aquascape beserta kebutuhan pakan dan suhu air.', type: 'DIGITAL', priceIdr: 59000 },
      ],
    };
  },
};

const mejaJahit: Template = {
  id: 'meja-jahit',
  name: 'Meja Jahit',
  tagline: 'Toko pola jahit bergaya atelier: wine, krem, sage, dan artwork gelendong benang.',
  description: 'Hero dengan artwork gelendong benang dan foto mesin jahit klasik, katalog kartu bergaris jahit, daftar isi pola, galeri meja jahit berfoto, serta kutipan serif miring. Pas untuk pola dress, panduan menjahit pemula, dan pola kemeja.',
  category: 'Pola jahit & kelas menjahit',
  tags: ['Pola jahit', 'Menjahit', 'Fashion'],
  palette: 'atelier',
  typeface: 'editorial',
  vibe: 'warm',
  create({ title, description }): StoreSite {
    return {
      template: 'meja-jahit',
      appearance: { typeface: 'editorial', spacing: 'relaxed', palette: 'atelier', radius: 'sharp', motion: 'subtle' },
      announcement: { text: 'Pola dress edisi musim hujan sudah dilengkapi panduan videonya.', tone: 'soft', buttonLabel: 'Lihat pola', buttonLink: 'page:katalog' },
      header: { brand: '', style: 'text', links: true, sticky: false, buttonLabel: 'Lihat pola', buttonLink: 'page:katalog' },
      footer: { title: '', body: 'Pola jahit siap cetak dan panduan menjahit untuk penjahit rumahan.', links: true, email: '', buttonLabel: '', buttonLink: '' },
      pages: [
        page('home', 'Beranda',
          section('hero', 'hero-jahit', { eyebrow: 'Pola jahit & kelas menjahit', title, body: description, image: photo('1586216583605-711f98064249', 1400), artwork: 'spool', layout: 'split', buttonLabel: 'Jelajahi pola', buttonLink: 'page:katalog' }),
          section('catalog', 'pola-beranda', { title: 'Pola terlaris', body: 'Pola siap cetak dengan petunjuk ukuran dan panduan menjahit langkah demi langkah.', layout: 'grid', card: 'cover', columns: '3', search: false }),
          section('chapters', 'isi-pola', { style: 'split', eyebrow: 'Di dalam tiap pola', title: 'Empat bagian agar hasil jahitan rapi', body: '', items: [
            { title: 'Lembar pola A4 & A0', body: 'Pola multiukuran yang tinggal dicetak dan disambung.' },
            { title: 'Tabel ukuran', body: 'Ukuran lingkar badan, pinggang, dan panjang baju.' },
            { title: 'Panduan potong kain', body: 'Arah serat, jumlah potongan, dan kebutuhan kain.' },
            { title: 'Langkah menjahit', body: 'Urutan memasang kampuh, ritsleting, dan penyelesaian tepi.' },
          ] }),
          section('gallery', 'meja-kerja-jahit', { style: 'tiles', eyebrow: 'Meja kerja', title: 'Alat dan suasana menjahit', body: '', items: [
            { title: 'Perlengkapan potong', caption: 'Gunting kain, kapur, dan pola kertas', image: photo('1561822713-da02f57225b2', 900) },
            { title: 'Menjahit kain', caption: 'Menjaga kecepatan mesin saat mengikuti garis pola', image: photo('1588497883177-f82b883ad0af', 900) },
            { title: 'Gelendong benang', caption: 'Memilih benang yang sesuai jenis kain', image: photo('1547042591-aae98619aab5', 900) },
          ] }),
          section('quote', 'quote-jahit', { quote: 'Pola yang baik terasa seperti teman menjahit yang sabar: jelas, teliti, dan tidak terburu-buru.', name: 'Meja Jahit', role: 'Catatan penjahit', tone: 'white' })),
        page('katalog', 'Katalog',
          section('catalog', 'katalog-pola', { title: 'Semua pola & panduan', body: 'Cari jenis pakaian atau saring tingkat kesulitannya.', layout: 'grid', card: 'poster', columns: '3', search: true, sort: true, filters: true })),
        page('ukuran', 'Panduan ukuran',
          section('text', 'cara-mengukur', { title: 'Ukur badan dengan benar sebelum memotong kain', body: 'Gunakan pita ukur yang lentur dan minta bantuan orang lain untuk mengukur lingkar badan. Pakai pakaian tipis dan berdiri rileks.\n\nCatat ukuran dalam sentimeter, lalu pilih ukuran pola berdasarkan lingkar badan terbesar. Lebih aman memilih satu ukuran lebih besar lalu menyesuaikan saat fitting.', tone: 'white' }),
          section('steps', 'langkah-jahit', { style: 'timeline', eyebrow: 'Alur menjahit', title: 'Empat tahap dari pola ke pakaian jadi', body: '', items: [
            { title: 'Cetak & sambung pola', body: 'Cetak A4 tanpa penyesuaian skala lalu sambungkan sesuai nomor halaman.' },
            { title: 'Potong kain', body: 'Setrika kain, atur arah serat, dan sematkan pola sebelum memotong.' },
            { title: 'Jahit bertahap', body: 'Jahit bagian bahu, sisi, lalu finishing kerah dan kelim.' },
            { title: 'Fitting & rapikan', body: 'Coba pakaian, tandai perubahan, lalu selesaikan jahitan akhir.' },
          ] }),
          section('contact', 'kontak-jahit', { title: 'Bingung memilih ukuran atau kain?', body: 'Ceritakan jenis kain dan ukuranmu, kami bantu pilih pola serta ukuran yang paling pas.' })),
        page('tanya-jawab', 'Tanya jawab',
          section('faq', 'faq-cetak-pola', { question: 'Bagaimana cara mencetak polanya?', answer: 'Pola tersedia dalam A4 untuk printer rumahan dan A0 untuk percetakan. Panduan skala 100 persen disertakan di setiap berkas.' }),
          section('faq', 'faq-pemula-jahit', { question: 'Apakah cocok untuk penjahit pemula?', answer: 'Pola level pemula memakai potongan sederhana tanpa ritsleting dan dilengkapi video singkat setiap langkah.' }),
          section('faq', 'faq-lisensi-pola', { question: 'Boleh dipakai untuk usaha jahit?', answer: 'Boleh untuk pemakaian pribadi dan usaha kecil. Menjual ulang berkas polanya tidak diperbolehkan.' })),
      ],
    };
  },
  demo(): ModularStorefront {
    const site = mejaJahit.create({
      title: 'Pola jahit yang jelas, hasil jahitan yang rapi dan percaya diri.',
      description: 'Pola siap cetak dan panduan menjahit langkah demi langkah untuk membuat dress, hem, dan kemeja favorit di rumah.',
    });
    site.header.brand = 'Meja Jahit';
    site.footer = { title: 'Meja Jahit', body: 'Pola jahit siap cetak dan panduan menjahit rumahan.', links: true, email: '', buttonLabel: 'Baca panduan ukuran', buttonLink: 'page:ukuran' };
    return {
      slug: 'meja-jahit', name: 'Meja Jahit', config: { schemaVersion: 2, theme: { accent: 'violet' }, site },
      offers: [
        { slug: 'pola-dress-dasar', name: 'Pola Dress Dasar Multiukuran', description: 'Pola dress sederhana ukuran S sampai XL dalam A4 dan A0 dengan panduan menjahit.', type: 'DIGITAL', priceIdr: 59000 },
        { slug: 'panduan-menjahit-pemula', name: 'Panduan Menjahit untuk Pemula', description: 'Ebook menjahit dasar: mengenal mesin, kampuh, ritsleting, dan penyelesaian tepi.', type: 'DIGITAL', priceIdr: 49000 },
        { slug: 'pola-hem-dan-kemeja', name: 'Paket Pola Hem & Kemeja', description: 'Dua pola atasan dengan variasi lengan pendek dan panjang beserta tabel ukuran.', type: 'DIGITAL', priceIdr: 69000 },
      ],
    };
  },
};

const gitarPemula: Template = {
  id: 'gitar-pemula',
  name: 'Gitar Pemula',
  tagline: 'Toko kursus gitar bergaya poster sunburst: oranye bakar, krem, dan artwork fretboard.',
  description: 'Hero dengan artwork fretboard dan foto gitar akustik, katalog kartu poster berbingkai tebal, kartu materi, strip galeri gitar, langkah latihan, serta kutipan berlatar gelap. Pas untuk chord sheet, panduan strumming, dan tab lagu.',
  category: 'Kursus gitar & chord sheet',
  tags: ['Gitar', 'Chord', 'Kursus'],
  palette: 'sunburst',
  typeface: 'heavy',
  vibe: 'bold',
  create({ title, description }): StoreSite {
    return {
      template: 'gitar-pemula',
      appearance: { typeface: 'heavy', spacing: 'compact', palette: 'sunburst', radius: 'sharp', motion: 'full' },
      announcement: { text: 'Paket chord sheet 100 lagu edisi 2027 sudah rilis.', tone: 'accent', buttonLabel: 'Lihat paket', buttonLink: 'page:katalog' },
      header: { brand: '', style: 'mark', links: true, sticky: true, buttonLabel: 'Lihat paket', buttonLink: 'page:katalog' },
      footer: { title: '', body: 'Chord sheet, panduan strumming, dan tab lagu untuk gitaris rumahan.', links: true, email: '', buttonLabel: '', buttonLink: '' },
      pages: [
        page('home', 'Beranda',
          section('hero', 'hero-gitar', { eyebrow: 'Kelas gitar untuk pemula', title, body: description, image: photo('1525201548942-d8732f6617a0', 1400), artwork: 'fretboard', layout: 'split', buttonLabel: 'Mulai belajar', buttonLink: 'page:katalog' }),
          section('catalog', 'paket-beranda-gitar', { title: 'Paket belajar terlaris', body: 'Chord sheet, panduan strumming, dan tab lagu yang ditulis untuk gitaris rumahan.', layout: 'grid', card: 'cover', columns: '3', search: false }),
          section('chapters', 'materi-gitar', { style: 'cards', eyebrow: 'Isi paket', title: 'Empat materi yang bikin kamu bisa main lagu', body: '', items: [
            { title: 'Kunci dasar', body: 'Delapan kunci terbuka dengan diagram jari yang mudah dibaca.' },
            { title: 'Pola strumming', body: 'Ritme naik turun untuk lagu ballad dan lagu cepat.' },
            { title: 'Perpindahan kunci', body: 'Latihan transisi halus tanpa jeda yang terputus.' },
            { title: 'Tab lagu', body: 'Notasi tab sederhana untuk melodi dan intro lagu populer.' },
          ] }),
          section('gallery', 'galeri-gitar', { style: 'strip', eyebrow: 'Dunia gitar', title: 'Dari kamar ke panggung kecil', body: '', items: [
            { title: 'Gitar listrik', caption: 'Mengenal suara bersih dan distorsi', image: photo('1564186763535-ebb21ef5277f', 900) },
            { title: 'Gitar & amplifier', caption: 'Perangkat sederhana untuk latihan di rumah', image: photo('1550985616-10810253b84d', 900) },
            { title: 'Tampil di panggung', caption: 'Latihan berbuah saatnya bermain untuk orang lain', image: photo('1493225457124-a3eb161ffa5f', 900) },
          ] }),
          section('steps', 'rutinitas-gitar', { style: 'compact', eyebrow: 'Rutinitas 15 menit', title: 'Tiga kebiasaan yang mempercepat kemajuan', body: '', items: [
            { title: 'Strum tanpa putus', body: 'Latih satu pola strumming selama lima menit dengan metronom.' },
            { title: 'Ganti kunci pelan', body: 'Ulangi perpindahan dua kunci sepuluh kali tanpa berhenti.' },
            { title: 'Mainkan satu lagu', body: 'Tutup sesi dengan memainkan lagu favorit dari awal sampai akhir.' },
          ] }),
          section('quote', 'quote-gitar', { quote: 'Tangan yang kaku akan rileks setelah lagu yang sama dimainkan seratus kali.', name: 'Gitar Pemula', role: 'Catatan pengajar', tone: 'white' })),
        page('katalog', 'Katalog',
          section('catalog', 'katalog-gitar', { title: 'Semua paket belajar', body: 'Cari judul lagu atau saring jenis materinya.', layout: 'grid', card: 'poster', columns: '3', search: true, sort: true, filters: true })),
        page('kursus', 'Alur belajar',
          section('steps', 'alur-gitar', { style: 'timeline', eyebrow: 'Alur belajar', title: 'Empat tahap dalam 12 pekan', body: '', items: [
            { title: 'Pekan 1–2 · Memegang gitar', body: 'Postur duduk, cara memetik senar, dan menyetel gitar dengan aplikasi.' },
            { title: 'Pekan 3–5 · Kunci terbuka', body: 'Kunci C, G, D, Em, dan Am beserta latihan perpindahan.' },
            { title: 'Pekan 6–9 · Strumming & lagu', body: 'Pola ritme dasar dan memainkan lagu utuh pertama.' },
            { title: 'Pekan 10–12 · Tab & variasi', body: 'Membaca tab, memainkan melodi intro, dan rekaman hasil latihan.' },
          ] }),
          section('text', 'catatan-kursus-gitar', { title: 'Gitar apa pun bisa dipakai', body: 'Materi ditulis untuk gitar akustik maupun listrik dengan enam senar. Bila kamu belum punya gitar, panduan memuat tips memilih gitar pertama yang nyaman dipakai.\n\nSetiap pekan memiliki target yang jelas dan rekaman contoh, sehingga kamu tahu kapan siap lanjut ke tahap berikutnya.', tone: 'white' }),
          section('contact', 'kontak-gitar', { title: 'Bingung mulai dari gitar akustik atau listrik?', body: 'Ceritakan lagu favorit dan waktu latihanmu, kami bantu pilih paket yang paling cocok.' })),
        page('tanya-jawab', 'Tanya jawab',
          section('faq', 'faq-pemula-gitar', { question: 'Apakah cocok untuk yang belum pernah main gitar?', answer: 'Cocok. Paket dimulai dari cara memegang gitar, menyetel senar, dan kunci dasar paling mudah.' }),
          section('faq', 'faq-format-gitar', { question: 'Format apa yang saya terima?', answer: 'Chord sheet dan tab tersedia dalam PDF siap cetak, plus audio contoh dan video singkat untuk pola strumming.' }),
          section('faq', 'faq-pembaruan-gitar', { question: 'Apakah ada lagu baru?', answer: 'Setiap bulan ada tambahan chord sheet lagu baru untuk pembeli paket tanpa biaya lagi.' })),
      ],
    };
  },
  demo(): ModularStorefront {
    const site = gitarPemula.create({
      title: 'Dari kunci dasar ke lagu utuh, tanpa les yang membingungkan.',
      description: 'Chord sheet, panduan strumming, dan tab lagu yang disusun bertahap untuk gitaris pemula yang belajar dari rumah.',
    });
    site.header.brand = 'Gitar Pemula';
    site.footer = { title: 'Gitar Pemula', body: 'Chord sheet, panduan strumming, dan tab lagu untuk gitaris rumahan.', links: true, email: '', buttonLabel: 'Lihat alur belajar', buttonLink: 'page:kursus' };
    return {
      slug: 'gitar-pemula', name: 'Gitar Pemula', config: { schemaVersion: 2, theme: { accent: 'violet' }, site },
      offers: [
        { slug: 'kunci-gitar-untuk-pemula', name: 'Kunci Gitar untuk Pemula', description: 'Ebook delapan kunci dasar dengan diagram jari, latihan perpindahan, dan audio contoh.', type: 'DIGITAL', priceIdr: 49000 },
        { slug: 'panduan-strumming-30-hari', name: 'Panduan Strumming 30 Hari', description: 'Latihan ritme harian dari pola dasar sampai variasi syncopation ringan.', type: 'DIGITAL', priceIdr: 39000 },
        { slug: 'tab-lagu-nusantara', name: 'Kumpulan Tab Lagu Nusantara', description: 'Dua puluh tab melodi dan intro lagu populer dalam notasi yang mudah dibaca.', type: 'DIGITAL', priceIdr: 59000 },
      ],
    };
  },
};

const kelasUjian: Template = {
  id: 'kelas-ujian',
  name: 'Kelas Ujian',
  tagline: 'Toko persiapan ujian bergaya lembar jawaban: biru kobalt, kertas putih, dan artwork OMR.',
  description: 'Hero dengan artwork lembar jawaban dan foto mengisi LJK, katalog kartu bersudut lembut, band angka biru, daftar alur belajar, langkah pemakaian, serta kutipan stabilo kuning. Pas untuk try out SNBT, ringkasan materi, dan kartu hafalan rumus.',
  category: 'Persiapan ujian & try out',
  tags: ['SNBT', 'Try out', 'Ringkasan'],
  palette: 'ujian',
  typeface: 'modern',
  vibe: 'cool',
  create({ title, description }): StoreSite {
    return {
      template: 'kelas-ujian',
      appearance: { typeface: 'modern', spacing: 'compact', palette: 'ujian', radius: 'soft', motion: 'subtle' },
      announcement: { text: 'Try out SNBT batch 2027 gelombang pertama dibuka.', tone: 'accent', buttonLabel: 'Lihat paket', buttonLink: 'page:paket' },
      header: { brand: '', style: 'mark', links: true, sticky: true, buttonLabel: 'Lihat paket', buttonLink: 'page:paket' },
      footer: { title: '', body: 'Paket try out, ringkasan materi, dan kartu hafalan untuk persiapan ujian.', links: true, email: '', buttonLabel: '', buttonLink: '' },
      pages: [
        page('home', 'Beranda',
          section('hero', 'hero-ujian', { eyebrow: 'Persiapan ujian berbasis komputer', title, body: description, image: photo('1606326608606-aa0b62935f2b', 1400), artwork: 'omr', layout: 'split', buttonLabel: 'Lihat paket', buttonLink: 'page:paket' }),
          section('catalog', 'paket-beranda-ujian', { title: 'Paket belajar ujian', body: 'Try out, ringkasan materi, dan kartu hafalan rumus untuk SNBT dan seleksi mandiri.', layout: 'grid', card: 'cover', columns: '3', search: false }),
          section('stats', 'angka-ujian', { tone: 'blue', items: [
            { value: '20', label: 'Paket try out' }, { value: '1.200+', label: 'Soal terkurasi' },
            { value: '4,8/5', label: 'Rating peserta' }, { value: '2027', label: 'Edisi diperbarui' },
          ] }),
          section('chapters', 'alur-ujian', { style: 'split', eyebrow: 'Alur belajar', title: 'Empat tahap persiapan yang terukur', body: '', items: [
            { title: 'Pemetaan kemampuan', body: 'Kerjakan try out diagnostik untuk melihat materi yang lemah.' },
            { title: 'Penguatan materi', body: 'Pelajari ringkasan sesuai topik yang paling sering salah.' },
            { title: 'Latihan berwaktu', body: 'Biasakan ritme ujian dengan sesi 20 soal per 15 menit.' },
            { title: 'Evaluasi akhir', body: 'Tinjau pembahasan dan catat pola kesalahan berulang.' },
          ] }),
          section('steps', 'cara-pakai-ujian', { style: 'compact', eyebrow: 'Cara pakai', title: 'Tiga langkah setelah membeli paket', body: '', items: [
            { title: 'Unduh paket', body: 'Simpan PDF dan tautan try out daring di satu folder.' },
            { title: 'Atur jadwal', body: 'Tentukan dua sesi belajar 45 menit setiap pekan.' },
            { title: 'Kerjakan & evaluasi', body: 'Gunakan lembar evaluasi untuk menandai topik yang perlu diulang.' },
          ] }),
          section('quote', 'quote-ujian', { quote: 'Latihan yang diulang dengan evaluasi mengalahkan belajar semalam suntuk.', name: 'Kelas Ujian', role: 'Catatan tutor', tone: 'lime' })),
        page('paket', 'Paket',
          section('catalog', 'katalog-ujian', { title: 'Semua paket belajar', body: 'Cari mata ujian atau saring jenis materinya.', layout: 'grid', card: 'poster', columns: '3', search: true, sort: true, filters: true })),
        page('tryout', 'Jadwal try out',
          section('steps', 'tahap-tryout', { style: 'timeline', eyebrow: 'Jadwal', title: 'Empat tahap try out akbar', body: '', items: [
            { title: 'Pendaftaran', body: 'Pilih gelombang dan paket ujian yang ingin diikuti.' },
            { title: 'Simulasi sistem', body: 'Coba antarmuka ujian berbasis komputer sehari sebelum hari H.' },
            { title: 'Hari pelaksanaan', body: 'Kerjakan soal dalam batas waktu tanpa membuka catatan.' },
            { title: 'Pembahasan', body: 'Ikuti sesi pembahasan daring dua hari setelah try out.' },
          ] }),
          section('text', 'cara-baca-hasil', { title: 'Membaca hasil try out tanpa panik', body: 'Nilai try out bukan ramalan akhir, melainkan peta materi yang perlu diperkuat. Fokuslah pada pola kesalahan, bukan hanya skor total.\n\nSetiap hasil dilengkapi rincian per topik dan rekomendasi urutan belajar untuk pekan berikutnya.', tone: 'white' }),
          section('contact', 'kontak-ujian', { title: 'Bingung memilih paket try out?', body: 'Ceritakan target kampus atau seleksi yang kamu ikuti, kami bantu pilih paket yang paling sesuai.' })),
        page('tanya-jawab', 'Tanya jawab',
          section('faq', 'faq-tryout-daring', { question: 'Apakah try out dilakukan daring?', answer: 'Ya. Try out dikerjakan daring dengan antarmuka yang menyerupai ujian berbasis komputer dan hasil muncul setelah selesai.' }),
          section('faq', 'faq-pembahasan-ujian', { question: 'Apakah pembahasan lengkap?', answer: 'Setiap soal memiliki pembahasan langkah demi langkah dan catatan jebakan yang sering muncul.' }),
          section('faq', 'faq-akses-ujian', { question: 'Berapa lama akses materi?', answer: 'Materi dan rekaman pembahasan bisa diakses sampai ujian tahun berjalan selesai.' })),
      ],
    };
  },
  demo(): ModularStorefront {
    const site = kelasUjian.create({
      title: 'Persiapan ujian yang terukur, bukan sekadar belajar semalam suntuk.',
      description: 'Paket try out, ringkasan materi, dan kartu hafalan rumus yang membantu kamu tahu apa yang perlu dipelajari berikutnya.',
    });
    site.header.brand = 'Kelas Ujian';
    site.footer = { title: 'Kelas Ujian', body: 'Paket try out, ringkasan materi, dan kartu hafalan ujian.', links: true, email: '', buttonLabel: 'Lihat jadwal try out', buttonLink: 'page:tryout' };
    return {
      slug: 'kelas-ujian', name: 'Kelas Ujian', config: { schemaVersion: 2, theme: { accent: 'violet' }, site },
      offers: [
        { slug: 'paket-tryout-snbt', name: 'Paket Try Out SNBT 2027', description: 'Sepuluh paket try out dengan pembahasan lengkap dan analisis kemampuan per topik.', type: 'DIGITAL', priceIdr: 79000 },
        { slug: 'ringkasan-materi-ujian', name: 'Ringkasan Materi Ujian Lengkap', description: 'Rangkuman padat untuk penalaran umum, kuantitatif, dan literasi dalam format PDF.', type: 'DIGITAL', priceIdr: 59000 },
        { slug: 'kartu-hafalan-rumus', name: 'Kartu Hafalan Rumus & Pola Soal', description: 'Enam puluh kartu ringkas berisi rumus penting dan pola soal yang sering keluar.', type: 'DIGITAL', priceIdr: 39000 },
      ],
    };
  },
};

const pustakaIkon: Template = {
  id: 'pustaka-ikon',
  name: 'Pustaka Ikon',
  tagline: 'Toko ikon & ilustrasi bergaya panel aset: biru listrik, lime, pink, dan artwork panel ikon.',
  description: 'Hero dengan artwork panel ikon dan foto katalog warna, katalog kartu poster 4 kolom berbingkai tinta, angka koleksi, daftar kategori, kartu lisensi biru, serta kutipan lime. Pas untuk paket ikon UI, ikon presentasi, dan ilustrasi isometrik.',
  category: 'Ikon & ilustrasi digital',
  tags: ['Ikon', 'SVG', 'Ilustrasi'],
  palette: 'ikon',
  typeface: 'tech',
  vibe: 'cool',
  create({ title, description }): StoreSite {
    return {
      template: 'pustaka-ikon',
      appearance: { typeface: 'tech', spacing: 'compact', palette: 'ikon', radius: 'sharp', motion: 'subtle' },
      announcement: { text: 'Paket 400 ikon UI edisi 2027 sudah tersedia dalam SVG.', tone: 'accent', buttonLabel: 'Lihat paket', buttonLink: 'page:katalog' },
      header: { brand: '', style: 'mark', links: true, sticky: true, buttonLabel: 'Lihat ikon', buttonLink: 'page:katalog' },
      footer: { title: '', body: 'Paket ikon dan ilustrasi siap pakai untuk produk digital dan presentasi.', links: true, email: '', buttonLabel: '', buttonLink: '' },
      pages: [
        page('home', 'Beranda',
          section('hero', 'hero-ikon', { eyebrow: 'Pustaka ikon & ilustrasi', title, body: description, image: photo('1561070791-2526d30994b5', 1400), artwork: 'icons', layout: 'split', buttonLabel: 'Jelajahi ikon', buttonLink: 'page:katalog' }),
          section('catalog', 'katalog-beranda-ikon', { title: 'Paket ikon terbaru', body: 'Ikon garis dan ilustrasi isometrik dengan format SVG, Figma, dan PNG.', layout: 'grid', card: 'poster', columns: '4', search: false }),
          section('stats', 'angka-ikon', { tone: 'white', items: [
            { value: '1.200+', label: 'Ikon & ilustrasi' }, { value: 'SVG · Figma', label: 'Format berkas' },
            { value: '24 px', label: 'Grid konsisten' }, { value: '2×/bln', label: 'Pembaruan gratis' },
          ] }),
          section('chapters', 'kategori-ikon', { style: 'cards', eyebrow: 'Kategori', title: 'Empat kelompok aset', body: '', items: [
            { title: 'Ikon UI dasar', body: 'Navigasi, tombol, formulir, dan status dalam gaya garis 2 px.' },
            { title: 'Ikon bisnis', body: 'Grafik, keuangan, toko, dan tim untuk dasbor serta laporan.' },
            { title: 'Ilustrasi isometrik', body: 'Adegan kecil untuk hero, fitur, dan halaman kosong.' },
            { title: 'Pack media sosial', body: 'Ikon sorotan, stiker, dan penanda kategori konten.' },
          ] }),
          section('feature', 'lisensi-ikon', { eyebrow: 'Lisensi', title: 'Satu lisensi untuk proyek pribadi dan klien', body: 'Pakai ikon di situs, aplikasi, presentasi, dan pekerjaan klien tanpa biaya tambahan per proyek.', tone: 'blue', layout: 'row', buttonLabel: 'Baca lisensi', buttonLink: 'page:lisensi' }),
          section('quote', 'quote-ikon', { quote: 'Ikon yang konsisten membuat antarmuka terasa tenang, bahkan sebelum pengguna membaca satu kata.', name: 'Pustaka Ikon', role: 'Catatan desainer', tone: 'lime' })),
        page('katalog', 'Katalog',
          section('catalog', 'katalog-ikon', { title: 'Semua paket ikon', body: 'Cari nama paket atau saring jenis asetnya.', layout: 'grid', card: 'poster', columns: '4', search: true, sort: true, filters: true })),
        page('lisensi', 'Lisensi',
          section('text', 'lisensi-pustaka-ikon', { title: 'Lisensi pemakaian aset', body: 'Satu pembelian memberi hak pakai untuk satu kreator atau satu tim kecil di proyek pribadi maupun komersial. Aset boleh diubah warna, ukuran, dan ketebalan garisnya.\n\nBerkas aslinya tidak boleh dijual ulang atau dibagikan sebagai paket ikon. Untuk pemakaian di banyak merek atau produk berbayar massal, tersedia lisensi extended lewat halaman kontak.', tone: 'white' }),
          section('faq', 'faq-ikon-figma', { question: 'Apakah berkas Figma ikut disertakan?', answer: 'Ya. Setiap paket berisi tautan salinan Figma yang komponennya sudah tersusun rapi per kategori.' }),
          section('contact', 'kontak-ikon', { title: 'Butuh ikon khusus untuk merek?', body: 'Ceritakan gaya garis dan kategori yang kamu butuhkan, kami bantu buatkan paket ikon yang sesuai.' })),
        page('bantuan', 'Bantuan',
          section('faq', 'faq-format-ikon', { question: 'Format apa saja yang saya terima?', answer: 'Setiap paket berisi SVG, PNG transparan 24, 48, dan 96 px, serta berkas sumber Figma.' }),
          section('faq', 'faq-pembaruan-ikon', { question: 'Apakah paket mendapat ikon baru?', answer: 'Ya. Tambahan ikon untuk paket yang sama dikirim setiap bulan tanpa biaya tambahan.' }),
          section('faq', 'faq-refund-ikon', { question: 'Bagaimana jika berkas tidak bisa dibuka?', answer: 'Hubungi kami dalam tujuh hari dengan detail kendala, kami bantu perbaiki atau kembalikan dana.' })),
      ],
    };
  },
  demo(): ModularStorefront {
    const site = pustakaIkon.create({
      title: 'Ikon yang konsisten bikin antarmuka dan presentasi langsung terlihat rapi.',
      description: 'Paket ikon UI, ikon bisnis, dan ilustrasi isometrik dengan grid seragam, format SVG dan Figma, serta lisensi yang mudah dipahami.',
    });
    site.header.brand = 'Pustaka Ikon';
    site.footer = { title: 'Pustaka Ikon', body: 'Paket ikon dan ilustrasi untuk produk digital dan presentasi.', links: true, email: '', buttonLabel: 'Baca lisensi', buttonLink: 'page:lisensi' };
    return {
      slug: 'pustaka-ikon', name: 'Pustaka Ikon', config: { schemaVersion: 2, theme: { accent: 'violet' }, site },
      offers: [
        { slug: 'paket-ikon-ui-400', name: 'Paket 400 Ikon UI Dasar', description: 'Empat ratus ikon garis untuk navigasi, formulir, dan komponen antarmuka dalam SVG dan Figma.', type: 'DIGITAL', priceIdr: 99000 },
        { slug: 'ikon-garis-presentasi', name: 'Ikon Garis untuk Presentasi', description: 'Seratus dua puluh ikon bisnis dan edukasi yang tegas untuk slide presentasi.', type: 'DIGITAL', priceIdr: 59000 },
        { slug: 'ilustrasi-isometrik-bisnis', name: 'Ilustrasi Isometrik Bisnis', description: 'Dua puluh ilustrasi isometrik untuk hero, fitur, dan halaman kosong aplikasi.', type: 'DIGITAL', priceIdr: 129000 },
        { slug: 'pack-ikon-media-sosial', name: 'Pack Ikon Media Sosial', description: 'Delapan puluh ikon sorotan, stiker, dan penanda kategori konten untuk kreator.', type: 'DIGITAL', priceIdr: 49000 },
      ],
    };
  },
};

const deckSlide: Template = {
  id: 'deck-slide',
  name: 'Deck Slide',
  tagline: 'Toko template presentasi bergaya ruang rapat: violet listrik, mint, dan artwork tumpukan slide.',
  description: 'Hero dengan artwork tumpukan slide dan foto presentasi, katalog kartu rasio 16:9, angka koleksi violet, jenis slide, galeri bingkai presentasi, serta kutipan gradien ungu. Pas untuk pitch deck, slide laporan, dan presentasi kelas.',
  category: 'Template presentasi & pitch deck',
  tags: ['Presentasi', 'Pitch deck', 'Slide'],
  palette: 'presentasi',
  typeface: 'modern',
  vibe: 'light',
  create({ title, description }): StoreSite {
    return {
      template: 'deck-slide',
      appearance: { typeface: 'modern', spacing: 'relaxed', palette: 'presentasi', radius: 'soft', motion: 'subtle' },
      announcement: { text: 'Paket 120 slide presentasi bisnis edisi 2027 sudah masuk katalog.', tone: 'soft', buttonLabel: 'Lihat paket', buttonLink: 'page:katalog' },
      header: { brand: '', style: 'mark', links: true, sticky: false, buttonLabel: 'Lihat template', buttonLink: 'page:katalog' },
      footer: { title: '', body: 'Template presentasi siap edit untuk pitch deck, laporan, dan kelas.', links: true, email: '', buttonLabel: '', buttonLink: '' },
      pages: [
        page('home', 'Beranda',
          section('hero', 'hero-slide', { eyebrow: 'Template presentasi siap edit', title, body: description, image: photo('1543269664-56d93c1b41a6', 1400), artwork: 'slides', layout: 'split', buttonLabel: 'Jelajahi template', buttonLink: 'page:katalog' }),
          section('catalog', 'template-beranda-slide', { title: 'Template presentasi terlaris', body: 'Slide pitch deck, laporan, dan kelas dengan tata letak 16:9 yang tinggal diedit.', layout: 'grid', card: 'cover', columns: '3', search: false }),
          section('stats', 'angka-slide', { tone: 'blue', items: [
            { value: '16:9', label: 'Rasio siap pakai' }, { value: '120+', label: 'Slide unik' },
            { value: 'PPTX · Slides', label: 'Format berkas' }, { value: 'Figma', label: 'Sumber edit' },
          ] }),
          section('chapters', 'jenis-slide', { style: 'cards', eyebrow: 'Isi paket', title: 'Empat jenis slide yang lengkap', body: '', items: [
            { title: 'Slide pembuka & agenda', body: 'Sampul, pembuka masalah, dan agenda presentasi yang ringkas.' },
            { title: 'Slide data & grafik', body: 'Grafik batang, garis, dan tabel yang mudah diganti angkanya.' },
            { title: 'Slide proses & peta', body: 'Linimasa, peta jalan, dan diagram alur untuk menjelaskan rencana.' },
            { title: 'Slide penutup & ajakan', body: 'Ringkasan, ajakan bertindak, dan lembar kontak.' },
          ] }),
          section('gallery', 'galeri-slide', { style: 'frames', eyebrow: 'Dipakai di', title: 'Presentasi yang terasa lebih hidup', body: '', items: [
            { title: 'Ruang presentasi', caption: 'Deck yang rapi menjaga perhatian audiens', image: photo('1542744173-8e7e53415bb0', 900) },
            { title: 'Sesi kolaborasi', caption: 'Memilih slide bersama tim sebelum rapat', image: photo('1557804506-669a67965ba0', 900) },
            { title: 'Papan ide', caption: 'Dari catatan dinding ke slide terstruktur', image: photo('1531403009284-440f080d1e12', 900) },
          ] }),
          section('quote', 'quote-slide', { quote: 'Presentasi yang rapi membuat audiens mendengar isinya, bukan sibuk membaca slide.', name: 'Deck Slide', role: 'Catatan desainer presentasi', tone: 'lime' })),
        page('katalog', 'Katalog',
          section('catalog', 'katalog-slide', { title: 'Semua template presentasi', body: 'Cari jenis presentasi atau saring formatnya.', layout: 'grid', card: 'cover', columns: '3', search: true, sort: true, filters: true })),
        page('tips', 'Tips presentasi',
          section('steps', 'langkah-deck', { style: 'timeline', eyebrow: 'Menyusun deck', title: 'Empat langkah sebelum membuka aplikasi', body: '', items: [
            { title: 'Tentukan satu ide besar', body: 'Tulis pesan utama yang harus diingat audiens setelah presentasi.' },
            { title: 'Susun kerangka cerita', body: 'Bagi pesan utama menjadi tiga sampai empat poin pendukung.' },
            { title: 'Pilih slide yang sesuai', body: 'Gunakan satu pesan per slide dan hindari paragraf panjang.' },
            { title: 'Latih dengan waktu', body: 'Bicara dua menit per slide dan tandai bagian yang terlalu penuh.' },
          ] }),
          section('text', 'catatan-slide', { title: 'Slide sederhana lebih mudah diingat', body: 'Gunakan satu gagasan utama per slide, judul yang bisa dibaca dari kursi paling belakang, dan grafik yang tidak perlu dijelaskan berulang kali.\n\nSemua template sudah memiliki ruang untuk catatan pembicara sehingga detail kecil bisa kamu simpan di sana.', tone: 'white' }),
          section('contact', 'kontak-slide', { title: 'Butuh deck dengan warna merek?', body: 'Kirim palet dan contoh slide yang kamu sukai, kami bantu sesuaikan template untuk timmu.' })),
        page('tanya-jawab', 'Tanya jawab',
          section('faq', 'faq-aplikasi-slide', { question: 'Aplikasi apa yang didukung?', answer: 'Template tersedia untuk PowerPoint serta Google Slides, lengkap dengan berkas sumber Figma.' }),
          section('faq', 'faq-edit-slide', { question: 'Apakah grafiknya bisa diubah?', answer: 'Semua grafik dibuat dari bentuk dan bagan asli, bukan gambar tempel, sehingga mudah diedit.' }),
          section('faq', 'faq-font-slide', { question: 'Bagaimana jika font tidak tersedia?', answer: 'Paket menyertakan tautan font gratis yang dipakai. Tersedia juga versi dengan font sistem agar tampilan tetap rapi.' })),
      ],
    };
  },
  demo(): ModularStorefront {
    const site = deckSlide.create({
      title: 'Presentasi yang terlihat profesional, selesai tanpa lembur.',
      description: 'Template presentasi siap edit untuk pitch deck, laporan bisnis, dan kelas dengan tata letak 16:9 serta grafik yang mudah diubah.',
    });
    site.header.brand = 'Deck Slide';
    site.footer = { title: 'Deck Slide', body: 'Template presentasi siap edit untuk berbagai kebutuhan.', links: true, email: '', buttonLabel: 'Baca tips presentasi', buttonLink: 'page:tips' };
    return {
      slug: 'deck-slide', name: 'Deck Slide', config: { schemaVersion: 2, theme: { accent: 'violet' }, site },
      offers: [
        { slug: 'template-pitch-deck-startup', name: 'Template Pitch Deck Startup', description: 'Dua puluh slide pitch deck lengkap dari masalah, solusi, pasar, hingga ajakan investasi.', type: 'DIGITAL', priceIdr: 99000 },
        { slug: 'slide-laporan-keuangan', name: 'Slide Laporan Keuangan Bulanan', description: 'Dua belas slide laporan dengan grafik pendapatan, biaya, arus kas, dan ringkasan.', type: 'DIGITAL', priceIdr: 79000 },
        { slug: 'paket-presentasi-kelas', name: 'Paket Presentasi Kelas & Seminar', description: 'Tiga puluh slide edukatif untuk kelas, seminar, dan tugas akhir dengan gaya bersih.', type: 'DIGITAL', priceIdr: 59000 },
      ],
    };
  },
};

const latihTulisan: Template = {
  id: 'latih-tulisan',
  name: 'Latih Tulisan',
  tagline: 'Toko worksheet kaligrafi bergaya buku tulis: kertas krem, tinta terakota, dan artwork lembar kaligrafi.',
  description: 'Hero dengan artwork lembar kaligrafi dan foto pena menulis, katalog kartu bergaris tinta, daftar tahap latihan, langkah rutin, galeri kertas berfoto, serta kutipan miring di antara garis ganda. Pas untuk worksheet brush lettering, panduan kaligrafi, dan latihan lettering.',
  category: 'Kaligrafi & worksheet menulis',
  tags: ['Kaligrafi', 'Worksheet', 'Lettering'],
  palette: 'tinta',
  typeface: 'classic',
  vibe: 'warm',
  create({ title, description }): StoreSite {
    return {
      template: 'latih-tulisan',
      appearance: { typeface: 'classic', spacing: 'relaxed', palette: 'tinta', radius: 'sharp', motion: 'subtle' },
      announcement: { text: 'Worksheet kaligrafi edisi 2027 dengan panduan garis bantu sudah tersedia.', tone: 'soft', buttonLabel: 'Lihat worksheet', buttonLink: 'page:katalog' },
      header: { brand: '', style: 'text', links: true, sticky: false, buttonLabel: 'Lihat worksheet', buttonLink: 'page:katalog' },
      footer: { title: '', body: 'Worksheet dan panduan kaligrafi untuk berlatih menulis rapi setiap hari.', links: true, email: '', buttonLabel: '', buttonLink: '' },
      pages: [
        page('home', 'Beranda',
          section('hero', 'hero-tulisan', { eyebrow: 'Latihan kaligrafi & lettering', title, body: description, image: photo('1455390582262-044cdead277a', 1400), artwork: 'calligraphy', layout: 'split', buttonLabel: 'Jelajahi worksheet', buttonLink: 'page:katalog' }),
          section('catalog', 'worksheet-beranda', { title: 'Worksheet pilihan', body: 'Lembar latihan brush lettering, kaligrafi klasik, dan lettering untuk pemula.', layout: 'grid', card: 'cover', columns: '3', search: false }),
          section('chapters', 'tahap-menulis', { style: 'list', eyebrow: 'Urutan latihan', title: 'Empat tahap dari garis dasar ke kata utuh', body: '', items: [
            { title: 'Garis dasar & goresan', body: 'Melatih tekanan naik turun dan ketebalan garis.' },
            { title: 'Bentuk huruf kecil', body: 'Menulis a sampai z dengan proporsi yang konsisten.' },
            { title: 'Huruf kapital & angka', body: 'Variasi huruf kapital dan angka agar komposisi seimbang.' },
            { title: 'Merangkai kata', body: 'Menyambung huruf menjadi kata dan kalimat pendek.' },
          ] }),
          section('steps', 'ritual-menulis', { style: 'compact', eyebrow: 'Ritual 15 menit', title: 'Tiga kebiasaan menulis rapi', body: '', items: [
            { title: 'Pemanasan 2 menit', body: 'Tarik garis lurus dan lengkung sebelum mulai berlatih huruf.' },
            { title: 'Fokus satu huruf', body: 'Latih satu huruf selama lima menit, bandingkan dengan contoh.' },
            { title: 'Tulis satu kalimat', body: 'Tutup sesi dengan kalimat favorit memakai huruf yang baru dipelajari.' },
          ] }),
          section('gallery', 'kertas-latihan', { style: 'tiles', eyebrow: 'Contoh latihan', title: 'Kertas yang menemani proses', body: '', items: [
            { title: 'Buku catatan & pena', caption: 'Menulis bebas untuk melepas kaku tangan', image: photo('1456324504439-367cee3b3c32', 900) },
            { title: 'Catatan di meja', caption: 'Ruang menulis yang tenang', image: photo('1517842645767-c639042777db', 900) },
            { title: 'Menulis di pagi hari', caption: 'Lima belas menit sebelum aktivitas lain', image: photo('1506784983877-45594efa4cbe', 900) },
          ] }),
          section('quote', 'quote-tulisan', { quote: 'Tulisan yang indah bukan bakat, melainkan hasil latihan yang diulang dengan sabar.', name: 'Latih Tulisan', role: 'Catatan pengajar', tone: 'white' })),
        page('katalog', 'Katalog',
          section('catalog', 'katalog-tulisan', { title: 'Semua worksheet & panduan', body: 'Cari gaya tulisan atau saring jenis materinya.', layout: 'grid', card: 'poster', columns: '3', search: true, sort: true, filters: true })),
        page('panduan', 'Panduan',
          section('steps', 'langkah-kaligrafi', { style: 'timeline', eyebrow: 'Cara berlatih', title: 'Empat langkah memulai kaligrafi', body: '', items: [
            { title: 'Pilih alat tulis', body: 'Mulai dari brush pen berujung kecil atau pena bulu sederhana.' },
            { title: 'Cetak worksheet', body: 'Gunakan kertas 100 gsm atau lebih agar tinta tidak tembus.' },
            { title: 'Latih goresan dasar', body: 'Ulangi garis naik tipis dan garis turun tebal sepuluh kali.' },
            { title: 'Arsipkan hasil', body: 'Simpan lembar latihan bertanggal untuk melihat kemajuan.' },
          ] }),
          section('text', 'catatan-kaligrafi', { title: 'Tidak perlu alat mahal untuk mulai', body: 'Panduan ini dirancang untuk berlatih di meja makan atau meja kerja biasa. Semua worksheet memakai garis bantu yang jelas sehingga proporsi huruf lebih mudah dijaga.\n\nCetak lembar latihan sebanyak yang kamu perlukan untuk pemakaian pribadi.', tone: 'white' }),
          section('contact', 'kontak-tulisan', { title: 'Bingung memilih brush pen pertama?', body: 'Ceritakan gaya tulisan yang kamu sukai, kami bantu pilih alat dan worksheet yang paling pas.' })),
        page('tanya-jawab', 'Tanya jawab',
          section('faq', 'faq-cetak-worksheet', { question: 'Kertas apa yang sebaiknya dipakai?', answer: 'Kertas HVS 100 gsm atau kertas marker lebih nyaman karena tinta tidak mudah tembus dan seratnya halus.' }),
          section('faq', 'faq-level-pemula', { question: 'Apakah cocok untuk pemula total?', answer: 'Cocok. Worksheet dimulai dari goresan dasar sebelum masuk ke huruf dan kata.' }),
          section('faq', 'faq-pemakaian-pribadi', { question: 'Boleh dicetak ulang?', answer: 'Boleh untuk pemakaian pribadi. Untuk kelas atau lokakarya berbayar, tersedia lisensi khusus lewat halaman kontak.' })),
      ],
    };
  },
  demo(): ModularStorefront {
    const site = latihTulisan.create({
      title: 'Tulisan rapi dimulai dari satu lembar latihan setiap hari.',
      description: 'Worksheet brush lettering dan kaligrafi dengan garis bantu yang jelas, cocok untuk pemula yang ingin berlatih di rumah.',
    });
    site.header.brand = 'Latih Tulisan';
    site.footer = { title: 'Latih Tulisan', body: 'Worksheet dan panduan kaligrafi untuk berlatih setiap hari.', links: true, email: '', buttonLabel: 'Baca panduan berlatih', buttonLink: 'page:panduan' };
    return {
      slug: 'latih-tulisan', name: 'Latih Tulisan', config: { schemaVersion: 2, theme: { accent: 'violet' }, site },
      offers: [
        { slug: 'worksheet-brush-lettering', name: 'Worksheet Brush Lettering 60 Lembar', description: 'Lembar latihan goresan dasar, huruf kecil, dan kata dengan garis bantu tebal tipis.', type: 'DIGITAL', priceIdr: 39000 },
        { slug: 'panduan-kaligrafi-pemula', name: 'Panduan Kaligrafi untuk Pemula', description: 'Ebook pengenalan alat, postur duduk, tekanan pena, dan koreksi kesalahan umum.', type: 'DIGITAL', priceIdr: 49000 },
        { slug: 'worksheet-lettering-30-hari', name: 'Worksheet Lettering 30 Hari', description: 'Tantangan menulis satu kata per hari selama 30 hari dengan lembar evaluasi.', type: 'DIGITAL', priceIdr: 59000 },
      ],
    };
  },
};

const rumahPet: Template = {
  id: 'rumah-pet',
  name: 'Rumah Pet',
  tagline: 'Toko panduan hewan peliharaan bergaya hangat: teal, kuning mentari, dan artwork jejak kaki.',
  description: 'Hero dengan artwork jejak kaki dan foto anjing tersenyum, katalog kartu membulat, keunggulan pemilik baru, langkah latihan, strip galeri kucing dan anjing, serta kutipan kuning. Pas untuk panduan toilet training, ebook nutrisi, dan kartu latihan.',
  category: 'Panduan hewan peliharaan',
  tags: ['Anjing', 'Kucing', 'Latihan'],
  palette: 'pet',
  typeface: 'soft',
  vibe: 'warm',
  create({ title, description }): StoreSite {
    return {
      template: 'rumah-pet',
      appearance: { typeface: 'soft', spacing: 'relaxed', palette: 'pet', radius: 'round', motion: 'full' },
      announcement: { text: 'Panduan toilet training edisi baru sudah dilengkapi video singkat.', tone: 'accent', buttonLabel: 'Lihat panduan', buttonLink: 'page:katalog' },
      header: { brand: '', style: 'mark', links: true, sticky: false, buttonLabel: 'Mulai latihan', buttonLink: 'page:katalog' },
      footer: { title: '', body: 'Panduan latihan, nutrisi, dan perawatan untuk anjing dan kucing di rumah.', links: true, email: '', buttonLabel: '', buttonLink: '' },
      pages: [
        page('home', 'Beranda',
          section('hero', 'hero-pet', { eyebrow: 'Panduan latihan & perawatan hewan', title, body: description, image: photo('1543466835-00a7907e9de1', 1400), artwork: 'paw', layout: 'split', buttonLabel: 'Lihat panduan', buttonLink: 'page:katalog' }),
          section('catalog', 'panduan-beranda-pet', { title: 'Panduan terlaris', body: 'Ebook latihan, kartu perintah, dan panduan nutrisi untuk anjing dan kucing di rumah.', layout: 'grid', card: 'cover', columns: '3', search: false }),
          section('perks', 'kenapa-pet', { style: 'cards', columns: '3', eyebrow: 'Kenapa praktis', title: 'Latihan yang bisa diikuti pemilik baru', body: '', items: [
            { title: 'Sesi 10 menit', body: 'Latihan singkat yang tidak membuat hewan atau pemilik lelah.' },
            { title: 'Bahasa positif', body: 'Menggunakan hadiah dan pujian tanpa hukuman fisik.' },
            { title: 'Kartu progres', body: 'Centang latihan harian untuk melihat kemajuan tiap pekan.' },
          ] }),
          section('steps', 'latihan-pertama-pet', { style: 'compact', eyebrow: 'Mulai hari ini', title: 'Tiga langkah latihan pertama', body: '', items: [
            { title: 'Siapkan camilan kecil', body: 'Potong camilan menjadi ukuran sekali suap untuk hadiah cepat.' },
            { title: 'Latih satu perintah', body: 'Mulai dari duduk atau datang, lima pengulangan sudah cukup.' },
            { title: 'Akhiri dengan gembira', body: 'Tutup sesi saat hewan masih bersemangat mengikuti.' },
          ] }),
          section('gallery', 'keluarga-berbulu', { style: 'strip', eyebrow: 'Keluarga berbulu', title: 'Mereka yang jadi alasan panduan ini', body: '', items: [
            { title: 'Kucing di sofa', caption: 'Latihan kucing lebih sabar dan singkat', image: photo('1514888286974-6c03e2ca1dba', 900) },
            { title: 'Corgi di halaman', caption: 'Anak anjing butuh rutinitas yang konsisten', image: photo('1537151608828-ea2b11777ee8', 900) },
            { title: 'Sahabat berbulu', caption: 'Anjing dan kucing bisa akrab dengan pengenalan bertahap', image: photo('1450778869180-41d0601e046e', 900) },
          ] }),
          section('quote', 'quote-pet', { quote: 'Anjing tidak butuh pemilik yang sempurna, cukup pemilik yang konsisten.', name: 'Rumah Pet', role: 'Catatan pelatih', tone: 'lime' })),
        page('katalog', 'Katalog',
          section('catalog', 'katalog-pet', { title: 'Semua panduan', body: 'Cari jenis hewan atau saring jenis panduannya.', layout: 'grid', card: 'cover', columns: '3', search: true, sort: true, filters: true })),
        page('latihan', 'Panduan latihan',
          section('steps', 'tahap-latihan-pet', { style: 'timeline', eyebrow: 'Tahapan latihan', title: 'Empat pekan menuju kebiasaan baik', body: '', items: [
            { title: 'Pekan 1 · Kenali rutinitas', body: 'Catat jadwal makan, tidur, dan aktivitas hewan setiap hari.' },
            { title: 'Pekan 2 · Perintah dasar', body: 'Latih duduk, diam, dan datang di ruang tanpa gangguan.' },
            { title: 'Pekan 3 · Tempat & batas', body: 'Mulai toilet training atau aturan ruang dengan hadiah konsisten.' },
            { title: 'Pekan 4 · Lingkungan nyata', body: 'Bawa latihan ke halaman atau tamu rumah secara bertahap.' },
          ] }),
          section('text', 'catatan-pet', { title: 'Konsistensi lebih penting daripada durasi', body: 'Latihan lima menit tiga kali sehari lebih efektif daripada satu sesi panjang di akhir pekan. Semua anggota keluarga perlu memakai perintah dan hadiah yang sama.\n\nHentikan sesi bila hewan terlihat lelah atau stres, lalu lanjutkan keesokan hari dengan suasana yang lebih tenang.', tone: 'white' }),
          section('contact', 'kontak-pet', { title: 'Perilaku hewan sulit diubah?', body: 'Ceritakan kebiasaan dan usia hewanmu, kami bantu pilih panduan latihan yang paling sesuai.' })),
        page('tanya-jawab', 'Tanya jawab',
          section('faq', 'faq-usia-pet', { question: 'Untuk usia berapa panduan ini?', answer: 'Panduan utama cocok untuk hewan usia 3 bulan ke atas. Ada catatan khusus untuk anak anjing dan kucing yang baru datang.' }),
          section('faq', 'faq-format-pet', { question: 'Format apa yang saya terima?', answer: 'Setiap paket berisi ebook PDF, kartu latihan siap cetak, dan tautan video singkat demonstrasi.' }),
          section('faq', 'faq-pembaruan-pet', { question: 'Apakah ada pembaruan?', answer: 'Pembaruan panduan dan kartu latihan baru dikirim ke pembeli yang sama tanpa biaya tambahan.' })),
      ],
    };
  },
  demo(): ModularStorefront {
    const site = rumahPet.create({
      title: 'Latihan yang lembut dan konsisten untuk sahabat berbulu di rumah.',
      description: 'Panduan toilet training, nutrisi, dan kartu latihan untuk anjing dan kucing yang disusun untuk pemilik baru.',
    });
    site.header.brand = 'Rumah Pet';
    site.footer = { title: 'Rumah Pet', body: 'Panduan latihan dan perawatan hewan peliharaan.', links: true, email: '', buttonLabel: 'Lihat tahapan latihan', buttonLink: 'page:latihan' };
    return {
      slug: 'rumah-pet', name: 'Rumah Pet', config: { schemaVersion: 2, theme: { accent: 'violet' }, site },
      offers: [
        { slug: 'panduan-toilet-training-puppy', name: 'Panduan Toilet Training Puppy', description: 'Panduan empat pekan toilet training anak anjing dengan jadwal dan kartu progres harian.', type: 'DIGITAL', priceIdr: 59000 },
        { slug: 'ebook-nutrisi-anjing', name: 'Ebook Nutrisi Anjing Sehat', description: 'Panduan porsi makan, camilan sehat, dan bahan yang perlu dihindari untuk anjing peliharaan.', type: 'DIGITAL', priceIdr: 49000 },
        { slug: 'kartu-latihan-kucing', name: 'Kartu Latihan Kucing Rumahan', description: 'Dua puluh kartu latihan singkat untuk kucing dan panduan bermain yang menenangkan.', type: 'DIGITAL', priceIdr: 39000 },
      ],
    };
  },
};

const tajwidMudah: Template = {
  id: 'tajwid-mudah',
  name: 'Tajwid Mudah',
  tagline: 'Toko panduan tajwid bergaya mihrab: hijau zamrud, emas, dan artwork panel ornamen.',
  description: 'Hero melengkung dengan artwork ornamen geometris dan foto masjid, katalog kartu berbingkai emas, daftar bab, langkah belajar, galeri bernuansa islami, serta kutipan di antara garis emas. Pas untuk panduan tajwid, kartu hafalan hukum, dan workbook makhraj.',
  category: 'Panduan tajwid & workbook',
  tags: ['Tajwid', 'Workbook', 'Kartu hafalan'],
  palette: 'zamrud',
  typeface: 'classic',
  vibe: 'cool',
  create({ title, description }): StoreSite {
    return {
      template: 'tajwid-mudah',
      appearance: { typeface: 'classic', spacing: 'relaxed', palette: 'zamrud', radius: 'soft', motion: 'subtle' },
      announcement: { text: 'Edisi revisi 2027 dengan kartu hafalan hukum tajwid sudah tersedia.', tone: 'soft', buttonLabel: 'Lihat paket', buttonLink: 'page:katalog' },
      header: { brand: '', style: 'text', links: true, sticky: false, buttonLabel: 'Lihat paket', buttonLink: 'page:katalog' },
      footer: { title: '', body: 'Panduan tajwid, kartu hafalan, dan workbook makhraj untuk belajar dengan runtut.', links: true, email: '', buttonLabel: '', buttonLink: '' },
      pages: [
        page('home', 'Beranda',
          section('hero', 'hero-tajwid', { eyebrow: 'Belajar tajwid dengan runtut', title, body: description, image: photo('1519817650390-64a93db51149', 1400), artwork: 'ornament', layout: 'split', buttonLabel: 'Lihat paket', buttonLink: 'page:katalog' }),
          section('catalog', 'paket-beranda-tajwid', { title: 'Paket belajar pilihan', body: 'Panduan tajwid, kartu hafalan, dan workbook makhraj untuk pemula.', layout: 'grid', card: 'cover', columns: '3', search: false }),
          section('chapters', 'isi-tajwid', { style: 'split', eyebrow: 'Isi panduan', title: 'Empat bab utama belajar tajwid', body: '', items: [
            { title: 'Makhraj huruf', body: 'Tempat keluar huruf hijaiyah dengan ilustrasi sederhana.' },
            { title: 'Sifat huruf', body: 'Sifat yang perlu dikenali agar bacaan tidak tertukar.' },
            { title: 'Hukum nun & mim', body: 'Idgham, ikhfa, iqlab, dan izhar dengan contoh kata.' },
            { title: 'Mad & waqaf', body: 'Panjang bacaan dan cara berhenti di akhir ayat.' },
          ] }),
          section('gallery', 'galeri-tajwid', { style: 'tiles', eyebrow: 'Suasana belajar', title: 'Tenang dan runtut langkahnya', body: '', items: [
            { title: 'Buku doa & ornamen', caption: 'Menyiapkan niat sebelum belajar', image: photo('1542816417-0983c9c9ad53', 900) },
            { title: 'Masjidil Haram', caption: 'Mengingat tujuan membaca dengan tartil', image: photo('1564769625905-50e93615e769', 900) },
            { title: 'Bentuk geometris', caption: 'Bentuk geometris yang mengingatkan keteraturan', image: photo('1554188248-986adbb73be4', 900) },
          ] }),
          section('steps', 'langkah-tajwid', { style: 'compact', eyebrow: 'Cara belajar', title: 'Tiga langkah rutin 15 menit', body: '', items: [
            { title: 'Dengar contoh', body: 'Dengarkan bacaan ayat pendek dari qari yang jelas.' },
            { title: 'Tirukan perlahan', body: 'Ulangi satu hukum tajwid pada tiga kata yang sama.' },
            { title: 'Catat & ulangi', body: 'Tandai hukum yang belum lancar untuk diulang besok.' },
          ] }),
          section('quote', 'quote-tajwid', { quote: 'Belajar tajwid bukan untuk tergesa, melainkan agar setiap huruf sampai dengan tenang.', name: 'Tajwid Mudah', role: 'Catatan penyusun', tone: 'white' })),
        page('katalog', 'Katalog',
          section('catalog', 'katalog-tajwid', { title: 'Semua paket belajar', body: 'Cari jenis materi atau saring formatnya.', layout: 'grid', card: 'poster', columns: '3', search: true, sort: true, filters: true })),
        page('panduan', 'Panduan belajar',
          section('chapters', 'urutan-tajwid', { style: 'list', eyebrow: 'Urutan materi', title: 'Lima bagian yang dipelajari bertahap', body: '', items: [
            { title: 'Huruf hijaiyah & harakat', body: 'Mengulang pengenalan huruf dan tanda baca dasar.' },
            { title: 'Makhraj', body: 'Lima kelompok tempat keluar huruf beserta latihannya.' },
            { title: 'Sifat huruf', body: 'Sifat yang berlawanan dan cara membedakannya saat membaca.' },
            { title: 'Hukum nun sukun & mim sukun', body: 'Empat hukum utama dengan contoh dari ayat pendek.' },
            { title: 'Mad & waqaf', body: 'Panjang bacaan dan tanda berhenti yang sering ditemui.' },
          ] }),
          section('text', 'catatan-tajwid', { title: 'Belajar bertahap lebih mudah diingat', body: 'Panduan ini disusun untuk ditemani guru atau teman belajar. Setiap bab memiliki contoh ayat pendek, latihan membaca, dan lembar catatan untuk menandai bagian yang perlu diulang.\n\nWorkbook makhraj bisa dicetak ulang untuk pemakaian pribadi dan kelas kecil.', tone: 'white' }),
          section('contact', 'kontak-tajwid', { title: 'Tanya paket untuk kelas pengajian?', body: 'Untuk pemakaian kelompok kecil atau taman pendidikan, hubungi kami untuk lisensi kelas.' })),
        page('tanya-jawab', 'Tanya jawab',
          section('faq', 'faq-pemula-tajwid', { question: 'Apakah cocok untuk pemula?', answer: 'Cocok. Materi dimulai dari pengenalan huruf dan harakat sebelum masuk ke hukum tajwid.' }),
          section('faq', 'faq-format-tajwid', { question: 'Format apa yang saya terima?', answer: 'Panduan dikirim dalam PDF berwarna, workbook dalam PDF siap cetak A4, dan kartu hafalan dalam lembar A6.' }),
          section('faq', 'faq-audio-tajwid', { question: 'Apakah ada audio contoh?', answer: 'Setiap contoh bacaan disertai tautan audio pendek agar cara membacanya bisa didengar langsung.' })),
      ],
    };
  },
  demo(): ModularStorefront {
    const site = tajwidMudah.create({
      title: 'Belajar tajwid dengan runtut, satu hukum dalam satu waktu.',
      description: 'Panduan tajwid, kartu hafalan, dan workbook makhraj yang membantu pemula membaca dengan lebih tenang dan teratur.',
    });
    site.header.brand = 'Tajwid Mudah';
    site.footer = { title: 'Tajwid Mudah', body: 'Panduan tajwid, kartu hafalan, dan workbook makhraj.', links: true, email: '', buttonLabel: 'Lihat urutan materi', buttonLink: 'page:panduan' };
    return {
      slug: 'tajwid-mudah', name: 'Tajwid Mudah', config: { schemaVersion: 2, theme: { accent: 'violet' }, site },
      offers: [
        { slug: 'panduan-tajwid-dasar', name: 'Panduan Tajwid Dasar', description: 'Ebook panduan makhraj, sifat huruf, hukum nun, dan mad dengan contoh ayat pendek.', type: 'DIGITAL', priceIdr: 59000 },
        { slug: 'kartu-hafalan-hukum-tajwid', name: 'Kartu Hafalan Hukum Tajwid', description: 'Empat puluh kartu ringkas berisi hukum tajwid, contoh, dan cara membacanya.', type: 'DIGITAL', priceIdr: 39000 },
        { slug: 'workbook-makhraj-huruf', name: 'Workbook Makhraj Huruf', description: 'Lembar latihan makhraj dan sifat huruf dengan panduan garis serta catatan guru.', type: 'DIGITAL', priceIdr: 49000 },
      ],
    };
  },
};

const kelasMenulis: Template = {
  id: 'kelas-menulis',
  name: 'Kelas Menulis',
  tagline: 'Toko kelas menulis bergaya naskah: navy tinta, kertas krem, pena merah, dan artwork naskah & pena.',
  description: 'Hero dengan artwork naskah dan pena serta foto meja menulis, katalog kartu bergaris buku, daftar keterampilan, galeri meja menulis, langkah memulai cerita, serta kutipan miring beraksen pena merah. Pas untuk panduan cerpen, kerangka novel, dan buku kerja penyuntingan.',
  category: 'Kelas menulis & buku kerja',
  tags: ['Menulis', 'Cerpen', 'Novel'],
  palette: 'manuskrip',
  typeface: 'editorial',
  vibe: 'warm',
  create({ title, description }): StoreSite {
    return {
      template: 'kelas-menulis',
      appearance: { typeface: 'editorial', spacing: 'relaxed', palette: 'manuskrip', radius: 'sharp', motion: 'subtle' },
      announcement: { text: 'Kelas menulis cerpen batch Februari sudah dibuka.', tone: 'soft', buttonLabel: 'Lihat kelas', buttonLink: 'page:kelas' },
      header: { brand: '', style: 'text', links: true, sticky: false, buttonLabel: 'Ikut kelas', buttonLink: 'page:kelas' },
      footer: { title: '', body: 'Kelas menulis, buku kerja, dan panduan menyunting naskah untuk penulis pemula.', links: true, email: '', buttonLabel: '', buttonLink: '' },
      pages: [
        page('home', 'Beranda',
          section('hero', 'hero-menulis', { eyebrow: 'Kelas menulis kreatif', title, body: description, image: photo('1456324504439-367cee3b3c32', 1400), artwork: 'manuscript', layout: 'split', buttonLabel: 'Lihat kelas', buttonLink: 'page:kelas' }),
          section('catalog', 'kelas-beranda-menulis', { title: 'Kelas & buku kerja', body: 'Dari menulis cerpen pertama sampai merapikan naskah untuk dikirim ke penerbit.', layout: 'grid', card: 'cover', columns: '3', search: false }),
          section('chapters', 'materi-menulis', { style: 'split', eyebrow: 'Materi kelas', title: 'Empat keterampilan yang dilatih', body: '', items: [
            { title: 'Menemukan ide', body: 'Latihan mengubah pengalaman sehari-hari menjadi cerita.' },
            { title: 'Membangun tokoh', body: 'Keinginan, ketakutan, dan perubahan tokoh utama.' },
            { title: 'Menyusun adegan', body: 'Cara menulis adegan yang menggerakkan cerita.' },
            { title: 'Menyunting naskah', body: 'Memangkas kalimat dan merapikan alur sebelum dikirim.' },
          ] }),
          section('gallery', 'meja-menulis', { style: 'tiles', eyebrow: 'Di meja menulis', title: 'Ruang untuk mulai menulis', body: '', items: [
            { title: 'Buku catatan & pena', caption: 'Menulis draf pertama dengan tangan', image: photo('1517842645767-c639042777db', 900) },
            { title: 'Kopi & catatan', caption: 'Ritual pagi sebelum mulai menulis', image: photo('1506784983877-45594efa4cbe', 900) },
            { title: 'Menulis di kertas', caption: 'Latihan menulis tanpa distraksi', image: photo('1517971071642-34a2d3ecc9cd', 900) },
          ] }),
          section('steps', 'mulai-cerita', { style: 'compact', eyebrow: 'Ritual menulis', title: 'Tiga langkah memulai cerita', body: '', items: [
            { title: 'Tulis tanpa menyunting', body: 'Biarkan draf pertama mengalir selama 20 menit.' },
            { title: 'Baca ulang dengan lantang', body: 'Tandai kalimat yang terasa janggal saat dibaca.' },
            { title: 'Revisi satu hal', body: 'Fokus memperbaiki satu aspek saja setiap putaran revisi.' },
          ] }),
          section('quote', 'quote-menulis', { quote: 'Ide datang saat kamu mulai menulis, bukan saat kamu menunggu siap.', name: 'Kelas Menulis', role: 'Catatan pengajar', tone: 'white' })),
        page('kelas', 'Kelas',
          section('catalog', 'katalog-kelas-menulis', { title: 'Semua kelas & buku kerja', body: 'Cari topik atau saring jenis materinya.', layout: 'grid', card: 'poster', columns: '3', search: true, sort: true, filters: true })),
        page('materi', 'Kurikulum',
          section('steps', 'pekan-menulis', { style: 'timeline', eyebrow: 'Kurikulum', title: 'Empat pekan dari ide ke cerpen utuh', body: '', items: [
            { title: 'Pekan 1 · Ide & tokoh', body: 'Menemukan konflik yang cukup kecil untuk diceritakan utuh.' },
            { title: 'Pekan 2 · Struktur cerita', body: 'Menyusun awal, pergantian, dan akhir yang memuaskan.' },
            { title: 'Pekan 3 · Draf pertama', body: 'Menulis cerpen 1.500 kata dengan target harian 300 kata.' },
            { title: 'Pekan 4 · Revisi & berbagi', body: 'Menyunting naskah dan memberi masukan untuk karya teman.' },
          ] }),
          section('text', 'catatan-menulis', { title: 'Draf pertama boleh berantakan', body: 'Kelas ini tidak menuntut tulisan sempurna sejak awal. Yang dilatih adalah kebiasaan menulis rutin dan keberanian merevisi.\n\nSetiap pekan ada latihan singkat, contoh naskah yang dibedah, dan ruang diskusi kelompok kecil.', tone: 'white' }),
          section('contact', 'kontak-menulis', { title: 'Belum yakin mulai dari kelas mana?', body: 'Ceritakan pengalaman menulismu, kami bantu pilih kelas dan buku kerja yang paling pas.' })),
        page('tanya-jawab', 'Tanya jawab',
          section('faq', 'faq-pemula-menulis', { question: 'Apakah cocok untuk pemula?', answer: 'Cocok. Kelas dasar dimulai dari kebiasaan menulis 20 menit sehari dan latihan menemukan ide.' }),
          section('faq', 'faq-kelas-daring', { question: 'Bagaimana kelas berlangsung?', answer: 'Kelas berlangsung daring dalam kelompok kecil dengan video singkat, tugas mingguan, dan sesi umpan balik.' }),
          section('faq', 'faq-format-menulis', { question: 'Format apa yang saya terima?', answer: 'Setiap kelas menyertakan buku kerja PDF, lembar revisi, dan tautan rekaman sesi.' })),
      ],
    };
  },
  demo(): ModularStorefront {
    const site = kelasMenulis.create({
      title: 'Cerita pertamamu dimulai dari satu halaman yang ditulis hari ini.',
      description: 'Kelas menulis, buku kerja, dan panduan revisi yang membantu penulis pemula menyelesaikan cerpen atau novel pertamanya.',
    });
    site.header.brand = 'Kelas Menulis';
    site.footer = { title: 'Kelas Menulis', body: 'Kelas menulis dan buku kerja untuk penulis pemula.', links: true, email: '', buttonLabel: 'Lihat kurikulum', buttonLink: 'page:materi' };
    return {
      slug: 'kelas-menulis', name: 'Kelas Menulis', config: { schemaVersion: 2, theme: { accent: 'violet' }, site },
      offers: [
        { slug: 'panduan-menulis-cerpen', name: 'Panduan Menulis Cerpen 30 Hari', description: 'Ebook dan latihan harian untuk menyelesaikan cerpen pertama dari ide sampai revisi.', type: 'DIGITAL', priceIdr: 59000 },
        { slug: 'kerangka-novel-30-hari', name: 'Kerangka Novel 30 Hari', description: 'Buku kerja menyusun premis, tokoh, bab, dan target menulis harian selama sebulan.', type: 'DIGITAL', priceIdr: 49000 },
        { slug: 'buku-kerja-edit-naskah', name: 'Buku Kerja Edit Naskah', description: 'Daftar periksa penyuntingan alur, tokoh, kalimat, dan ejaan untuk naskah sendiri.', type: 'DIGITAL', priceIdr: 69000 },
      ],
    };
  },
};

const podcastKit: Template = {
  id: 'podcast-kit',
  name: 'Podcast Kit',
  tagline: 'Toko kit podcast bergaya studio siaran: magenta, sian, kuning stabilo, dan artwork mikrofon.',
  description: 'Hero dengan artwork mikrofon ON AIR dan foto mikrofon studio, katalog kartu berbingkai tinta, angka koleksi, daftar isi kit, strip galeri ruang rekam, serta kutipan gradien magenta. Pas untuk panduan memulai podcast, template cover, dan show notes Notion.',
  category: 'Kit peluncuran podcast',
  tags: ['Podcast', 'Show notes', 'Template'],
  palette: 'siaran',
  typeface: 'tech',
  vibe: 'bold',
  create({ title, description }): StoreSite {
    return {
      template: 'podcast-kit',
      appearance: { typeface: 'tech', spacing: 'compact', palette: 'siaran', radius: 'sharp', motion: 'full' },
      announcement: { text: 'Template peluncuran podcast season pertama sudah tersedia.', tone: 'accent', buttonLabel: 'Lihat paket', buttonLink: 'page:katalog' },
      header: { brand: '', style: 'mark', links: true, sticky: true, buttonLabel: 'Mulai siaran', buttonLink: 'page:katalog' },
      footer: { title: '', body: 'Panduan, template cover, dan show notes untuk memulai podcast pertamamu.', links: true, email: '', buttonLabel: '', buttonLink: '' },
      pages: [
        page('home', 'Beranda',
          section('hero', 'hero-podcast', { eyebrow: 'Kit peluncuran podcast', title, body: description, image: photo('1478737270239-2f02b77fc618', 1400), artwork: 'mic', layout: 'split', buttonLabel: 'Jelajahi paket', buttonLink: 'page:katalog' }),
          section('catalog', 'paket-beranda-podcast', { title: 'Paket terlaris', body: 'Panduan memulai podcast, template cover, dan lembar show notes siap pakai.', layout: 'grid', card: 'cover', columns: '3', search: false }),
          section('stats', 'angka-podcast', { tone: 'white', items: [
            { value: '12', label: 'Template episode' }, { value: '6', label: 'Halaman show notes' },
            { value: 'PDF · Notion', label: 'Format berkas' }, { value: '4,9/5', label: 'Rating kreator' },
          ] }),
          section('chapters', 'isi-kit-podcast', { style: 'cards', eyebrow: 'Isi kit', title: 'Empat bagian untuk mulai siaran', body: '', items: [
            { title: 'Panduan konsep', body: 'Menentukan tema, format episode, dan target pendengar.' },
            { title: 'Peralatan & rekaman', body: 'Pilihan mikrofon, posisi duduk, dan pengaturan rekaman jarak jauh.' },
            { title: 'Template cover', body: 'Sampul episode dan kartu promosi yang bisa diedit di Canva.' },
            { title: 'Show notes', body: 'Struktur catatan episode dengan ringkasan, tautan, dan cap waktu.' },
          ] }),
          section('gallery', 'ruang-rekam', { style: 'strip', eyebrow: 'Ruang rekam', title: 'Suasana di balik mikrofon', body: '', items: [
            { title: 'Pop filter', caption: 'Mengurangi suara ledakan pada huruf B dan P', image: photo('1589903308904-1010c2294adc', 900) },
            { title: 'Boom arm', caption: 'Posisi mikrofon yang nyaman untuk episode panjang', image: photo('1590602847861-f357a9332bbc', 900) },
            { title: 'Studio rumahan', caption: 'Sudut kamar yang bisa disulap jadi ruang rekam', image: photo('1598488035139-bdbb2231ce04', 900) },
          ] }),
          section('quote', 'quote-podcast', { quote: 'Podcast yang enak didengar dimulai dari persiapan yang membuat pembicaraan terasa santai.', name: 'Podcast Kit', role: 'Catatan produser', tone: 'blue' })),
        page('katalog', 'Katalog',
          section('catalog', 'katalog-podcast', { title: 'Semua kit podcast', body: 'Cari paket atau saring jenis template.', layout: 'grid', card: 'poster', columns: '3', search: true, sort: true, filters: true })),
        page('produksi', 'Panduan produksi',
          section('steps', 'tahap-produksi-podcast', { style: 'timeline', eyebrow: 'Alur produksi', title: 'Empat tahap memproduksi satu episode', body: '', items: [
            { title: 'Rencanakan episode', body: 'Tulis tiga poin utama dan pertanyaan pembuka untuk narasumber.' },
            { title: 'Rekam dengan tenang', body: 'Uji level suara, matikan notifikasi, dan rekam cadangan.' },
            { title: 'Sunting & rapikan', body: 'Potong jeda panjang, samakan volume, dan tambahkan musik pembuka.' },
            { title: 'Terbitkan & catat', body: 'Unggah episode, tulis show notes, dan bagikan potongan pendek.' },
          ] }),
          section('text', 'catatan-podcast', { title: 'Satu episode pertama cukup 15 menit', body: 'Jangan menunggu peralatan sempurna. Rekaman pertama yang selesai dan diterbitkan jauh lebih berharga daripada sepuluh rencana yang belum direkam.\n\nGunakan ponsel dengan mikrofon eksternal sederhana, ruang beralas karpet, dan template show notes agar prosesnya terasa ringan.', tone: 'white' }),
          section('contact', 'kontak-podcast', { title: 'Butuh bantuan konsep podcast?', body: 'Ceritakan tema dan format yang kamu bayangkan, kami bantu pilih paket dan template yang paling pas.' })),
        page('tanya-jawab', 'Tanya jawab',
          section('faq', 'faq-pemula-podcast', { question: 'Apakah cocok untuk podcast solo?', answer: 'Cocok. Template show notes dan panduan rekaman mencakup format solo, wawancara, maupun dua pembawa acara.' }),
          section('faq', 'faq-aplikasi-podcast', { question: 'Aplikasi apa yang dibutuhkan?', answer: 'Panduan memakai aplikasi gratis untuk rekaman dan penyuntingan. Template cover tersedia untuk Canva, show notes untuk Notion dan Google Docs.' }),
          section('faq', 'faq-lisensi-podcast', { question: 'Boleh dipakai untuk podcast klien?', answer: 'Satu pembelian berlaku untuk satu podcast. Untuk memproduksi beberapa podcast klien, tersedia lisensi studio lewat halaman kontak.' })),
      ],
    };
  },
  demo(): ModularStorefront {
    const site = podcastKit.create({
      title: 'Podcast pertamamu bisa mulai tayang akhir pekan ini.',
      description: 'Kit peluncuran podcast berisi panduan konsep, template cover, dan show notes siap pakai untuk kreator yang baru memulai.',
    });
    site.header.brand = 'Podcast Kit';
    site.footer = { title: 'Podcast Kit', body: 'Panduan, template cover, dan show notes untuk podcast pertamamu.', links: true, email: '', buttonLabel: 'Baca panduan produksi', buttonLink: 'page:produksi' };
    return {
      slug: 'podcast-kit', name: 'Podcast Kit', config: { schemaVersion: 2, theme: { accent: 'violet' }, site },
      offers: [
        { slug: 'panduan-memulai-podcast', name: 'Panduan Memulai Podcast', description: 'Ebook konsep, peralatan, rekaman jarak jauh, dan distribusi episode pertama.', type: 'DIGITAL', priceIdr: 69000 },
        { slug: 'template-cover-podcast', name: 'Template Cover Podcast Canva', description: 'Dua belas template sampul episode dan kartu promosi yang bisa diedit di Canva.', type: 'DIGITAL', priceIdr: 39000 },
        { slug: 'paket-show-notes-notion', name: 'Paket Show Notes Notion', description: 'Template show notes, perencanaan episode, dan kalender rilis dalam Notion dan Google Docs.', type: 'DIGITAL', priceIdr: 49000 },
      ],
    };
  },
};

const kartuUcapan: Template = {
  id: 'kartu-ucapan',
  name: 'Kartu Ucapan',
  tagline: 'Toko kartu ucapan digital bergaya pesta: teal, koral, marigold, dan artwork amplop berseru.',
  description: 'Hero dengan artwork amplop kartu dan foto konfeti, katalog kartu poster berbingkai warna, keunggulan kartu digital, langkah mengirim, galeri balon dan kado, serta kutipan berlatar teal. Pas untuk kartu ulang tahun, kartu Lebaran, dan baby shower.',
  category: 'Kartu ucapan digital',
  tags: ['Kartu ucapan', 'Ulang tahun', 'Lebaran'],
  palette: 'kartu',
  typeface: 'soft',
  vibe: 'warm',
  create({ title, description }): StoreSite {
    return {
      template: 'kartu-ucapan',
      appearance: { typeface: 'soft', spacing: 'relaxed', palette: 'kartu', radius: 'round', motion: 'full' },
      announcement: { text: 'Koleksi kartu Lebaran 2027 sudah bisa dikustomisasi dan dibagikan.', tone: 'accent', buttonLabel: 'Lihat koleksi', buttonLink: 'page:koleksi' },
      header: { brand: '', style: 'mark', links: true, sticky: false, buttonLabel: 'Lihat koleksi', buttonLink: 'page:koleksi' },
      footer: { title: '', body: 'Kartu ucapan digital siap edit untuk ulang tahun, Lebaran, dan momen spesial.', links: true, email: '', buttonLabel: '', buttonLink: '' },
      pages: [
        page('home', 'Beranda',
          section('hero', 'hero-kartu', { eyebrow: 'Kartu ucapan digital', title, body: description, image: photo('1513151233558-d860c5398176', 1400), artwork: 'envelope', layout: 'split', buttonLabel: 'Pilih kartu', buttonLink: 'page:koleksi' }),
          section('catalog', 'kartu-beranda', { title: 'Kartu paling banyak dikirim', body: 'Desain kartu ucapan siap edit untuk ulang tahun, Lebaran, pernikahan, dan baby shower.', layout: 'grid', card: 'poster', columns: '3', search: false }),
          section('perks', 'kenapa-kartu-digital', { style: 'cards', columns: '3', eyebrow: 'Kenapa kartu digital', title: 'Cara baru mengirim ucapan', body: '', items: [
            { title: 'Terkirim seketika', body: 'Bagikan lewat tautan atau kode QR tanpa menunggu kurir.' },
            { title: 'Bisa disesuaikan', body: 'Ganti nama, foto, dan pesan sesuai penerima.' },
            { title: 'Ramah lingkungan', body: 'Tidak ada kertas atau kemasan yang terbuang.' },
          ] }),
          section('steps', 'cara-kirim-kartu', { style: 'compact', eyebrow: 'Cara kirim', title: 'Tiga langkah mengirim kartu', body: '', items: [
            { title: 'Pilih desain', body: 'Tentukan tema yang paling dekat dengan momennya.' },
            { title: 'Ganti nama & pesan', body: 'Sunting teks dan tambahkan foto melalui tautan editor.' },
            { title: 'Bagikan tautan', body: 'Kirim lewat chat, email, atau tempel kode QR di kado.' },
          ] }),
          section('gallery', 'momen-kartu', { style: 'tiles', eyebrow: 'Momen', title: 'Warna untuk setiap perayaan', body: '', items: [
            { title: 'Balon warna', caption: 'Ulang tahun penuh warna dan kejutan', image: photo('1530103862676-de8c9debad1d', 900) },
            { title: 'Kado & pita emas', caption: 'Ucapan yang datang bersama kejutan kecil', image: photo('1549465220-1a8b9238cd48', 900) },
            { title: 'Kotak kado merah muda', caption: 'Untuk pernikahan, baby shower, dan hari istimewa', image: photo('1513201099705-a9746e1e201f', 900) },
          ] }),
          section('quote', 'quote-kartu', { quote: 'Kartu yang dikirim tepat waktu menyimpan niat yang tidak sempat diucapkan.', name: 'Kartu Ucapan', role: 'Catatan perancang', tone: 'blue' })),
        page('koleksi', 'Koleksi',
          section('catalog', 'katalog-kartu', { title: 'Semua kartu ucapan', body: 'Cari tema atau saring jenis acaranya.', layout: 'grid', card: 'cover', columns: '3', search: true, sort: true, filters: true })),
        page('fitur', 'Fitur',
          section('chapters', 'cara-kerja-kartu', { style: 'split', eyebrow: 'Cara kerja', title: 'Empat langkah dari pilih desain sampai terkirim', body: '', items: [
            { title: 'Pilih desain', body: 'Tentukan tema dan warna yang paling sesuai momen.' },
            { title: 'Kirim detail', body: 'Isi nama penerima, pesan, dan foto yang ingin ditampilkan.' },
            { title: 'Kami sesuaikan', body: 'Tim menyiapkan tautan kartu dan memeriksa tampilan di ponsel.' },
            { title: 'Bagikan', body: 'Kirim tautan atau kode QR sebelum hari perayaannya.' },
          ] }),
          section('text', 'catatan-fitur-kartu', { title: 'Bisa diedit sendiri setelah kartu jadi', body: 'Setelah kartu aktif, kamu mendapat halaman pengelola untuk mengganti teks, foto, musik latar, dan urutan ucapan. Tautan kartu aktif selama 90 hari dan bisa diperpanjang mulai Rp 10.000.\n\nKartu juga bisa ditampilkan lewat kode QR yang ditaruh di kado fisik.', tone: 'white' }),
          section('contact', 'kontak-kartu', { title: 'Ingin desain khusus untuk acara besar?', body: 'Ceritakan tema acara dan jumlah kartu, kami bantu buatkan penawaran desain khusus.' })),
        page('tanya-jawab', 'Tanya jawab',
          section('faq', 'faq-kartu-aktif', { question: 'Berapa lama tautan kartu aktif?', answer: 'Tautan kartu aktif selama 90 hari setelah tanggal acara dan bisa diperpanjang dengan biaya kecil.' }),
          section('faq', 'faq-kartu-edit', { question: 'Apakah bisa mengedit pesan?', answer: 'Bisa. Setelah kartu aktif, kamu dapat mengganti teks, foto, dan musik latar kapan saja melalui halaman pengelola.' }),
          section('faq', 'faq-kartu-cetak', { question: 'Bisakah dicetak juga?', answer: 'Setiap paket menyertakan berkas PDF siap cetak untuk kartu fisik, di samping versi digital yang bisa dibagikan.' })),
      ],
    };
  },
  demo(): ModularStorefront {
    const site = kartuUcapan.create({
      title: 'Ucapan yang datang tepat waktu, dengan cara yang berkesan.',
      description: 'Kartu ucapan digital siap edit untuk ulang tahun, Lebaran, pernikahan, dan baby shower yang bisa dibagikan lewat satu tautan.',
    });
    site.header.brand = 'Kartu Ucapan';
    site.footer = { title: 'Kartu Ucapan', body: 'Kartu ucapan digital siap edit untuk setiap momen.', links: true, email: '', buttonLabel: 'Lihat fitur kartu', buttonLink: 'page:fitur' };
    return {
      slug: 'kartu-ucapan', name: 'Kartu Ucapan', config: { schemaVersion: 2, theme: { accent: 'violet' }, site },
      offers: [
        { slug: 'kartu-ucapan-ulang-tahun', name: 'Kartu Ucapan Ulang Tahun Interaktif', description: 'Template kartu ulang tahun dengan animasi konfeti, foto, dan pesan yang bisa diedit.', type: 'DIGITAL', priceIdr: 35000 },
        { slug: 'kartu-lebaran-digital', name: 'Kartu Lebaran Digital', description: 'Lima desain kartu Lebaran bernuansa hangat dengan ucapan yang bisa dipersonalisasi.', type: 'DIGITAL', priceIdr: 29000 },
        { slug: 'paket-kartu-baby-shower', name: 'Paket Kartu Baby Shower & Kelahiran', description: 'Kartu baby shower dan kartu kelahiran dengan bingkai foto dan catatan orang tua.', type: 'DIGITAL', priceIdr: 49000 },
      ],
    };
  },
};

const kelasKarier: Template = {
  id: 'kelas-karier',
  name: 'Kelas Karier',
  tagline: 'Toko kelas karier bergaya papan tangga: navy, amber, koral, dan artwork tangga karier.',
  description: 'Hero dengan artwork tangga naik dan foto wawancara kerja, katalog kartu poster bergaris atas amber, angka kelas, daftar langkah karier, persiapan interview, serta kutipan kuning beraksen navy. Pas untuk panduan interview, peta karier 3 tahun, dan kelas negosiasi gaji.',
  category: 'Kelas karier & persiapan kerja',
  tags: ['Karier', 'Interview', 'Negosiasi'],
  palette: 'karier',
  typeface: 'modern',
  vibe: 'cool',
  create({ title, description }): StoreSite {
    return {
      template: 'kelas-karier',
      appearance: { typeface: 'modern', spacing: 'relaxed', palette: 'karier', radius: 'soft', motion: 'subtle' },
      announcement: { text: 'Kelas negosiasi gaji edisi 2027 dibuka dengan studi kasus baru.', tone: 'soft', buttonLabel: 'Lihat kelas', buttonLink: 'page:kelas' },
      header: { brand: '', style: 'text', links: true, sticky: true, buttonLabel: 'Lihat kelas', buttonLink: 'page:kelas' },
      footer: { title: '', body: 'Kelas karier, panduan interview, dan template perencanaan untuk profesional muda.', links: true, email: '', buttonLabel: '', buttonLink: '' },
      pages: [
        page('home', 'Beranda',
          section('hero', 'hero-karier', { eyebrow: 'Kelas karier & persiapan kerja', title, body: description, image: photo('1551836022-d5d88e9218df', 1400), artwork: 'ladder', layout: 'split', buttonLabel: 'Lihat kelas', buttonLink: 'page:kelas' }),
          section('catalog', 'kelas-beranda-karier', { title: 'Kelas & panduan karier', body: 'Panduan interview, peta karier, dan kelas negosiasi untuk profesional muda.', layout: 'grid', card: 'poster', columns: '3', search: false }),
          section('stats', 'angka-karier', { tone: 'blue', items: [
            { value: '3 tahun', label: 'Peta karier' }, { value: '14', label: 'Template interview' },
            { value: '4,8/5', label: 'Rating peserta' }, { value: '6 jam', label: 'Kelas rekaman' },
          ] }),
          section('chapters', 'langkah-karier', { style: 'split', eyebrow: 'Isi kelas', title: 'Empat langkah merancang karier', body: '', items: [
            { title: 'Memetakan kekuatan', body: 'Mengenali keterampilan yang paling kamu nikmati dan kuasai.' },
            { title: 'Menentukan target', body: 'Memilih peran dan industri yang sesuai dalam 12 bulan ke depan.' },
            { title: 'Menyiapkan bukti', body: 'Menyusun portofolio cerita hasil kerja yang relevan.' },
            { title: 'Bernegosiasi', body: 'Membuka percakapan gaji dengan data dan bahasa yang jelas.' },
          ] }),
          section('steps', 'persiapan-interview', { style: 'compact', eyebrow: 'Sebelum interview', title: 'Tiga persiapan wajib', body: '', items: [
            { title: 'Pelajari perannya', body: 'Pahami tugas harian dan ukuran keberhasilan posisi yang dilamar.' },
            { title: 'Siapkan tiga cerita', body: 'Gunakan format situasi, tindakan, dan hasil untuk cerita pengalaman.' },
            { title: 'Latih pertanyaan gaji', body: 'Siapkan kisaran angka dan alasan yang bisa dijelaskan dengan tenang.' },
          ] }),
          section('quote', 'quote-karier', { quote: 'Karier yang jelas dimulai dari keputusan kecil yang diambil dengan sadar.', name: 'Kelas Karier', role: 'Catatan mentor', tone: 'lime' })),
        page('kelas', 'Kelas',
          section('catalog', 'katalog-kelas-karier', { title: 'Semua kelas & panduan', body: 'Cari topik atau saring jenis materinya.', layout: 'grid', card: 'cover', columns: '3', search: true, sort: true, filters: true })),
        page('interview', 'Panduan interview',
          section('chapters', 'jawaban-interview', { style: 'list', eyebrow: 'Pertanyaan umum', title: 'Empat pertanyaan yang paling sering muncul', body: '', items: [
            { title: 'Ceritakan tentang diri Anda', body: 'Rangkum posisi saat ini, kekuatan utama, dan alasan tertarik pada peran.' },
            { title: 'Mengapa ingin pindah?', body: 'Fokus pada hal yang ingin dicari, bukan kritik terhadap tempat lama.' },
            { title: 'Ceritakan tantangan terbesar', body: 'Pilih satu contoh nyata dan jelaskan langkah yang kamu ambil.' },
            { title: 'Berapa ekspektasi gaji?', body: 'Sampaikan kisaran berdasarkan riset dan ruang negosiasi yang wajar.' },
          ] }),
          section('text', 'catatan-interview-karier', { title: 'Interview adalah percakapan dua arah', body: 'Selain menjawab dengan baik, perhatikan juga apakah lingkungan kerja dan cara tim berkomunikasi terasa cocok untukmu. Siapkan tiga pertanyaan tentang peran, tim, dan target enam bulan pertama.\n\nSetelah interview, catat pertanyaan yang paling sulit dijawab agar bisa diperbaiki di kesempatan berikutnya.', tone: 'white' }),
          section('contact', 'kontak-karier', { title: 'Butuh latihan interview langsung?', body: 'Ceritakan posisi yang kamu incar, kami bantu pilih kelas dan sesi latihan yang paling pas.' })),
        page('tanya-jawab', 'Tanya jawab',
          section('faq', 'faq-pemula-karier', { question: 'Apakah cocok untuk fresh graduate?', answer: 'Cocok. Ada bagian khusus untuk lulusan baru yang belum memiliki pengalaman kerja formal.' }),
          section('faq', 'faq-kelas-karier-daring', { question: 'Bagaimana kelas berlangsung?', answer: 'Kelas berupa rekaman video singkat, buku kerja, dan sesi tanya jawab daring dua kali sebulan.' }),
          section('faq', 'faq-akses-karier', { question: 'Berapa lama akses kelas?', answer: 'Akses materi dan pembaruan kelas tersedia tanpa batas waktu untuk pembeli yang sama.' })),
      ],
    };
  },
  demo(): ModularStorefront {
    const site = kelasKarier.create({
      title: 'Karier yang lebih jelas dimulai dari langkah kecil yang terencana.',
      description: 'Kelas karier, panduan interview, dan template perencanaan yang membantu profesional muda menentukan arah dan bernegosiasi dengan percaya diri.',
    });
    site.header.brand = 'Kelas Karier';
    site.footer = { title: 'Kelas Karier', body: 'Kelas karier dan panduan interview untuk profesional muda.', links: true, email: '', buttonLabel: 'Baca panduan interview', buttonLink: 'page:interview' };
    return {
      slug: 'kelas-karier', name: 'Kelas Karier', config: { schemaVersion: 2, theme: { accent: 'violet' }, site },
      offers: [
        { slug: 'panduan-interview-kerja', name: 'Panduan Interview Kerja', description: 'Ebook persiapan interview dengan bank pertanyaan, contoh jawaban, dan lembar latihan.', type: 'DIGITAL', priceIdr: 59000 },
        { slug: 'template-peta-karier-3-tahun', name: 'Template Peta Karier 3 Tahun', description: 'Buku kerja perencanaan karier berisi peta keterampilan, target peran, dan evaluasi tiap kuartal.', type: 'DIGITAL', priceIdr: 49000 },
        { slug: 'kelas-negosiasi-gaji', name: 'Kelas Negosiasi Gaji', description: 'Kelas video dan simulasi menyiapkan angka, alasan, dan percakapan tawaran kerja.', type: 'DIGITAL', priceIdr: 89000 },
      ],
    };
  },
};

const suratRapi: Template = {
  id: 'surat-rapi',
  name: 'Surat Rapi',
  tagline: 'Toko template surat bergaya arsip kantor: manila, biru tinta, stempel merah, dan artwork dokumen.',
  description: 'Hero dengan artwork dokumen dan stempel serta foto penandatanganan, katalog kartu berkepala biru, angka template, daftar kategori, langkah membuat surat, serta kutipan kuning berbingkai tinta. Pas untuk surat resmi, invoice, kwitansi, dan surat lamaran.',
  category: 'Template surat & dokumen kantor',
  tags: ['Surat resmi', 'Invoice', 'Administrasi'],
  palette: 'kantor',
  typeface: 'modern',
  vibe: 'cool',
  create({ title, description }): StoreSite {
    return {
      template: 'surat-rapi',
      appearance: { typeface: 'modern', spacing: 'compact', palette: 'kantor', radius: 'sharp', motion: 'subtle' },
      announcement: { text: 'Paket surat resmi edisi 2027 sudah lolos revisi tata bahasa.', tone: 'soft', buttonLabel: 'Lihat paket', buttonLink: 'page:katalog' },
      header: { brand: '', style: 'text', links: true, sticky: false, buttonLabel: 'Lihat paket', buttonLink: 'page:katalog' },
      footer: { title: '', body: 'Template surat resmi, invoice, dan dokumen administrasi yang siap edit.', links: true, email: '', buttonLabel: '', buttonLink: '' },
      pages: [
        page('home', 'Beranda',
          section('hero', 'hero-surat', { eyebrow: 'Template surat & dokumen kantor', title, body: description, image: photo('1450101499163-c8848c66ca85', 1400), artwork: 'stamp', layout: 'split', buttonLabel: 'Jelajahi template', buttonLink: 'page:katalog' }),
          section('catalog', 'dokumen-beranda-surat', { title: 'Dokumen terlaris', body: 'Template surat resmi, invoice, kwitansi, dan lampiran administrasi siap edit.', layout: 'grid', card: 'cover', columns: '3', search: false }),
          section('stats', 'angka-surat', { tone: 'blue', items: [
            { value: '60+', label: 'Template dokumen' }, { value: 'DOCX · PDF', label: 'Format berkas' },
            { value: '1 klik', label: 'Ganti kop surat' }, { value: '2027', label: 'Edisi diperbarui' },
          ] }),
          section('chapters', 'kategori-surat', { style: 'cards', eyebrow: 'Kategori dokumen', title: 'Empat kelompok template', body: '', items: [
            { title: 'Surat resmi', body: 'Surat undangan, pemberitahuan, permohonan, dan kuasa.' },
            { title: 'Keuangan', body: 'Invoice, kwitansi, faktur, dan tanda terima dengan nomor otomatis.' },
            { title: 'Karier', body: 'Surat lamaran, pengunduran diri, dan surat referensi kerja.' },
            { title: 'Internal kantor', body: 'Memo, notulen rapat, dan lembar disposisi.' },
          ] }),
          section('steps', 'langkah-surat', { style: 'compact', eyebrow: 'Cara pakai', title: 'Tiga langkah membuat surat rapi', body: '', items: [
            { title: 'Pilih template', body: 'Unduh berkas DOCX atau buka salinan Google Docs.' },
            { title: 'Ganti kop & data', body: 'Sunting nama instansi, alamat, nomor surat, dan tujuan.' },
            { title: 'Ekspor PDF', body: 'Periksa ejaan lalu simpan sebagai PDF sebelum dikirim.' },
          ] }),
          section('quote', 'quote-surat', { quote: 'Dokumen yang rapi tidak membuatmu terlihat sibuk, tetapi membuat orang lain mudah bekerja denganmu.', name: 'Surat Rapi', role: 'Catatan penyusun', tone: 'lime' })),
        page('katalog', 'Katalog',
          section('catalog', 'katalog-surat', { title: 'Semua template dokumen', body: 'Cari nama dokumen atau saring jenisnya.', layout: 'grid', card: 'cover', columns: '3', search: true, sort: true, filters: true })),
        page('format', 'Panduan format',
          section('chapters', 'bagian-surat', { style: 'list', eyebrow: 'Struktur surat', title: 'Empat bagian surat resmi', body: '', items: [
            { title: 'Kepala surat', body: 'Nama instansi, logo, alamat, dan kontak resmi.' },
            { title: 'Nomor & tanggal', body: 'Nomor surat, lampiran, perihal, dan tempat tanggal.' },
            { title: 'Isi surat', body: 'Paragraf pembuka, inti, dan penutup yang ringkas.' },
            { title: 'Tanda tangan', body: 'Nama jabatan, tanda tangan, dan cap instansi.' },
          ] }),
          section('text', 'catatan-format-surat', { title: 'Gunakan bahasa yang jelas dan sopan', body: 'Surat resmi yang baik langsung menyampaikan maksud pada paragraf pertama. Hindari kalimat berputar dan gunakan sapaan yang sesuai penerima.\n\nTemplate ini memakai gaya huruf standar dinas, margin aman cetak, dan penomoran otomatis untuk invoice serta kwitansi.', tone: 'white' }),
          section('contact', 'kontak-surat', { title: 'Butuh format khusus instansi?', body: 'Kirim contoh kop surat dan kebutuhanmu, kami bantu sesuaikan template untuk instansi atau usahamu.' })),
        page('bantuan', 'Bantuan',
          section('faq', 'faq-aplikasi-surat', { question: 'Aplikasi apa yang dibutuhkan?', answer: 'Template bisa dibuka dengan Microsoft Word, Google Docs, atau LibreOffice Writer.' }),
          section('faq', 'faq-edit-kop', { question: 'Apakah kop surat bisa diganti?', answer: 'Bisa. Setiap template memakai bagian kop yang terpisah sehingga cukup mengganti logo, nama, dan alamat instansi.' }),
          section('faq', 'faq-pembaruan-surat', { question: 'Apakah template diperbarui?', answer: 'Perbaikan format dan tambahan dokumen untuk paket yang sama dikirim tanpa biaya tambahan.' })),
      ],
    };
  },
  demo(): ModularStorefront {
    const site = suratRapi.create({
      title: 'Dokumen kantor rapi dalam hitungan menit, tanpa salah format.',
      description: 'Template surat resmi, invoice, kwitansi, dan dokumen administrasi yang siap edit untuk usaha kecil maupun pekerja kantoran.',
    });
    site.header.brand = 'Surat Rapi';
    site.footer = { title: 'Surat Rapi', body: 'Template surat dan dokumen kantor yang siap edit.', links: true, email: '', buttonLabel: 'Baca panduan format', buttonLink: 'page:format' };
    return {
      slug: 'surat-rapi', name: 'Surat Rapi', config: { schemaVersion: 2, theme: { accent: 'violet' }, site },
      offers: [
        { slug: 'paket-surat-resmi-perusahaan', name: 'Paket Surat Resmi Perusahaan', description: 'Dua puluh lima template surat resmi, memo, dan undangan dengan kop yang mudah diganti.', type: 'DIGITAL', priceIdr: 69000 },
        { slug: 'template-invoice-dan-kwitansi', name: 'Template Invoice & Kwitansi', description: 'Dua belas template invoice, kwitansi, dan faktur dengan penomoran otomatis di Sheets dan Excel.', type: 'DIGITAL', priceIdr: 49000 },
        { slug: 'surat-lamaran-dan-portofolio', name: 'Paket Surat Lamaran & Referensi', description: 'Sepuluh template surat lamaran, pengunduran diri, dan surat referensi kerja.', type: 'DIGITAL', priceIdr: 39000 },
      ],
    };
  },
};

const benangRajut: Template = {
  id: 'benang-rajut',
  name: 'Benang Rajut',
  tagline: 'Toko pola rajut bergaya meja kerja hangat: rust, mustard, sage, dan artwork bola benang.',
  description: 'Hero dengan artwork bola benang dan hakpen serta foto benang warna, katalog kartu bergaris putus-putus, keunggulan pemula, langkah mulai merajut, galeri karya rajutan, serta kutipan bernuansa krem lembut. Pas untuk pola amigurumi, panduan rajut pemula, dan paket pola gantungan kunci.',
  category: 'Pola rajut & amigurumi',
  tags: ['Rajut', 'Amigurumi', 'Pola'],
  palette: 'rajut',
  typeface: 'soft',
  vibe: 'warm',
  create({ title, description }): StoreSite {
    return {
      template: 'benang-rajut',
      appearance: { typeface: 'soft', spacing: 'relaxed', palette: 'rajut', radius: 'round', motion: 'full' },
      announcement: { text: 'Pola amigurumi edisi akhir tahun sudah dilengkapi video tutorial.', tone: 'soft', buttonLabel: 'Lihat pola', buttonLink: 'page:katalog' },
      header: { brand: '', style: 'mark', links: true, sticky: false, buttonLabel: 'Lihat pola', buttonLink: 'page:katalog' },
      footer: { title: '', body: 'Pola rajut, amigurumi, dan panduan merajut untuk pemula di rumah.', links: true, email: '', buttonLabel: '', buttonLink: '' },
      pages: [
        page('home', 'Beranda',
          section('hero', 'hero-rajut', { eyebrow: 'Pola rajut & amigurumi', title, body: description, image: photo('1595341595379-cf1cb694ea1f', 1400), artwork: 'yarn', layout: 'split', buttonLabel: 'Jelajahi pola', buttonLink: 'page:katalog' }),
          section('catalog', 'pola-beranda-rajut', { title: 'Pola terbaru', body: 'Pola rajut, amigurumi, dan gantungan kunci dengan istilah yang mudah diikuti pemula.', layout: 'grid', card: 'cover', columns: '3', search: false }),
          section('perks', 'kenapa-rajut', { style: 'cards', columns: '3', eyebrow: 'Kenapa mudah diikuti', title: 'Rajut tanpa bingung membaca pola', body: '', items: [
            { title: 'Istilah dijelaskan', body: 'Setiap singkatan rajutan diberi arti dan contoh langkah.' },
            { title: 'Video tiap bagian', body: 'Klip pendek untuk simpul dasar dan teknik yang sering terlewat.' },
            { title: 'Level jelas', body: 'Label pemula, menengah, dan lanjut di setiap pola.' },
          ] }),
          section('steps', 'mulai-merajut', { style: 'compact', eyebrow: 'Mulai merajut', title: 'Tiga langkah pertama', body: '', items: [
            { title: 'Pilih benang & hakpen', body: 'Mulai dari benang kapas sedang dan hakpen nomor 4.' },
            { title: 'Latih simpul dasar', body: 'Ulangi chain, single crochet, dan magic ring sampai nyaman.' },
            { title: 'Kerjakan pola kecil', body: 'Pilih proyek 30 menit seperti gantungan kunci sebelum amigurumi.' },
          ] }),
          section('gallery', 'karya-rajut', { style: 'tiles', eyebrow: 'Hasil karya', title: 'Warna-warna dari meja rajut', body: '', items: [
            { title: 'Bola benang & jarum', caption: 'Memilih warna sebelum mulai proyek', image: photo('1468927201227-35e86293a0c8', 900) },
            { title: 'Merajut dengan tangan', caption: 'Menjaga ketegangan benang tetap nyaman', image: photo('1562469162-c17fc5155156', 900) },
            { title: 'Bunga rajutan biru', caption: 'Detail kecil untuk bros dan gantungan kunci', image: photo('1700171518313-5dd219beaaa6', 900) },
          ] }),
          section('quote', 'quote-rajut', { quote: 'Setiap simpul yang kamu rajut menyimpan waktu yang kamu pilih untuk tenang.', name: 'Benang Rajut', role: 'Catatan perajut', tone: 'white' })),
        page('katalog', 'Katalog',
          section('catalog', 'katalog-rajut', { title: 'Semua pola rajutan', body: 'Cari jenis proyek atau saring tingkat kesulitannya.', layout: 'grid', card: 'poster', columns: '3', search: true, sort: true, filters: true })),
        page('dasar', 'Dasar merajut',
          section('chapters', 'istilah-rajut', { style: 'split', eyebrow: 'Istilah dasar', title: 'Empat hal yang perlu dikenali lebih dulu', body: '', items: [
            { title: 'Chain & slip stitch', body: 'Rangkaian awal dan cara menyambung lingkaran.' },
            { title: 'Single crochet', body: 'Simpul dasar yang menjadi pondasi sebagian besar pola.' },
            { title: 'Magic ring', body: 'Cara memulai amigurumi agar bagian tengah rapat.' },
            { title: 'Increase & decrease', body: 'Menambah dan mengurangi jumlah simpul untuk membentuk.' },
          ] }),
          section('text', 'catatan-rajut', { title: 'Ketegangan benang lebih penting dari kecepatan', body: 'Di awal berlatih, hasil rajutan bisa terasa terlalu kencang atau longgar. Itu wajar. Pilih satu hakpen dan benang, lalu latih sepuluh baris sampai ukuran simpul konsisten.\n\nSetiap pola sudah dilengkapi catatan ketegangan dan ukuran jadi agar hasilmu mendekati contoh.', tone: 'white' }),
          section('contact', 'kontak-rajut', { title: 'Pola tidak keluar seperti contoh?', body: 'Ceritakan benang dan hakpen yang dipakai, kami bantu cek ketegangan dan langkah polanya.' })),
        page('tanya-jawab', 'Tanya jawab',
          section('faq', 'faq-pemula-rajut', { question: 'Apakah cocok untuk pemula total?', answer: 'Cocok. Pilih pola berlabel pemula yang hanya memakai tiga simpul dasar dan disertai video.' }),
          section('faq', 'faq-format-rajut', { question: 'Format apa yang saya terima?', answer: 'Setiap pola dikirim dalam PDF dengan diagram simbol, penjelasan tertulis, dan tautan video langkah.' }),
          section('faq', 'faq-lisensi-rajut', { question: 'Boleh menjual hasil rajutan?', answer: 'Boleh. Kamu boleh menjual hasil karya dari pola ini, tetapi tidak boleh menjual ulang atau membagikan berkas polanya.' })),
      ],
    };
  },
  demo(): ModularStorefront {
    const site = benangRajut.create({
      title: 'Rajutan hangat yang tumbuh dari satu simpul sederhana.',
      description: 'Pola amigurumi, panduan rajut pemula, dan paket gantungan kunci dengan diagram serta video yang mudah diikuti.',
    });
    site.header.brand = 'Benang Rajut';
    site.footer = { title: 'Benang Rajut', body: 'Pola rajut, amigurumi, dan panduan untuk perajut pemula.', links: true, email: '', buttonLabel: 'Pelajari istilah dasar', buttonLink: 'page:dasar' };
    return {
      slug: 'benang-rajut', name: 'Benang Rajut', config: { schemaVersion: 2, theme: { accent: 'violet' }, site },
      offers: [
        { slug: 'pola-amigurumi-hewan-lucu', name: 'Pola Amigurumi Hewan Lucu', description: 'Enam pola amigurumi pemula: kucing, beruang, kelinci, dan tiga hewan kecil lainnya.', type: 'DIGITAL', priceIdr: 49000 },
        { slug: 'panduan-rajut-pemula', name: 'Panduan Rajut untuk Pemula', description: 'Ebook simpul dasar, membaca diagram, memilih benang, dan merawat hasil rajutan.', type: 'DIGITAL', priceIdr: 39000 },
        { slug: 'paket-pola-gantungan-kunci', name: 'Paket Pola Gantungan Kunci', description: 'Sepuluh pola gantungan kunci cepat selesai untuk latihan dan hadiah kecil.', type: 'DIGITAL', priceIdr: 35000 },
      ],
    };
  },
};

const riasWajah: Template = {
  id: 'rias-wajah',
  name: 'Rias Wajah',
  tagline: 'Toko kelas makeup bergaya majalah mode: hitam tegas, fuchsia, kuning muda, dan artwork lipstik.',
  description: 'Hero dengan artwork lipstik dan palet serta foto peralatan makeup, katalog kartu poster berbingkai hitam, daftar kelas, langkah urutan makeup, strip galeri meja rias, serta kutipan fuchsia berhuruf tebal. Pas untuk kelas makeup harian, panduan contour, dan workbook skema warna.',
  category: 'Kelas makeup & panduan warna',
  tags: ['Makeup', 'Kelas', 'Workbook'],
  palette: 'glam',
  typeface: 'heavy',
  vibe: 'bold',
  create({ title, description }): StoreSite {
    return {
      template: 'rias-wajah',
      appearance: { typeface: 'heavy', spacing: 'compact', palette: 'glam', radius: 'sharp', motion: 'full' },
      announcement: { text: 'Kelas makeup harian batch baru dibuka dengan kit panduan warna kulit.', tone: 'accent', buttonLabel: 'Lihat kelas', buttonLink: 'page:katalog' },
      header: { brand: '', style: 'mark', links: true, sticky: false, buttonLabel: 'Lihat kelas', buttonLink: 'page:katalog' },
      footer: { title: '', body: 'Kelas makeup harian, panduan contour, dan workbook skema warna untuk tampilan sehari-hari.', links: true, email: '', buttonLabel: '', buttonLink: '' },
      pages: [
        page('home', 'Beranda',
          section('hero', 'hero-rias', { eyebrow: 'Kelas makeup & panduan warna', title, body: description, image: photo('1596462502278-27bfdc403348', 1400), artwork: 'makeup', layout: 'split', buttonLabel: 'Lihat kelas', buttonLink: 'page:katalog' }),
          section('catalog', 'kelas-beranda-rias', { title: 'Kelas & panduan terlaris', body: 'Tutorial makeup harian, panduan contour, dan workbook skema warna untuk pemula.', layout: 'grid', card: 'cover', columns: '3', search: false }),
          section('chapters', 'isi-kelas-rias', { style: 'list', eyebrow: 'Isi kelas', title: 'Empat bagian untuk tampilan sehari-hari', body: '', items: [
            { title: 'Kulit & base', body: 'Memilih warna foundation dan cara meratakannya tipis.' },
            { title: 'Alis & mata', body: 'Membentuk alis dan gradasi mata yang tetap natural.' },
            { title: 'Blush & contour', body: 'Menempatkan warna sesuai bentuk wajah dan undertone.' },
            { title: 'Bibir & sentuhan akhir', body: 'Memilih warna bibir dan menyegarkan makeup seharian.' },
          ] }),
          section('steps', 'urutan-rias', { style: 'compact', eyebrow: 'Urutan makeup', title: 'Tiga langkah dasar sebelum keluar rumah', body: '', items: [
            { title: 'Siapkan kulit', body: 'Bersihkan, lembapkan, dan gunakan tabir surya sebagai dasar.' },
            { title: 'Rapikan base', body: 'Aplikasikan base bertipis lalu tambahkan seperlunya.' },
            { title: 'Beri warna', body: 'Tambahkan blush, alis, dan bibir sesuai suasana hari itu.' },
          ] }),
          section('gallery', 'meja-rias', { style: 'strip', eyebrow: 'Di meja rias', title: 'Warna yang berani, hasil yang rapi', body: '', items: [
            { title: 'Lipstik di latar pink', caption: 'Memilih warna bibir sesuai undertone', image: photo('1631214540553-ff044a3ff1d4', 900) },
            { title: 'Aplikasi makeup', caption: 'Teknik tipis berlapis untuk hasil alami', image: photo('1487412947147-5cebf100ffc2', 900) },
            { title: 'Kuas & palet', caption: 'Mengenal fungsi tiap kuas dasar', image: photo('1596462502278-27bfdc403348', 900) },
          ] }),
          section('quote', 'quote-rias', { quote: 'Makeup bukan soal menutupi wajah, tapi soal memilih versi dirimu yang ingin ditampilkan hari ini.', name: 'Rias Wajah', role: 'Catatan penata rias', tone: 'blue' })),
        page('katalog', 'Katalog',
          section('catalog', 'katalog-rias', { title: 'Semua kelas & panduan', body: 'Cari topik atau saring jenis materinya.', layout: 'grid', card: 'poster', columns: '3', search: true, sort: true, filters: true })),
        page('urutan', 'Urutan kelas',
          section('steps', 'tahap-kelas-rias', { style: 'timeline', eyebrow: 'Alur belajar', title: 'Empat tahap dari dasar ke tampilan utuh', body: '', items: [
            { title: 'Tahap 1 · Mengenal alat', body: 'Fungsi kuas, spons, dan produk dasar yang benar-benar dibutuhkan.' },
            { title: 'Tahap 2 · Base & kulit', body: 'Memilih warna dan meratakan base sesuai jenis kulit.' },
            { title: 'Tahap 3 · Mata & alis', body: 'Latihan bentuk sederhana untuk mata dan alis.' },
            { title: 'Tahap 4 · Tampilan utuh', body: 'Menggabungkan semuanya untuk acara harian dan acara khusus.' },
          ] }),
          section('text', 'catatan-rias', { title: 'Latihan di wajah sendiri dulu', body: 'Sebelum mencoba di wajah orang lain, biasakan tangan mengenali tekanan kuas dan formulasi produk di wajah sendiri. Ambil foto dengan cahaya jendela pada waktu yang sama setiap latihan agar perubahan mudah dibandingkan.\n\nSemua rekomendasi produk di kelas bersifat umum berdasarkan jenis formula, bukan merek tertentu.', tone: 'white' }),
          section('contact', 'kontak-rias', { title: 'Bingung memilih warna foundation?', body: 'Ceritakan jenis kulit dan masalah yang sering dihadapi, kami bantu pilih panduan dan kelas yang paling pas.' })),
        page('tanya-jawab', 'Tanya jawab',
          section('faq', 'faq-pemula-rias', { question: 'Apakah cocok untuk pemula?', answer: 'Cocok. Kelas dimulai dari fungsi alat dasar dan urutan makeup yang paling sederhana.' }),
          section('faq', 'faq-format-rias', { question: 'Format apa yang saya terima?', answer: 'Setiap kelas berisi video singkat, ebook panduan, dan lembar latihan skema warna yang bisa dicetak.' }),
          section('faq', 'faq-pembaruan-rias', { question: 'Apakah ada video baru?', answer: 'Video tambahan untuk tren makeup harian dan koreksi teknik dikirim ke pembeli yang sama tanpa biaya tambahan.' })),
      ],
    };
  },
  demo(): ModularStorefront {
    const site = riasWajah.create({
      title: 'Makeup harian yang rapi, dimulai dari memahami wajahmu sendiri.',
      description: 'Kelas makeup harian, panduan contour, dan workbook skema warna yang membantu pemula tampil percaya diri tanpa ribet.',
    });
    site.header.brand = 'Rias Wajah';
    site.footer = { title: 'Rias Wajah', body: 'Kelas makeup harian dan panduan warna untuk pemula.', links: true, email: '', buttonLabel: 'Lihat urutan kelas', buttonLink: 'page:urutan' };
    return {
      slug: 'rias-wajah', name: 'Rias Wajah', config: { schemaVersion: 2, theme: { accent: 'violet' }, site },
      offers: [
        { slug: 'kelas-makeup-harian', name: 'Kelas Makeup Harian', description: 'Kelas video langkah demi langkah untuk tampilan segar setiap hari, dari base sampai bibir.', type: 'DIGITAL', priceIdr: 79000 },
        { slug: 'panduan-contour-warna-kulit', name: 'Panduan Contour & Warna Kulit', description: 'Ebook mengenali undertone, bentuk wajah, dan penempatan contour yang natural.', type: 'DIGITAL', priceIdr: 49000 },
        { slug: 'workbook-skema-warna', name: 'Workbook Skema Warna Makeup', description: 'Lembar latihan memadukan warna eyeshadow, blush, dan lipstik untuk berbagai acara.', type: 'DIGITAL', priceIdr: 39000 },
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
  'buku-resep-lauk': '1555939594-58d7cb561ad1',
  'buku-kue-klasik': '1578985545062-69928b1d9587',
  'paket-menu-mingguan': '1547592180-85f173990554',
  'itinerary-bali-7-hari': '1555400038-63f5ba517a47',
  'panduan-nusa-penida': '1573790387438-4da905039392',
  'peta-kuliner-bandung': '1504674900247-0877df9cc836',
  'program-rumah-12-pekan': '1518611012118-696072aa579a',
  'meal-plan-30-hari': '1546069901-ba9599a7e63c',
  'latihan-beban-pemula': '1581009146145-b5ef050c2e1e',
  'frasa-inggris-harian': '1543109740-4bdb38fda756',
  'kelas-percakapan-30-hari': '1523240795612-9a054b0db644',
  'paket-listening': '1546435770-a3e426bf472b',
  'undangan-rustic': '1515934751635-c81c6bc9a2d8',
  'undangan-adat-modern': '1520854221256-17451cc331bf',
  'undangan-acara-kantor': '1519225421980-715cb0215aed',
  'kit-model-produk-3d': '1626544827763-d516dce335e2',
  'tekstur-pbr-alam': '1617791160536-598cf32026fb',
  'scene-ar-pameran': '1614850523060-8da1d56ae167',
  'jurnal-refleksi-90-hari': '1471107191679-f26174d2d41e',
  'kartu-prompt-harian': '1512314889357-e157c22f938d',
  'lembar-evaluasi-kuartal': '1501139083538-0139583c060f',
  'komik-penjaga-kota-tua': '1547891654-e66ed7ebb968',
  'zine-kota-kecil': '1579783902614-a3fb3927b6a5',
  'komik-sinyal-terakhir': '1501472312651-726afe119ff1',
  'langganan-panel': '1541701494587-cb58502866ab',
  'foto-jalanan-kota': '1449824913935-59a10b8d2000',
  'ilustrasi-botani-vintage': '1579783902614-a3fb3927b6a5',
  'foto-makanan-merek': '1504674900247-0877df9cc836',
  'beat-senja-betawi': '1470225620780-dba8ba36b745',
  'paket-beat-lofi': '1571330735066-03aaa9429d89',
  'jingle-iklan-15-detik': '1516280440614-37939bbacd81',
  'cv-ats-profesional': '1586953208448-b95a79798f07',
  'portofolio-desainer': '1572044162444-ad60f128bdea',
  'paket-resume-kreatif': '1580489944761-15a19d654956',
  'audio-tidur-nyenyak': '1544367567-0f2fcb009e0b',
  'jurnal-syukur-30-hari': '1517842645767-c639042777db',
  'kelas-mindfulness-7-hari': '1545205597-3d9d02c29597',
  'wallpaper-ponsel-30': '1614850523060-8da1d56ae167',
  'poster-abstrak-a3': '1550859492-d5da9d8e45f3',
  'paket-latar-4k': '1553356084-58ef4a67b2a7',
  'poster-tipografi': '1525909002-1b05e0c869d8',
  'ebook-kelola-gaji': '1554224155-6726b3ff858f',
  'template-anggaran': '1543286386-713bdd548da4',
  'kelas-investasi-pemula': '1579621970563-ebec7560ff3e',
  'template-laporan-keuangan': '1543286386-713bdd548da4',
  'dasbor-penjualan': '1460925895917-afdab827c52f',
  'template-rencana-bisnis': '1518186285589-2f7649de83e0',
  'paket-overlay-vlog': '1485846234645-a62644f84728',
  'transisi-sinematik-reels': '1610337673044-720471f83677',
  'template-lower-third': '1594909122845-11baa439b7bf',
  'ebook-urutan-skincare': '1612817288484-6f916006741a',
  'planner-kulit-30-hari': '1601049541289-9b1b7bbbfe19',
  'panduan-bahan-aktif': '1627384113743-6bd5a479fffd',
  'denah-rumah-2-lantai': '1487958449943-2429e8be8625',
  'planner-renovasi-90-hari': '1504307651254-35680f356dfd',
  'gambar-kerja-interior': '1600585154340-be6161a56a0c',
  'cerita-awan-kecil': '1497633762265-9d179a990aa6',
  'lembar-aktivitas-50': '1513542789411-b6a5d4f31634',
  'paket-dongeng-audio': '1503676260728-1c00da094a0b',
  'playbook-konten-90-hari': '1542744173-8e7e53415bb0',
  'template-audit-medsos': '1519389950473-47ba0277781c',
  'peta-peluncuran-produk': '1517245386807-bb43f82c33c4',
  'paket-stiker-planner': '1568205612837-017257d2310a',
  'lembar-catatan-harian': '1517842645767-c639042777db',
  'label-hadiah-stiker': '1452860606245-08befc0ff44b',
  'mockup-stationery-branding': '1572044162444-ad60f128bdea',
  'mockup-kemasan-produk': '1627384113743-6bd5a479fffd',
  'mockup-perangkat-layar': '1609921212029-bb5a28e60960',
  'motif-seamless-kain': '1554188248-986adbb73be4',
  'paket-latar-abstrak-4k': '1550859492-d5da9d8e45f3',
  'tekstur-kertas-grain': '1550684376-efcbd6e3f031',
  'motif-gradasi-retro': '1557682224-5b8590cd9ec5',
  'naskah-mc-pernikahan': '1465495976277-4387d4b0b4c6',
  'template-pidato-formal': '1475721027785-f74eccf877e2',
  'susunan-acara-seminar': '1505373877841-8d25f7d46678',
  'panduan-berkebun-pemula': '1523348837708-15d4a09cfac2',
  'kalender-tanam-12-bulan': '1490750967868-88aa4486c946',
  'panduan-hidroponik-rumah': '1466692476868-aef1dfb1e735',
  'panduan-manual-brew': '1442512595331-e89e73853f31',
  'kartu-resep-kopi': '1514432324607-a09d9b4aefdd',
  'kelas-roasting-rumahan': '1524350876685-274059332603',
  'kelas-fotografi-dasar': '1492691527719-9d1e07e534b4',
  'preset-warna-hangat': '1510127034890-ba27508e9f1c',
  'panduan-komposisi-30-hari': '1526170375885-4d8ecf77b99f',
  'peta-bintang-2027': '1543722530-d2c3201371e7',
  'jurnal-pengamatan-langit': '1444703686981-a3abbc4d4fe3',
  'kelas-astrofotografi-pemula': '1519681393784-d120267933ba',
  'pembukaan-catur-pemula': '1529699211952-734e80c4d42b',
  'kartu-taktik-120': '1586165368502-1bad197a6461',
  'puzzle-catur-harian': '1528819622765-d6bcf132f793',
  'modul-ajar-kelas-4': '1588072432836-e10032774350',
  'paket-rpp-satu-tahun': '1509062522246-3755977927d7',
  'lembar-kerja-siswa': '1523240795612-9a054b0db644',
  'template-naskah-film-pendek': '1594909122845-11baa439b7bf',
  'panduan-shot-list': '1485846234645-a62644f84728',
  'paket-produksi-film-pendek': '1489599849927-2ee91cede3ba',
  'denah-meja-kayu': '1610259998914-d1b9afe0dc55',
  'panduan-joinery-dasar': '1687818800037-325ba3b2752a',
  'pola-rak-dinding': '1522923034308-c53a7abf36b8',
  'panduan-aquascape-pemula': '1544551763-46a013bb70d5',
  'desain-tank-nano': '1534043464124-3be32fe000c9',
  'panduan-ikan-hias-air-tawar': '1522069169874-c58ec4b76be5',
  'pola-dress-dasar': '1586216583605-711f98064249',
  'panduan-menjahit-pemula': '1588497883177-f82b883ad0af',
  'pola-hem-dan-kemeja': '1561822713-da02f57225b2',
  'kunci-gitar-untuk-pemula': '1525201548942-d8732f6617a0',
  'panduan-strumming-30-hari': '1550985616-10810253b84d',
  'tab-lagu-nusantara': '1564186763535-ebb21ef5277f',
  'paket-tryout-snbt': '1606326608606-aa0b62935f2b',
  'ringkasan-materi-ujian': '1456513080510-7bf3a84b82f8',
  'kartu-hafalan-rumus': '1434030216411-0b793f4b4173',
  'paket-ikon-ui-400': '1561070791-2526d30994b5',
  'ikon-garis-presentasi': '1572044162444-ad60f128bdea',
  'ilustrasi-isometrik-bisnis': '1587440871875-191322ee64b0',
  'pack-ikon-media-sosial': '1586717791821-3f44a563fa4c',
  'template-pitch-deck-startup': '1543269664-56d93c1b41a6',
  'slide-laporan-keuangan': '1542744173-8e7e53415bb0',
  'paket-presentasi-kelas': '1557804506-669a67965ba0',
  'worksheet-brush-lettering': '1455390582262-044cdead277a',
  'panduan-kaligrafi-pemula': '1456324504439-367cee3b3c32',
  'worksheet-lettering-30-hari': '1517842645767-c639042777db',
  'panduan-toilet-training-puppy': '1543466835-00a7907e9de1',
  'ebook-nutrisi-anjing': '1587300003388-59208cc962cb',
  'kartu-latihan-kucing': '1514888286974-6c03e2ca1dba',
  'panduan-tajwid-dasar': '1542816417-0983c9c9ad53',
  'kartu-hafalan-hukum-tajwid': '1554188248-986adbb73be4',
  'workbook-makhraj-huruf': '1519817650390-64a93db51149',
  'panduan-menulis-cerpen': '1456324504439-367cee3b3c32',
  'kerangka-novel-30-hari': '1517842645767-c639042777db',
  'buku-kerja-edit-naskah': '1517971071642-34a2d3ecc9cd',
  'panduan-memulai-podcast': '1478737270239-2f02b77fc618',
  'template-cover-podcast': '1589903308904-1010c2294adc',
  'paket-show-notes-notion': '1590602847861-f357a9332bbc',
  'kartu-ucapan-ulang-tahun': '1513151233558-d860c5398176',
  'kartu-lebaran-digital': '1549465220-1a8b9238cd48',
  'paket-kartu-baby-shower': '1530103862676-de8c9debad1d',
  'panduan-interview-kerja': '1551836022-d5d88e9218df',
  'template-peta-karier-3-tahun': '1521737604893-d14cc237f11d',
  'kelas-negosiasi-gaji': '1552664730-d307ca884978',
  'paket-surat-resmi-perusahaan': '1450101499163-c8848c66ca85',
  'template-invoice-dan-kwitansi': '1586281380349-632531db7ed4',
  'surat-lamaran-dan-portofolio': '1454165804606-c3d57bc86b40',
  'pola-amigurumi-hewan-lucu': '1595341595379-cf1cb694ea1f',
  'panduan-rajut-pemula': '1562469162-c17fc5155156',
  'paket-pola-gantungan-kunci': '1700171518313-5dd219beaaa6',
  'kelas-makeup-harian': '1596462502278-27bfdc403348',
  'panduan-contour-warna-kulit': '1487412947147-5cebf100ffc2',
  'workbook-skema-warna': '1631214540553-ff044a3ff1d4',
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

export const templates: readonly Template[] = [
  digitalStore, kelasKreator, studioArsip, tokoPreset, vaultAudio, lembarNotion, sprintKit, lingkar,
  arenaAkun, rakBuku, kanvasTemplat, notionRapi, hurufSupply, grainPreset, toolboxLisensi, kodekVoucher, promptLab,
  resepDapur, atlasNusantara, latihanFisik, kelasBahasa, undanganDigital, aset3d, jurnalKalma, zinePanel,
  bingkaiStok, lisensiBeat, cvPortofolio, tenangMindful, dindingWallpaper, kelasFinansial, gridKerja, potongVideo,
  rutinKulit, denahInterior, ceritaAnak, strategiKonten, stikerCetak, mockupStudio, motifPola, naskahAcara,
  kebunRumah, kopiRumahan, fotografiDasar, rasiLangit, papanCatur, lembarGuru, naskahFilm, kriyaKayu,
  aquascape, mejaJahit, gitarPemula, kelasUjian, pustakaIkon, deckSlide, latihTulisan, rumahPet,
  tajwidMudah, kelasMenulis, podcastKit, kartuUcapan, kelasKarier, suratRapi, benangRajut, riasWajah,
].map(template => ({ ...template, demo: () => withOfferPhotos(template.demo()) }));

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
