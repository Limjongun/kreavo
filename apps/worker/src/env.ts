import type { Context } from 'hono';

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
  Variables: { requestId: string };
};

export type RequestContext = Context<Env>;
