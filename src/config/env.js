// Central public configuration. Runtime values override build-time values.
const runtime = {
  ...((typeof window !== "undefined" && window.__APP_CONFIG__) || {}),
};
runtime.API_BASE_URL = runtime.API_BASE_URL ?? runtime.API_URL;
const build = {
  API_BASE_URL:
    import.meta.env.VITE_API_BASE_URL ?? import.meta.env.VITE_API_URL,
  DEFAULT_LOCALE: import.meta.env.VITE_DEFAULT_LOCALE,
  AUTH_MODE: import.meta.env.VITE_AUTH_MODE,
  TOKEN_STORAGE: import.meta.env.VITE_TOKEN_STORAGE,
  REQUEST_TIMEOUT_MS: import.meta.env.VITE_REQUEST_TIMEOUT_MS,
  RESEND_COOLDOWN_SECONDS: import.meta.env.VITE_RESEND_COOLDOWN_SECONDS,
  SUPPORT_EMAIL: import.meta.env.VITE_SUPPORT_EMAIL,
  APP_NAME: import.meta.env.VITE_APP_NAME,
};
function pick(key, fallback) {
  const value = runtime[key] ?? build[key];
  return value === undefined || value === null || value === ""
    ? fallback
    : value;
}
function positiveInt(value, fallback) {
  const parsed = Number.parseInt(String(value), 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
}
const authMode = String(pick("AUTH_MODE", "body")).toLowerCase();
const tokenStorage = String(pick("TOKEN_STORAGE", "memory")).toLowerCase();
export const env = Object.freeze({
  API_BASE_URL: String(pick("API_BASE_URL", "/api/v1")).replace(/\/+$/, ""),
  DEFAULT_LOCALE: String(pick("DEFAULT_LOCALE", "en")),
  AUTH_MODE: authMode === "cookie" ? "cookie" : "body",
  TOKEN_STORAGE: tokenStorage === "session" ? "session" : "memory",
  REQUEST_TIMEOUT_MS: positiveInt(pick("REQUEST_TIMEOUT_MS", 20000), 20000),
  RESEND_COOLDOWN_SECONDS: positiveInt(pick("RESEND_COOLDOWN_SECONDS", 60), 60),
  SUPPORT_EMAIL: String(pick("SUPPORT_EMAIL", "")),
  APP_NAME: String(pick("APP_NAME", "CareLingua")),
  IS_DEV: Boolean(import.meta.env.DEV),
});
