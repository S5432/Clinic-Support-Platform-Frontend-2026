// Framework-free HTTP client for the FastAPI backend (no React / Vite imports, so it is unit-testable).
//  - JSON in / JSON out, the backend's error envelope -> ApiError
//  - attaches the Bearer access token
//  - SINGLE-FLIGHT refresh: refresh tokens rotate, so the same token must never be sent twice
//  - proactive refresh shortly before the access token expires, and one retry after INVALID_TOKEN
//  - request timeout + network failure mapped to ApiError codes (TIMEOUT / NETWORK_ERROR)

export class ApiError extends Error {
  constructor({
    status = 0,
    code = "UNKNOWN_ERROR",
    message = "Request failed",
    requestId = null,
    details = null,
    retryAfter = null,
    body = null,
  }) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
    this.requestId = requestId;
    this.details = details; // validation errors: [{ location, message, type }]
    this.retryAfter = retryAfter; // seconds, from the Retry-After header
    this.body = body; // raw parsed JSON body (needed for /health/ready which is not an error envelope)
  }
}

function parseRetryAfter(value) {
  if (value === null || value === undefined || value === "") return null;
  const seconds = Number(value);
  return Number.isFinite(seconds) && seconds >= 0 ? Math.ceil(seconds) : null;
}

function buildQuery(query) {
  if (!query) return "";
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(query)) {
    if (value === undefined || value === null || value === "") continue;
    params.append(key, String(value));
  }
  const qs = params.toString();
  return qs ? `?${qs}` : "";
}

async function parseResponse(res) {
  if (res.status === 204) return undefined;
  const text = await res.text();
  let body = null;
  if (text) {
    try {
      body = JSON.parse(text);
    } catch {
      body = null; // e.g. an HTML error page from a proxy
    }
  }
  if (res.ok) return body;

  const envelope = body && typeof body === "object" ? body.error : null;
  throw new ApiError({
    status: res.status,
    code: envelope?.code ?? `HTTP_${res.status}`,
    message: envelope?.message ?? (res.statusText || "Request failed"),
    requestId: envelope?.request_id ?? res.headers.get("X-Request-ID"),
    details: envelope?.details ?? null,
    retryAfter: parseRetryAfter(res.headers.get("Retry-After")),
    body,
  });
}

export function createApiClient({
  baseUrl,
  tokenStore,
  timeoutMs = 20000,
  fetchImpl,
  refreshSkewMs = 20000,
  locale = "en",
  authMode = "body",
}) {
  // const doFetch = fetchImpl ?? ((...args) => globalThis.fetch(...args));
  // let onSessionExpired = () => {};
  // let refreshing = null; // single-flight guard

  const doFetch = fetchImpl ?? ((...args) => globalThis.fetch(...args));

  let onSessionExpired = () => {};
  let refreshing = null; // single-flight refresh guard
  let csrfToken = null; // cached CSRF token for cookie-based authentication

  async function send(
    path,
    {
      method = "GET",
      body,
      query,
      token,
      signal,
      idempotencyKey,
      csrf = false,
    } = {},
  ) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    const onExternalAbort = () => controller.abort();
    if (signal) {
      if (signal.aborted) controller.abort();
      else signal.addEventListener("abort", onExternalAbort, { once: true });
    }

    try {
      const res = await doFetch(`${baseUrl}${path}${buildQuery(query)}`, {
        method,
        headers: {
          Accept: "application/json",
          "Accept-Language": typeof locale === "function" ? locale() : locale,
          ...(body !== undefined && { "Content-Type": "application/json" }),
          ...(token && { Authorization: `Bearer ${token}` }),
          ...(idempotencyKey && { "Idempotency-Key": idempotencyKey }),
          ...(csrf && csrfToken && { "X-CSRF-Token": csrfToken }),
        },
        body: body !== undefined ? JSON.stringify(body) : undefined,
        signal: controller.signal,
        cache: "no-store",
        credentials: authMode === "cookie" ? "include" : "omit",
      });
      return await parseResponse(res);
    } catch (err) {
      if (err instanceof ApiError) throw err;
      if (err?.name === "AbortError") {
        if (signal?.aborted) throw err; // cancelled by the caller (e.g. React Query) - not an error to show
        throw new ApiError({
          code: "TIMEOUT",
          message: "The request took too long.",
        });
      }
      throw new ApiError({
        code: "NETWORK_ERROR",
        message: "Cannot reach the server.",
      });
    } finally {
      clearTimeout(timer);
      signal?.removeEventListener("abort", onExternalAbort);
    }
  }

  async function loadCsrfToken() {
    if (csrfToken) return csrfToken;
    const result = await send("/auth/csrf", { method: "GET" });
    csrfToken = result?.csrf_token ?? result?.token ?? null;
    if (!csrfToken)
      throw new ApiError({
        code: "CSRF_TOKEN_MISSING",
        message: "The server did not provide a CSRF token.",
      });
    return csrfToken;
  }

  function refreshTokens() {
    const current = tokenStore?.get?.();
    if (authMode !== "cookie" && !current?.refresh) {
      return Promise.reject(
        new ApiError({
          status: 401,
          code: "INVALID_TOKEN",
          message: "Not signed in.",
        }),
      );
    }
    if (!refreshing) {
      refreshing = (async () => {
        try {
          if (authMode === "cookie") await loadCsrfToken();
          const pair = await send("/auth/refresh", {
            method: "POST",
            ...(authMode === "cookie"
              ? { csrf: true }
              : { body: { refresh_token: current.refresh } }),
          });
          if (authMode === "body") tokenStore.set(pair);
        } catch (err) {
          // Only a server-side rejection ends the session. A network blip or a 429/5xx must NOT sign the user out.
          if (
            err instanceof ApiError &&
            (err.code === "INVALID_REFRESH_TOKEN" || err.status === 401)
          ) {
            tokenStore?.clear?.();
            csrfToken = null;
            onSessionExpired();
          }
          throw err;
        } finally {
          refreshing = null;
        }
      })();
    }
    return refreshing;
  }

  async function ensureFreshAccess() {
    if (authMode === "cookie") return;
    const t = tokenStore?.get?.();
    if (t?.refresh && (!t.access || t.expiresAt - Date.now() < refreshSkewMs)) {
      await refreshTokens();
    }
  }

  async function request(path, options = {}, retried = false) {
    const { auth = true, ...requestOptions } = options;
    if (auth) await ensureFreshAccess();
    if (
      authMode === "cookie" &&
      !["GET", "HEAD", "OPTIONS"].includes(requestOptions.method ?? "GET")
    ) {
      await loadCsrfToken();
    }
    try {
      return await send(path, {
        ...requestOptions,
        csrf:
          authMode === "cookie" &&
          !["GET", "HEAD", "OPTIONS"].includes(requestOptions.method ?? "GET"),
        token: auth && authMode === "body" ? tokenStore?.get?.()?.access : null,
      });
    } catch (err) {
      if (
        auth &&
        !retried &&
        err instanceof ApiError &&
        err.code === "INVALID_TOKEN" &&
        (authMode === "cookie" || tokenStore?.hasRefresh?.())
      ) {
        await refreshTokens(); // all concurrent callers share ONE refresh
        return request(path, options, true); // retry exactly once
      }
      throw err;
    }
  }

  return {
    request,
    get: (path, options) => request(path, { ...options, method: "GET" }),
    post: (path, body, options) =>
      request(path, { ...options, method: "POST", body }),
    patch: (path, body, options) =>
      request(path, { ...options, method: "PATCH", body }),
    delete: (path, options) => request(path, { ...options, method: "DELETE" }),
    put: (path, body, options) =>
      request(path, { ...options, method: "PUT", body }),
    refreshTokens,
    setSessionExpiredHandler(fn) {
      onSessionExpired = typeof fn === "function" ? fn : () => {};
    },
  };
}
