
const AUTH_PATHS =
  /^\/(?:login|register|forgot-password|reset-password|verify-email|check-email)(?:\/|\?|#|$)/;

/**
 * Validate a post-login redirect target:
 * same-site relative paths only (prevents open redirects).
 */
export function safeNext(next, fallback = "/") {
  if (typeof next !== "string" || !next.startsWith("/")) {
    return fallback;
  }

  // Reject protocol-relative URLs and backslash-based URL tricks.
  if (next.startsWith("//") || next.startsWith("/\\")) {
    return fallback;
  }

  // Reject ASCII control characters (0x00–0x1F).
  for (let i = 0; i < next.length; i += 1) {
    const code = next.charCodeAt(i);

    if (code <= 0x1f) {
      return fallback;
    }
  }

  // Prevent redirects back to authentication pages.
  if (AUTH_PATHS.test(next)) {
    return fallback;
  }

  return next;
}

export function pageItems(page, pages) {
  if (pages <= 7) {
    return Array.from({ length: pages }, (_, i) => i + 1);
  }

  const items = [1];
  const start = Math.max(2, page - 1);
  const end = Math.min(pages - 1, page + 1);

  if (start > 2) items.push("gap-start");

  for (let p = start; p <= end; p += 1) {
    items.push(p);
  }

  if (end < pages - 1) items.push("gap-end");

  items.push(pages);

  return items;
}
