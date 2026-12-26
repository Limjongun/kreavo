import { z } from 'zod';
import { storeSlug, storefrontConfig } from '../../../../packages/contracts/storefront';
import { storeOwnership, trialTerms, type SellerStore } from './stores';

const revisionId = z.string().regex(/^[a-zA-Z0-9-]{1,80}$/);
const currentId = z.union([z.literal(''), revisionId]).transform(value => value || null);
const version = z.string().regex(/^[1-9][0-9]{0,14}$/).transform(Number);

export const publishForm = z.strictObject({
  draft: version,
  current: currentId,
  confirm: z.literal('yes'),
});
export const restoreForm = z.strictObject({
  source: revisionId,
  current: revisionId,
  confirm: z.literal('yes'),
});
export const historyCursor = version;

export const historyPageSize = 10;

export type PublicationRevision = {
  id: string;
  number: number;
  name: string;
  title: string | null;
  createdAt: number;
};

export function publicationChecks(store: SellerStore) {
  return {
    profile: storeSlug.test(store.slug) && store.name.trim().length > 0 &&
      storefrontConfig.safeParse(store.config).success,
    terms: store.termsAccepted,
    draft: store.revision > 0,
    status: store.status === 'DRAFT' || store.status === 'LIVE',
  };
}

export async function listRevisions(db: D1Database, storeId: string, before?: number) {
  const select = db.prepare(`
    SELECT id, revision_no AS number, name,
           COALESCE(json_extract(config_json, '$.hero.title'), (
             SELECT json_extract(b.value, '$.props.title')
             FROM json_each(config_json, '$.site.pages[0].blocks') AS b
             WHERE json_extract(b.value, '$.type') = 'hero' AND json_extract(b.value, '$.visible') = 1
             ORDER BY b.key LIMIT 1
           )) AS title,
           created_at AS createdAt
    FROM store_revisions
    WHERE store_id = ?` + (before === undefined ? '' : ' AND revision_no < ?') +
    ' ORDER BY revision_no DESC LIMIT ?');
  const result = await (before === undefined
    ? select.bind(storeId, historyPageSize + 1)
    : select.bind(storeId, before, historyPageSize + 1)).all<PublicationRevision>();
  return {
    revisions: result.results.slice(0, historyPageSize),
    next: result.results[historyPageSize] ? result.results[historyPageSize - 1].number : null,
  };
}

type Snapshot = { name: string; configJson: string };
const writable = `
  s.id = ? AND s.owner_user_id = ? AND s.published_revision_id IS ?
  AND EXISTS (SELECT 1 FROM seller_terms_acceptances WHERE user_id = s.owner_user_id AND version = ?)
`;

const nextRevision = '(SELECT COALESCE(MAX(revision_no), 0) + 1 FROM store_revisions WHERE store_id = s.id)';

async function applyPublication(db: D1Database, insert: D1PreparedStatement, storeId: string, current: string | null, newId: string) {
  const [created, activated] = await db.batch([
    insert,
    db.prepare(`
      UPDATE stores SET published_revision_id = ?, status = 'LIVE'
      WHERE id = ? AND published_revision_id IS ?
        AND EXISTS (SELECT 1 FROM store_revisions WHERE store_id = stores.id AND id = ?)
    `).bind(newId, storeId, current, newId),
  ]);
  return created.meta.changes === 1 && activated.meta.changes === 1;
}

export async function publishDraft(db: D1Database, store: SellerStore, userId: string, input: z.infer<typeof publishForm>) {
  if (input.draft !== store.revision || input.current !== store.publishedId) return 'conflict';
  const checks = publicationChecks(store);
  if (!checks.status || !checks.terms) return 'blocked';
  if (!checks.profile || !checks.draft) return 'incomplete';
  if (!store.draftChanged) return 'unchanged';

  const id = crypto.randomUUID();
  const insert = db.prepare(`
    INSERT INTO store_revisions (id, store_id, revision_no, name, config_json)
    SELECT ?, s.id, ${nextRevision}, ?, d.config_json
    FROM stores AS s ${storeOwnership}
    JOIN store_drafts AS d ON d.store_id = s.id
    WHERE ${writable} AND s.status IN ('DRAFT', 'LIVE') AND d.revision_no = ?
  `).bind(id, store.name, store.id, userId, input.current, trialTerms, input.draft);
  return await applyPublication(db, insert, store.id, input.current, id) ? 'published' : 'conflict';
}

export async function restoreRevision(db: D1Database, store: SellerStore, userId: string, input: z.infer<typeof restoreForm>) {
  if (store.status !== 'LIVE' || !store.termsAccepted) return 'blocked';
  if (store.publishedId !== input.current || input.source === input.current) return 'conflict';

  const source = await db.prepare(`
    SELECT name, config_json AS configJson FROM store_revisions WHERE store_id = ? AND id = ?
  `).bind(store.id, input.source).first<Snapshot>();
  if (!source) return 'missing';
  if (!storefrontConfig.safeParse(JSON.parse(source.configJson)).success) return 'incomplete';

  const id = crypto.randomUUID();
  const insert = db.prepare(`
    INSERT INTO store_revisions (id, store_id, revision_no, name, config_json)
    SELECT ?, s.id, ${nextRevision}, r.name, r.config_json
    FROM stores AS s ${storeOwnership}
    JOIN store_revisions AS r ON r.store_id = s.id AND r.id = ?
    WHERE ${writable} AND s.status = 'LIVE'
  `).bind(id, input.source, store.id, userId, input.current, trialTerms);
  return await applyPublication(db, insert, store.id, input.current, id) ? 'restored' : 'conflict';
}
