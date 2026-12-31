import {
  storeSlug, storefrontConfig,
  type OfferSummary, type PublicStorefront,
} from '../../../../packages/contracts/storefront';

type StoreRow = { id: string; slug: string; name: string; configJson: string };

export async function findPublicStorefront(
  db: D1Database,
  slug: string,
): Promise<PublicStorefront | null> {
  if (!storeSlug.test(slug)) return null;

  const store = await db.prepare(`
    SELECT s.id, s.slug, r.name, r.config_json AS configJson
    FROM stores s
    JOIN store_revisions r ON r.store_id = s.id AND r.id = s.published_revision_id
    WHERE s.slug = ? AND s.status = 'LIVE'
  `).bind(slug).first<StoreRow>();
  if (!store) return null;

  const config = storefrontConfig.parse(JSON.parse(store.configJson));
  return { slug: store.slug, name: store.name, config, offers: await listPublicOffers(db, store.id) };
}

export async function listPublicOffers(db: D1Database, storeId: string) {
  const { results } = await db.prepare(`
    SELECT slug, name, description, type, price_idr AS priceIdr, image_url AS image
    FROM offers
    WHERE store_id = ? AND status = 'PUBLISHED'
    ORDER BY slug
    LIMIT 10
  `).bind(storeId).all<OfferSummary>();
  return results;
}
