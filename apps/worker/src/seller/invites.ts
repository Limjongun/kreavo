/**
 * Extra trial invitations stored in D1. They extend the static
 * SELLER_GOOGLE_ALLOWED_EMAILS secret without having to overwrite it.
 */
export async function inviteEmails(db: D1Database) {
  const { results } = await db.prepare('SELECT email FROM seller_invites').all<{ email: string }>();
  return new Set(results.map(row => row.email));
}

export async function hasSellerInvite(db: D1Database, email: string) {
  const row = await db.prepare('SELECT 1 AS found FROM seller_invites WHERE email = ?').bind(email).first<{ found: number }>();
  return Boolean(row);
}
