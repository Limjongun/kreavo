import { z } from 'zod';
import { storeSlug, storefrontConfig } from '../../../../packages/contracts/storefront';

const reserved = new Set([
  'admin', 'api', 'app', 'assets', 'auth', 'checkout', 'dashboard', 'demo', 'kreavo',
  'login', 'logout', 'media', 'preview', 'register', 'seller', 'settings', 'support', 'www',
]);
export const trialTerms = 'kreavo-trial-v1';

export const storeForm = z.strictObject({
  name: z.string().trim().min(1).max(100),
  slug: z.string().trim().max(48).regex(storeSlug).refine(slug => !reserved.has(slug)),
  description: z.string().trim().min(1).max(500),
  terms: z.literal(trialTerms),
});

export type SellerStore = {
  id: string;
  slug: string;
  name: string;
  status: 'DRAFT' | 'LIVE' | 'PAUSED' | 'SUSPENDED' | 'CLOSED';
};

export async function ownedStore(db: D1Database, userId: string, storeId?: string) {
  const statement = db.prepare(`
    SELECT s.id, s.slug, COALESCE(s.display_name, r.name, s.slug) AS name, s.status
    FROM stores AS s
    JOIN store_members AS m ON m.store_id = s.id AND m.user_id = s.owner_user_id AND m.role = 'OWNER'
    LEFT JOIN store_revisions AS r ON r.store_id = s.id AND r.id = s.published_revision_id
    WHERE s.owner_user_id = ?
  ` + (storeId === undefined ? '' : ' AND s.id = ?'));

  return (storeId === undefined ? statement.bind(userId) : statement.bind(userId, storeId)).first<SellerStore>();
}

export async function createStore(db: D1Database, userId: string, input: z.infer<typeof storeForm>) {
  const id = crypto.randomUUID();
  const config = storefrontConfig.parse({
    schemaVersion: 1, theme: { accent: 'violet' }, hero: { title: input.name, description: input.description },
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
