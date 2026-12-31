import { test } from "vitest";
import assert from "node:assert/strict";
import { ApiError, createApiClient } from "./client.js";
import { createTokenStore } from "./tokenStore.js";

const json = (status, body, headers = {}) =>
  new Response(body === undefined ? null : JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json", ...headers },
  });
const pair = (n, expires_in = 900) => ({
  access_token: `a${n}`,
  refresh_token: `r${n}`,
  token_type: "bearer",
  expires_in,
});

function setup(handler) {
  const calls = [];
  const store = createTokenStore("memory");
  store.set(pair(0));
  const client = createApiClient({
    baseUrl: "http://api.test/api/v1",
    tokenStore: store,
    timeoutMs: 500,
    fetchImpl: async (url, init) => {
      const path = url.replace("http://api.test/api/v1", "");
      const call = {
        path,
        method: init.method,
        auth: init.headers.Authorization,
        body: init.body && JSON.parse(init.body),
      };
      calls.push(call);
      return handler(call, calls);
    },
  });
  return { client, store, calls };
}

test("attaches the bearer token and parses JSON", async () => {
  const { client, calls } = setup(() => json(200, { id: 1 }));
  assert.deepEqual(await client.get("/users/me"), { id: 1 });
  assert.equal(calls[0].auth, "Bearer a0");
});

test("does not attach a token when auth is false", async () => {
  const { client, calls } = setup(() => json(200, {}));
  await client.post("/auth/login", { email: "x" }, { auth: false });
  assert.equal(calls[0].auth, undefined);
});

test("builds a query string and skips empty values", async () => {
  const { client, calls } = setup(() => json(200, {}));
  await client.get("/admin/users", {
    query: { search: "al", is_active: false, role: "", page: 2, x: undefined },
  });
  assert.equal(calls[0].path, "/admin/users?search=al&is_active=false&page=2");
});

test("maps the error envelope, request id and Retry-After", async () => {
  const { client } = setup(() =>
    json(
      429,
      {
        error: {
          code: "TOO_MANY_LOGIN_ATTEMPTS",
          message: "locked",
          request_id: "rid-1",
          details: null,
        },
      },
      { "Retry-After": "120" },
    ),
  );
  await assert.rejects(client.post("/auth/login", {}, { auth: false }), (e) => {
    assert.ok(e instanceof ApiError);
    assert.equal(e.code, "TOO_MANY_LOGIN_ATTEMPTS");
    assert.equal(e.status, 429);
    assert.equal(e.retryAfter, 120);
    assert.equal(e.requestId, "rid-1");
    return true;
  });
});

test("keeps validation details", async () => {
  const details = [
    {
      location: ["body", "new_password"],
      message: "too short",
      type: "string_too_short",
    },
  ];
  const { client } = setup(() =>
    json(422, {
      error: {
        code: "VALIDATION_ERROR",
        message: "bad",
        request_id: null,
        details,
      },
    }),
  );
  await assert.rejects(
    client.post("/x", {}),
    (e) =>
      e.code === "VALIDATION_ERROR" &&
      e.details[0].location[1] === "new_password",
  );
});

test("handles 204 with an empty body", async () => {
  const { client } = setup(() => new Response(null, { status: 204 }));
  assert.equal(await client.delete("/admin/users/1"), undefined);
});

test("survives a non-JSON error body (proxy HTML)", async () => {
  const { client } = setup(
    () => new Response("<html>Bad gateway</html>", { status: 502 }),
  );
  await assert.rejects(
    client.get("/x"),
    (e) => e.code === "HTTP_502" && e.status === 502,
  );
});

test("exposes the raw body of non-envelope errors (health 503)", async () => {
  const { client } = setup(() =>
    json(503, {
      status: "not_ready",
      database: "unavailable",
      redis: "connected",
    }),
  );
  await assert.rejects(
    client.get("/health/ready", { auth: false }),
    (e) => e.status === 503 && e.body.status === "not_ready",
  );
});

test("INVALID_TOKEN -> one refresh -> one retry with the new token", async () => {
  const { client, store, calls } = setup((call) => {
    if (call.path === "/auth/refresh") return json(200, pair(1));
    if (call.auth === "Bearer a0")
      return json(401, {
        error: { code: "INVALID_TOKEN", message: "expired" },
      });
    return json(200, { ok: true });
  });
  assert.deepEqual(await client.get("/users/me"), { ok: true });
  assert.deepEqual(
    calls.map((c) => c.path),
    ["/users/me", "/auth/refresh", "/users/me"],
  );
  assert.equal(calls[1].body.refresh_token, "r0");
  assert.equal(store.get().refresh, "r1");
});

test("five concurrent 401s share ONE refresh (rotating tokens must never be reused)", async () => {
  let refreshCount = 0;
  const { client, calls } = setup(async (call) => {
    if (call.path === "/auth/refresh") {
      refreshCount += 1;
      await new Promise((r) => setTimeout(r, 30));
      return json(200, pair(1));
    }
    if (call.auth === "Bearer a0")
      return json(401, {
        error: { code: "INVALID_TOKEN", message: "expired" },
      });
    return json(200, { ok: true });
  });
  const results = await Promise.all(
    Array.from({ length: 5 }, () => client.get("/users/me")),
  );
  assert.equal(results.length, 5);
  assert.equal(refreshCount, 1);
  assert.equal(calls.filter((c) => c.path === "/auth/refresh").length, 1);
});

test("refresh rejected -> tokens cleared and session-expired handler fires", async () => {
  let expired = 0;
  const { client, store } = setup((call) => {
    if (call.path === "/auth/refresh")
      return json(401, {
        error: { code: "INVALID_REFRESH_TOKEN", message: "no" },
      });
    return json(401, { error: { code: "INVALID_TOKEN", message: "expired" } });
  });
  client.setSessionExpiredHandler(() => (expired += 1));
  await assert.rejects(
    client.get("/users/me"),
    (e) => e.code === "INVALID_REFRESH_TOKEN",
  );
  assert.equal(expired, 1);
  assert.equal(store.get(), null);
});

test("a network failure during refresh does NOT sign the user out", async () => {
  let expired = 0;
  const { client, store } = setup((call) => {
    if (call.path === "/auth/refresh") throw new TypeError("fetch failed");
    return json(401, { error: { code: "INVALID_TOKEN", message: "expired" } });
  });
  client.setSessionExpiredHandler(() => (expired += 1));
  await assert.rejects(
    client.get("/users/me"),
    (e) => e.code === "NETWORK_ERROR",
  );
  assert.equal(expired, 0);
  assert.equal(store.get().refresh, "r0");
});

test("refreshes proactively when the access token is about to expire", async () => {
  const { client, store, calls } = setup((call) =>
    call.path === "/auth/refresh"
      ? json(200, pair(1))
      : json(200, { ok: true }),
  );
  store.set(pair(0, 5)); // 5 seconds left, skew is 20s
  await client.get("/users/me");
  assert.deepEqual(
    calls.map((c) => c.path),
    ["/auth/refresh", "/users/me"],
  );
  assert.equal(calls[1].auth, "Bearer a1");
});

test("a restored session (refresh token only) refreshes before the first call", async () => {
  const { client, store, calls } = setup((call) =>
    call.path === "/auth/refresh"
      ? json(200, pair(2))
      : json(200, { ok: true }),
  );
  store.clear();
  store.set({ access_token: null, refresh_token: "r-saved", expires_in: 0 });
  await client.get("/users/me");
  assert.equal(calls[0].body.refresh_token, "r-saved");
  assert.equal(calls[1].auth, "Bearer a2");
});

test("does not retry forever: second INVALID_TOKEN is surfaced", async () => {
  const { client, calls } = setup((call) =>
    call.path === "/auth/refresh"
      ? json(200, pair(1))
      : json(401, { error: { code: "INVALID_TOKEN", message: "x" } }),
  );
  await assert.rejects(
    client.get("/users/me"),
    (e) => e.code === "INVALID_TOKEN",
  );
  assert.equal(calls.filter((c) => c.path === "/users/me").length, 2);
});

test("ACCESS_FORBIDDEN never triggers a refresh or logout", async () => {
  const { client, calls, store } = setup(() =>
    json(403, { error: { code: "ACCESS_FORBIDDEN", message: "no" } }),
  );
  await assert.rejects(
    client.get("/admin/users"),
    (e) => e.code === "ACCESS_FORBIDDEN",
  );
  assert.equal(calls.length, 1);
  assert.ok(store.get());
});

test("maps network errors and timeouts", async () => {
  const net = setup(() => {
    throw new TypeError("fetch failed");
  });
  await assert.rejects(net.client.get("/x"), (e) => e.code === "NETWORK_ERROR");

  const slow = createApiClient({
    baseUrl: "http://api.test",
    tokenStore: createTokenStore("memory"),
    timeoutMs: 20,
    fetchImpl: (_url, init) =>
      new Promise((_res, rej) =>
        init.signal.addEventListener("abort", () =>
          rej(new DOMException("aborted", "AbortError")),
        ),
      ),
  });
  await assert.rejects(
    slow.get("/x", { auth: false }),
    (e) => e.code === "TIMEOUT",
  );
});

test("caller cancellation is rethrown as AbortError (not shown as a failure)", async () => {
  const ac = new AbortController();
  const client = createApiClient({
    baseUrl: "http://api.test",
    tokenStore: createTokenStore("memory"),
    timeoutMs: 1000,
    fetchImpl: (_url, init) =>
      new Promise((_res, rej) =>
        init.signal.addEventListener("abort", () =>
          rej(new DOMException("aborted", "AbortError")),
        ),
      ),
  });
  const p = client.get("/x", { auth: false, signal: ac.signal });
  ac.abort();
  await assert.rejects(p, (e) => e.name === "AbortError");
});

test("session-storage mode persists only the refresh token", () => {
  const mem = new Map();
  const storage = {
    getItem: (k) => mem.get(k) ?? null,
    setItem: (k, v) => mem.set(k, v),
    removeItem: (k) => mem.delete(k),
  };
  const a = createTokenStore("session", storage);
  a.set(pair(7));
  assert.deepEqual([...mem.values()], ["r7"]);
  const b = createTokenStore("session", storage);
  assert.equal(b.get().refresh, "r7");
  assert.equal(b.get().access, null);
  b.clear();
  assert.equal(mem.size, 0);
});

test("sends locale and idempotency headers on requests", async () => {
  let observed;
  const client = createApiClient({
    baseUrl: "http://api.test",
    tokenStore: createTokenStore("memory"),
    locale: "pt-BR",
    fetchImpl: async (_url, init) => {
      observed = init.headers;
      return json(200, { ok: true });
    },
  });
  await client.post(
    "/appointments",
    { slot_id: "slot-1" },
    { auth: false, idempotencyKey: "booking-key-1" },
  );
  assert.equal(observed["Accept-Language"], "pt-BR");
  assert.equal(observed["Idempotency-Key"], "booking-key-1");
});
