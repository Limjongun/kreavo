import { z } from 'zod';

export const storeSlug = /^[a-z0-9](?:[a-z0-9-]{1,46})[a-z0-9]$/;

export const storeFocus = z.enum(['digital', 'services', 'hybrid']);

export const storefrontConfig = z.strictObject({
  schemaVersion: z.literal(1),
  theme: z.strictObject({
    accent: z.enum(['violet', 'forest']),
  }),
  profile: z.strictObject({
    name: z.string().trim().min(1).max(100),
    focus: storeFocus.optional(),
  }).optional(),
  hero: z.strictObject({
    title: z.string().trim().min(1).max(120),
    description: z.string().trim().min(1).max(500),
  }),
});

export type OfferSummary = {
  slug: string;
  name: string;
  description: string;
  type: 'DIGITAL' | 'FIXED_SERVICE' | 'CUSTOM_SERVICE';
  priceIdr: number | null;
};

export type PublicStorefront = {
  slug: string;
  name: string;
  config: z.infer<typeof storefrontConfig>;
  offers: OfferSummary[];
};
