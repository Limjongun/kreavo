import { z } from 'zod';

export const siteLimits = { pages: 5, blocksPerPage: 20, configBytes: 64 * 1024 } as const;
export const pageSlug = z.string().max(32).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
const blockId = z.string().max(64).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
const text = (max: number) => z.string().trim().min(1).max(max);
const optionalText = (max: number) => z.string().trim().max(max);
const email = z.union([z.literal(''), z.email().max(120)]);
const link = optionalText(512).refine(value => {
  if (!value) return true;
  if (value.startsWith('page:')) return pageSlug.safeParse(value.slice(5)).success;
  if (/[\s\\\p{Cc}]/u.test(value) || !value.startsWith('https://')) return false;
  const url = URL.parse(value);
  return Boolean(url?.hostname && !url.username && !url.password);
}, 'Gunakan tautan HTTPS atau pilih halaman toko.');

const action = { buttonLabel: optionalText(40), buttonLink: link };
const style = z.enum(['white', 'blue', 'lime']);
const base = { id: blockId, version: z.literal(1), visible: z.boolean() };
const defineBlock = <T extends string, P extends z.ZodRawShape>(type: T, props: P) =>
  z.strictObject({ ...base, type: z.literal(type), props: z.strictObject(props) });

export const siteBlock = z.discriminatedUnion('type', [
  defineBlock('hero', { eyebrow: optionalText(40), title: text(120), body: optionalText(500),
    artwork: z.enum(['stack', 'photo', 'none']), ...action }),
  defineBlock('catalog', { title: text(120), body: optionalText(500), layout: z.enum(['grid', 'list']),
    category: z.enum(['all', 'digital', 'services']), search: z.boolean() }),
  defineBlock('feature', { eyebrow: optionalText(40), title: text(120), body: optionalText(500), tone: style, ...action }),
  defineBlock('text', { title: text(120), body: text(1000), tone: style }),
  defineBlock('faq', { question: text(120), answer: text(600) }),
  defineBlock('contact', { title: text(120), body: optionalText(500), email, whatsapp: z.string().trim().regex(/^(?:[1-9][0-9]{7,14})?$/) }),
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
  appearance: z.strictObject({ typeface: z.enum(['modern', 'editorial']), spacing: z.enum(['compact', 'relaxed']) }),
  header: z.strictObject({ brand: optionalText(48), style: z.enum(['mark', 'text']), links: z.boolean(), ...action }),
  footer: z.strictObject({ title: optionalText(80), body: optionalText(320), links: z.boolean(), email, ...action }),
  pages: z.array(sitePage).min(1).max(siteLimits.pages),
}).superRefine(({ pages, header, footer }, ctx) => {
  const slugs = new Set(pages.map(page => page.slug));
  if (slugs.size !== pages.length || pages[0]?.slug !== 'home') {
    ctx.addIssue({ code: 'custom', path: ['pages'], message: 'Beranda harus pertama, dan alamat halaman harus unik.' });
  }
  const references = [[header.buttonLink, ['header', 'buttonLink']], [footer.buttonLink, ['footer', 'buttonLink']]] as
    Array<[string, (string | number)[]]>;
  for (const [pageIndex, page] of pages.entries()) {
    if (new Set(page.blocks.map(block => block.id)).size !== page.blocks.length) {
      ctx.addIssue({ code: 'custom', path: ['pages', pageIndex, 'blocks'], message: 'ID bagian dalam satu halaman harus unik.' });
    }
    for (const [blockIndex, block] of page.blocks.entries()) {
      if ('buttonLink' in block.props) references.push([block.props.buttonLink, ['pages', pageIndex, 'blocks', blockIndex, 'props', 'buttonLink']]);
    }
  }
  for (const [reference, path] of references) {
    if (reference.startsWith('page:') && !slugs.has(reference.slice(5))) {
      ctx.addIssue({ code: 'custom', path, message: 'Tautan mengarah ke halaman toko yang belum tersedia.' });
    }
  }
});
export type StoreSite = z.infer<typeof siteSchema>;
