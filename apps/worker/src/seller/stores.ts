import { z } from 'zod';
import { legacyStorefrontConfig, storeFocus, storeSlug, storefrontConfig, type StorefrontConfig } from '../../../../packages/contracts/storefront';

const reserved = new Set([
  'admin', 'api', 'app', 'assets', 'auth', 'checkout', 'dashboard', 'demo', 'kreavo',
  'login', 'logout', 'media', 'preview', 'register', 'seller', 'settings', 'support', 'www',
]);
export const trialTerms = 'kreavo-trial-v1';

const profileFields = {
  name: z.string().trim().min(1).max(100),
  description: z.string().trim().min(1).max(500),
  focus: storeFocus.default('hybrid'),
};

export const storeForm = z.strictObject({
  ...profileFields,
  slug: z.string().trim().max(48).regex(storeSlug).refine(slug => !reserved.has(slug)),
  terms: z.literal(trialTerms),
});

export const draftForm = z.strictObject({
  ...profileFields,
  focus: z.union([storeFocus, z.literal('')]).optional(),
  title: z.string().trim().min(1).max(120),
  accent: z.enum(['violet', 'forest']),
  revision: z.string().regex(/^(0|[1-9][0-9]{0,14})$/).transform(Number),
});

type StoreStatus = 'DRAFT' | 'LIVE' | 'PAUSED' | 'SUSPENDED' | 'CLOSED';
type StoreRow = {
  id: string; slug: string; name: string; status: StoreStatus; configJson: string | null;
  revision: number; updatedAt: number | null; activeOffers: number;
  publishedId: string | null; publishedVersion: number | null; publishedName: string | null;
  configChanged: number; acceptedTerms: number;
};
export type SellerStore = Omit<StoreRow, 'configJson' | 'configChanged' | 'publishedName' | 'acceptedTerms'> & {
  config: StorefrontConfig; draftChanged: boolean; termsAccepted: boolean;
};

export const storeOwnership = `
  JOIN store_members AS m ON m.store_id = s.id AND m.user_id = s.owner_user_id AND m.role = 'OWNER'
  JOIN users AS u ON u.id = s.owner_user_id AND u.status = 'ACTIVE'
`;

export function canEditStore(status: StoreStatus) {
  return status === 'DRAFT' || status === 'LIVE' || status === 'PAUSED';
}

export async function ownedStore(db: D1Database, userId: string, storeId?: string): Promise<SellerStore | null> {
  const statement = db.prepare(`
    SELECT s.id, s.slug, COALESCE(s.display_name, r.name, s.slug) AS name, s.status,
           COALESCE(d.config_json, r.config_json) AS configJson,
           COALESCE(d.revision_no, 0) AS revision, d.updated_at AS updatedAt,
           r.id AS publishedId, r.revision_no AS publishedVersion, r.name AS publishedName,
           (d.config_json IS NOT NULL AND d.config_json IS NOT r.config_json) AS configChanged,
           EXISTS (
             SELECT 1 FROM seller_terms_acceptances WHERE user_id = s.owner_user_id AND version = ?
           ) AS acceptedTerms,
           (SELECT COUNT(*) FROM offers WHERE store_id = s.id AND status = 'PUBLISHED') AS activeOffers
    FROM stores AS s
    ${storeOwnership}
    LEFT JOIN store_revisions AS r ON r.store_id = s.id AND r.id = s.published_revision_id
    LEFT JOIN store_drafts AS d ON d.store_id = s.id
    WHERE s.owner_user_id = ?
  ` + (storeId === undefined ? '' : ' AND s.id = ?'));

  const row = await (storeId === undefined ? statement.bind(trialTerms, userId) : statement.bind(trialTerms, userId, storeId)).first<StoreRow>();
  if (!row) return null;
  const { configJson, configChanged, publishedName, acceptedTerms, ...store } = row;
  const config = storefrontConfig.parse(configJson ? JSON.parse(configJson) : {
    schemaVersion: 1, theme: { accent: 'violet' }, hero: { title: store.name, description: 'Etalase ' + store.name + '.' },
  });
  const name = config.profile?.name ?? store.name;
  return { ...store, name, config, draftChanged: store.revision > 0 && (Boolean(configChanged) || name !== publishedName),
    termsAccepted: Boolean(acceptedTerms) };
}

export async function createStore(db: D1Database, userId: string, input: z.infer<typeof storeForm>) {
  const id = crypto.randomUUID();
  const config = storefrontConfig.parse({
    schemaVersion: 1, theme: { accent: 'violet' },
    profile: { name: input.name, focus: input.focus },
    hero: { title: input.name, description: input.description },
  });
  const result = await db.batch([
    db.prepare(`
      INSERT INTO stores (id, owner_user_id, slug, status, display_name)
      SELECT ?, id, ?, 'DRAFT', ? FROM users WHERE id = ? AND status = 'ACTIVE'
      ON CONFLICT DO NOTHING
    `).bind(id, input.slug, input.name, userId),
    db.prepare(`
      INSERT INTO store_members (store_id, user_id, role)
      SELECT id, owner_user_id, 'OWNER' FROM stores WHERE id = ? AND owner_user_id = ?
    `).bind(id, userId),
    db.prepare(`
      INSERT INTO store_drafts (store_id, revision_no, config_json)
      SELECT id, 1, ? FROM stores WHERE id = ? AND owner_user_id = ?
    `).bind(JSON.stringify(config), id, userId),
    db.prepare(`
      INSERT INTO seller_terms_acceptances (user_id, version)
      SELECT owner_user_id, ? FROM stores WHERE id = ? AND owner_user_id = ?
      ON CONFLICT (user_id, version) DO NOTHING
    `).bind(trialTerms, id, userId),
  ]);

  if (result[0].meta.changes === 1) return { status: 'created', id } as const;
  const own = await ownedStore(db, userId);
  if (own?.slug === input.slug) return { status: 'existing', id: own.id } as const;
  return { status: own ? 'owner-conflict' : 'slug-conflict' } as const;
}

export async function saveDraft(db: D1Database, store: SellerStore, userId: string, input: z.infer<typeof draftForm>) {
  const focus = input.focus === undefined ? store.config.profile?.focus : input.focus || undefined;
  const profile = store.config.profile || focus || input.name !== store.name
    ? { name: input.name, focus }
    : undefined;
  const config = legacyStorefrontConfig.parse({
    ...store.config,
    profile,
    theme: { accent: input.accent },
    hero: { title: input.title, description: input.description },
  });
  return writeDraft(db, store.id, userId, input.revision, config);
}

export async function writeDraft(db: D1Database, storeId: string, userId: string, revision: number, config: StorefrontConfig) {
  const json = JSON.stringify(config);
  const writable = `
    SELECT s.id FROM stores AS s ${storeOwnership}
    WHERE s.id = ? AND s.owner_user_id = ? AND s.status IN ('DRAFT', 'LIVE', 'PAUSED')
  `;
  const write = revision === 0
    ? db.prepare(`
      INSERT INTO store_drafts (store_id, revision_no, config_json)
      SELECT s.id, 1, ? FROM (${writable}) AS s WHERE true
      ON CONFLICT (store_id) DO NOTHING
    `).bind(json, storeId, userId)
    : db.prepare(`
      UPDATE store_drafts
      SET config_json = ?, revision_no = revision_no + 1, updated_at = unixepoch()
      WHERE revision_no = ? AND store_id IN (${writable})
    `).bind(json, revision, storeId, userId);
  return (await write.run()).meta.changes === 1;
}
