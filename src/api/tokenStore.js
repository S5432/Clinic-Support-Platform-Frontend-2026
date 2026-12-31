// Holds the session tokens.
//  - The ACCESS token is only ever kept in memory.
//  - The REFRESH token is kept in memory, and (opt-in, mode "session") mirrored to sessionStorage so a
//    page reload does not sign the user out. localStorage is deliberately not offered: it is shared by
//    all tabs, and refresh tokens ROTATE, so two tabs refreshing at once would trip the backend's
//    token-theft detection and sign the user out everywhere.

const STORAGE_KEY = "sv.refresh";

function safeStorage(storage) {
  try {
    return storage ?? globalThis.sessionStorage ?? null;
  } catch {
    return null; // storage blocked (privacy mode)
  }
}

export function createTokenStore(mode = "memory", storageArg) {
  const storage = mode === "session" ? safeStorage(storageArg) : null;
  let tokens = null; // { access: string|null, refresh: string, expiresAt: number (ms epoch) }

  if (storage) {
    try {
      const refresh = storage.getItem(STORAGE_KEY);
      if (refresh) tokens = { access: null, refresh, expiresAt: 0 };
    } catch {
      /* ignore */
    }
  }

  return {
    mode,
    get: () => tokens,
    hasRefresh: () => Boolean(tokens?.refresh),
    /** Accepts the backend's TokenPair ({ access_token, refresh_token, expires_in }). */
    set(pair) {
      tokens = {
        access: pair.access_token,
        refresh: pair.refresh_token,
        expiresAt: Date.now() + Number(pair.expires_in ?? 0) * 1000,
      };
      if (storage) {
        try {
          storage.setItem(STORAGE_KEY, pair.refresh_token);
        } catch {
          /* ignore */
        }
      }
    },
    clear() {
      tokens = null;
      if (storage) {
        try {
          storage.removeItem(STORAGE_KEY);
        } catch {
          /* ignore */
        }
      }
    },
  };
}
