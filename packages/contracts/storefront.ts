import { z } from 'zod';
import { siteLimits, siteSchema } from './site-builder';

export const storeSlug = /^[a-z0-9](?:[a-z0-9-]{1,46}[a-z0-9])$/;

export const storeFocus = z.enum(['digital', 'services', 'hybrid']);
const common = {
  theme: z.strictObject({
    accent: z.enum(['violet', 'forest']),
  }),
  profile: z.strictObject({
    name: z.string().trim().min(1).max(100),
    focus: storeFocus.optional(),
  }).optional(),
};

export const legacyStorefrontConfig = z.strictObject({
  schemaVersion: z.literal(1),
  ...common,
  hero: z.strictObject({
    title: z.string().trim().min(1).max(120),
    description: z.string().trim().min(1).max(500),
  }),
});

export const modularStorefrontConfig = z.strictObject({
  schemaVersion: z.literal(2),
  ...common,
  site: siteSchema,
});

export const storefrontConfig = z.discriminatedUnion('schemaVersion', [legacyStorefrontConfig, modularStorefrontConfig])
  .refine(config => new TextEncoder().encode(JSON.stringify(config)).length <= siteLimits.configBytes,
    'Draf melebihi ukuran maksimum 64 KiB.');

export type StorefrontConfig = z.infer<typeof storefrontConfig>;
export type ModularConfig = z.infer<typeof modularStorefrontConfig>;

export type OfferSummary = {
  slug: string;
  name: string;
  description: string;
  type: 'DIGITAL' | 'FIXED_SERVICE' | 'CUSTOM_SERVICE';
  priceIdr: number | null;
  image?: string | null;
};

export type PublicStorefront = {
  slug: string;
  name: string;
  config: StorefrontConfig;
  offers: OfferSummary[];
};
export type ModularStorefront = Omit<PublicStorefront, 'config'> & { config: ModularConfig };
