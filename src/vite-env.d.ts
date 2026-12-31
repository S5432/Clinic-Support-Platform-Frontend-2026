/// <reference types="vite/client" />

interface Window {
  __APP_CONFIG__?: {
    API_BASE_URL?: string;
    DEFAULT_LOCALE?: string;
    AUTH_MODE?: "body" | "cookie";
    TOKEN_STORAGE?: "memory" | "session";
    REQUEST_TIMEOUT_MS?: string | number;
  };
}
