import { z } from 'zod';

export const siteLimits = { pages: 5, blocksPerPage: 20, configBytes: 64 * 1024, listItems: 6 } as const;
export const pageSlug = z.string().max(32).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
const blockId = z.string().max(64).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
const text = (max: number) => z.string().trim().min(1).max(max);
const optionalText = (max: number) => z.string().trim().max(max);
const email = z.union([z.literal(''), z.email().max(120)]);
const imageUrl = optionalText(600).refine(value => {
  if (!value) return true;
  if (/[\s\\\p{Cc}]/u.test(value) || !value.startsWith('https://')) return false;
  const url = URL.parse(value);
  return Boolean(url?.hostname && !url.username && !url.password);
}, 'Gunakan URL gambar HTTPS yang valid.').default('');
const link = optionalText(512).refine(value => {
  if (!value) return true;
  if (value.startsWith('page:')) return pageSlug.safeParse(value.slice(5)).success;
  if (/[\s\\\p{Cc}]/u.test(value) || !value.startsWith('https://')) return false;
  const url = URL.parse(value);
  return Boolean(url?.hostname && !url.username && !url.password);
}, 'Gunakan tautan HTTPS atau pilih halaman toko.');

export const paletteIds = [
  'sky', 'paper', 'coral', 'volt', 'midnight', 'ocean', 'grove', 'berry',
  'neon', 'rose', 'lilac', 'mint', 'noir', 'ember', 'slate', 'candy', 'cobalt',
  'paprika', 'archipelago', 'signal', 'flashcard', 'botanical', 'blueprint', 'still', 'riso',
  'gallery', 'vinyl', 'classified', 'dawn', 'pop', 'ledger', 'sheet', 'timeline', 'blush',
  'draft', 'crayon', 'headline', 'sticker', 'bone', 'motif', 'panggung',
  'kebun', 'espresso', 'darkroom', 'langit', 'catur', 'kapur', 'sinema', 'kayu',
  'aqua', 'atelier', 'sunburst', 'ujian', 'ikon', 'presentasi', 'tinta', 'pet',
  'zamrud', 'manuskrip', 'siaran', 'kartu', 'karier', 'kantor', 'rajut', 'glam',
] as const;
export const paletteId = z.enum(paletteIds);
export type PaletteId = z.infer<typeof paletteId>;
export const typefaceIds = ['modern', 'editorial', 'tech', 'soft', 'heavy', 'classic'] as const;
export const radiusIds = ['soft', 'sharp', 'round'] as const;
export const spacingIds = ['relaxed', 'compact'] as const;
export const motionIds = ['full', 'subtle'] as const;

const action = { buttonLabel: optionalText(40), buttonLink: link };
const style = z.enum(['white', 'blue', 'lime']);
const base = { id: blockId, version: z.literal(1), visible: z.boolean() };
const list = <T extends z.ZodRawShape>(shape: T) => z.array(z.strictObject(shape)).max(siteLimits.listItems);
const defineBlock = <T extends string, P extends z.ZodRawShape>(type: T, props: P) =>
  z.strictObject({ ...base, type: z.literal(type), props: z.strictObject(props) });

const offerSlug = z.union([z.literal(''), z.string().max(80).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)]);

export const siteBlock = z.discriminatedUnion('type', [
  defineBlock('hero', {
    eyebrow: optionalText(40), title: text(120), body: optionalText(500),
    artwork: z.enum([
      'stack', 'photo', 'none', 'bento', 'orbit', 'words', 'cards', 'window',
      'route', 'meter', 'wave', 'journal', 'bloom', 'timeline', 'pattern', 'chat', 'sheet',
      'sprout', 'dripper', 'aperture', 'constellation', 'chess', 'chalkboard', 'script', 'plank',
      'tank', 'spool', 'fretboard', 'omr', 'icons', 'slides', 'calligraphy', 'paw',
      'ornament', 'manuscript', 'mic', 'envelope', 'ladder', 'stamp', 'yarn', 'makeup',
    ]).default('stack'),
    layout: z.enum(['split', 'center', 'banner', 'minimal', 'immersive']).default('split'),
    image: imageUrl,
    ...action,
  }),
  defineBlock('catalog', {
    title: text(120), body: optionalText(500),
    layout: z.enum(['grid', 'list', 'showcase', 'bento', 'rack', 'masonry', 'index', 'table']).default('grid'),
    card: z.enum(['cover', 'minimal', 'ticket', 'glass', 'poster']).default('cover'),
    columns: z.enum(['auto', '2', '3', '4']).default('auto'),
    category: z.enum(['all', 'digital', 'services']).default('all'),
    search: z.boolean().default(true),
    sort: z.boolean().default(false),
    filters: z.boolean().default(false),
  }),
  defineBlock('feature', {
    eyebrow: optionalText(40), title: text(120), body: optionalText(500), tone: style,
    layout: z.enum(['row', 'center', 'stack']).default('row'),
    ...action,
  }),
  defineBlock('text', {
    title: text(120), body: text(1000), tone: style,
    align: z.enum(['left', 'center']).default('left'),
  }),
  defineBlock('faq', { question: text(120), answer: text(600) }),
  defineBlock('contact', {
    title: text(120), body: optionalText(500), email,
    whatsapp: z.string().trim().regex(/^(?:[1-9][0-9]{7,14})?$/),
  }),
  defineBlock('steps', {
    eyebrow: optionalText(40), title: text(120), body: optionalText(500),
    style: z.enum(['cards', 'timeline', 'compact']).default('cards'),
    items: list({ title: text(80), body: optionalText(240) }).default([]),
  }),
  defineBlock('perks', {
    eyebrow: optionalText(40), title: text(120), body: optionalText(500),
    style: z.enum(['cards', 'list']).default('cards'),
    columns: z.enum(['2', '3']).default('3'),
    items: list({ title: text(60), body: optionalText(200) }).default([]),
  }),
  defineBlock('testimonials', {
    eyebrow: optionalText(40), title: text(120), body: optionalText(500),
    tone: style.default('white'),
    items: list({ quote: text(220), name: text(60), role: optionalText(80) }).default([]),
  }),
  defineBlock('spotlight', {
    eyebrow: optionalText(40), title: optionalText(120), body: optionalText(500),
    offer: offerSlug.default(''),
    tone: style.default('blue'),
    features: list({ text: text(120) }).default([]),
    ...action,
  }),
  defineBlock('gallery', {
    eyebrow: optionalText(40), title: text(120), body: optionalText(500),
    style: z.enum(['tiles', 'frames', 'strip']).default('tiles'),
    items: list({ title: text(60), caption: optionalText(120), image: imageUrl }).default([]),
  }),
  defineBlock('stats', {
    title: optionalText(120),
    tone: style.default('white'),
    items: list({ value: text(16), label: text(40) }).default([]),
  }),
  defineBlock('chapters', {
    eyebrow: optionalText(40), title: text(120), body: optionalText(500),
    style: z.enum(['list', 'split', 'cards']).default('list'),
    items: list({ title: text(80), body: optionalText(160) }).default([]),
  }),
  defineBlock('quote', {
    quote: text(300), name: optionalText(60), role: optionalText(80),
    tone: style.default('white'),
  }),
]);

export type SiteBlock = z.infer<typeof siteBlock>;
export type BlockType = SiteBlock['type'];
export type BlockProps<T extends BlockType> = Extract<SiteBlock, { type: T }>['props'];

const sitePage = z.strictObject({
  slug: pageSlug, title: text(60), showInNav: z.boolean(), blocks: z.array(siteBlock).max(siteLimits.blocksPerPage),
});
export type SitePage = z.infer<typeof sitePage>;

export const templateId = z.string().max(48).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
export const siteSchema = z.strictObject({
  template: templateId,
  appearance: z.strictObject({
    typeface: z.enum(typefaceIds).default('modern'),
    spacing: z.enum(spacingIds).default('relaxed'),
    palette: paletteId.default('sky'),
    radius: z.enum(radiusIds).default('soft'),
    motion: z.enum(motionIds).default('full'),
  }),
  announcement: z.strictObject({
    text: optionalText(140),
    tone: z.enum(['ink', 'accent', 'soft']).default('ink'),
    ...action,
  }).optional(),
  header: z.strictObject({
    brand: optionalText(48), style: z.enum(['mark', 'text']), links: z.boolean(),
    sticky: z.boolean().default(false),
    ...action,
  }),
  footer: z.strictObject({ title: optionalText(80), body: optionalText(320), links: z.boolean(), email, ...action }),
  pages: z.array(sitePage).min(1).max(siteLimits.pages),
}).superRefine(({ pages, header, footer, announcement }, ctx) => {
  const slugs = new Set(pages.map(page => page.slug));
  if (slugs.size !== pages.length || pages[0]?.slug !== 'home') {
    ctx.addIssue({ code: 'custom', path: ['pages'], message: 'Beranda harus pertama, dan alamat halaman harus unik.' });
  }
  const references: Array<[string, (string | number)[]]> = [];
  const collect = (values: Record<string, unknown>, path: (string | number)[]) => {
    for (const [key, value] of Object.entries(values)) {
      if (typeof value === 'string' && value.startsWith('page:')) references.push([value, [...path, key]]);
    }
  };
  collect(header, ['header']);
  collect(footer, ['footer']);
  if (announcement) collect(announcement, ['announcement']);
  for (const [pageIndex, page] of pages.entries()) {
    if (new Set(page.blocks.map(block => block.id)).size !== page.blocks.length) {
      ctx.addIssue({ code: 'custom', path: ['pages', pageIndex, 'blocks'], message: 'ID bagian dalam satu halaman harus unik.' });
    }
    for (const [blockIndex, block] of page.blocks.entries()) {
      collect(block.props, ['pages', pageIndex, 'blocks', blockIndex, 'props']);
    }
  }
  for (const [reference, path] of references) {
    if (reference.startsWith('page:') && !slugs.has(reference.slice(5))) {
      ctx.addIssue({ code: 'custom', path, message: 'Tautan mengarah ke halaman toko yang belum tersedia.' });
    }
  }
});
export type StoreSite = z.infer<typeof siteSchema>;
