import { env } from "../config/env.js";
import { i18n } from "../i18n.ts";
import { createApiClient } from "./client.js";
import { createTokenStore } from "./tokenStore.js";

export const tokenStore = createTokenStore(env.TOKEN_STORAGE);

export const http = createApiClient({
  baseUrl: env.API_BASE_URL,
  tokenStore,
  timeoutMs: env.REQUEST_TIMEOUT_MS,
  locale: () => i18n.language || env.DEFAULT_LOCALE,
  authMode: env.AUTH_MODE,
});
