import { siteBlock, type BlockProps, type BlockType, type SiteBlock, type SitePage, type StoreSite } from '../../../../packages/contracts/site-builder';
import { storefrontConfig, type ModularStorefront, type StorefrontConfig } from '../../../../packages/contracts/storefront';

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
};

const title = { key: 'title', label: 'Judul', max: 120, required: true } as const;
const body = { key: 'body', label: 'Isi', max: 500, multiline: true } as const;
const eyebrow = { key: 'eyebrow', label: 'Label pendek', max: 40 } as const;
const tone = { key: 'tone', label: 'Warna kartu', choices: [['white', 'Terang'], ['blue', 'Biru tua'], ['lime', 'Lime']] } as const;

export const actionFields = [
  { key: 'buttonLabel', label: 'Teks tombol', max: 40 },
  { key: 'buttonLink', label: 'Tujuan tombol', max: 512, hint: 'Contoh: page:produk atau https://alamat.example' },
] satisfies EditorField[];

export const blockLibrary = {
  hero: {
    label: 'Hero',
    fields: [eyebrow, title, body, { key: 'artwork', label: 'Ilustrasi', choices: [['stack', 'Kartu bertumpuk'], ['photo', 'Foto studio'], ['none', 'Tanpa gambar']] }, ...actionFields],
    defaults: { eyebrow: '', title: 'Selamat datang', body: '', artwork: 'stack', buttonLabel: '', buttonLink: '' },
  },
  catalog: {
    label: 'Katalog',
    fields: [title, body, { key: 'layout', label: 'Susunan', choices: [['grid', 'Grid'], ['list', 'Daftar']] },
      { key: 'category', label: 'Jenis penawaran', choices: [['all', 'Semua'], ['digital', 'Produk digital'], ['services', 'Jasa']] },
      { key: 'search', label: 'Tampilkan pencarian katalog', check: true }],
    defaults: { title: 'Katalog', body: '', layout: 'grid', category: 'all', search: true },
  },
  feature: {
    label: 'Kartu spesial',
    fields: [eyebrow, title, body, tone, ...actionFields],
    defaults: { eyebrow: '', title: 'Sorotan toko', body: '', tone: 'lime', buttonLabel: '', buttonLink: '' },
  },
  text: {
    label: 'Teks',
    fields: [title, { ...body, max: 1000, required: true }, tone],
    defaults: { title: 'Tentang toko', body: 'Ceritakan yang perlu diketahui pelanggan.', tone: 'white' },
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
} satisfies { [T in BlockType]: { label: string; fields: EditorField[]; defaults: BlockProps<T> } };

function section<T extends BlockType>(type: T, id: string, props: Partial<BlockProps<T>> = {}) {
  return siteBlock.parse({ id, type, version: 1, visible: true, props: { ...blockLibrary[type].defaults, ...props } });
}

function page(slug: string, title: string, ...blocks: SiteBlock[]): SitePage {
  return { slug, title, showInNav: true, blocks };
}

const digitalStore = {
  id: 'digital-store',
  name: 'Digital Store',
  description: 'Etalase produk digital dan jasa dengan katalog, halaman profil, FAQ, dan kontak.',
  create({ title, description }: { title: string; description: string }): StoreSite {
    return {
      template: 'digital-store',
      appearance: { typeface: 'modern', spacing: 'relaxed' },
      header: { brand: '', style: 'mark', links: true, buttonLabel: 'Lihat katalog', buttonLink: 'page:produk' },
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

type Template = {
  id: string; name: string; description: string;
  create: (content: { title: string; description: string }) => StoreSite;
  demo: () => ModularStorefront;
};
export const templates: readonly Template[] = [digitalStore];

export function applyTemplate(template: Template, previous: StorefrontConfig) {
  if (previous.schemaVersion === 2) return previous;
  return storefrontConfig.parse({
    schemaVersion: 2, theme: previous.theme, profile: previous.profile, site: template.create(previous.hero),
  });
}
