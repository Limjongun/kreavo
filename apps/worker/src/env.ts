import type { Context } from 'hono';
import type { SellerStore } from './seller/stores';

export type Env = {
  Bindings: {
    DB: D1Database;
    ASSETS: Fetcher;
    APP_ENV: 'local' | 'trial';
    APP_ORIGIN?: string;
    SELLER_GOOGLE_CLIENT_ID?: string;
    SELLER_GOOGLE_CLIENT_SECRET?: string;
    SELLER_GOOGLE_ALLOWED_EMAILS?: string;
    SELLER_OAUTH_COOKIE_KEY?: string;
  };
  Variables: { requestId: string; sellerStore: SellerStore; sellerUser: { id: string; expiresAt: number } };
};

export type RequestContext = Context<Env>;
