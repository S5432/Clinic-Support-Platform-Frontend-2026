import { useEffect, useState } from "react";

/**
 * Reads ?token=... once and removes it from the address bar / history right away
 * (tokens must not linger in the URL - docs/FRONTEND_GUIDE.md section 6.1).
 * The value is captured in state, so it survives the URL being cleaned.
 */
export function useUrlToken() {
  const [token] = useState(
    () => new URLSearchParams(window.location.search).get("token") ?? "",
  );

  useEffect(() => {
    if (new URLSearchParams(window.location.search).has("token")) {
      window.history.replaceState(
        window.history.state,
        "",
        window.location.pathname + window.location.hash,
      );
    }
  }, []);

  return token;
}
