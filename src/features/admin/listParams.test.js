import { test } from "vitest";
import assert from "node:assert/strict";
import { DEFAULTS, readParams, toApiQuery } from "./listParams.js";

const sp = (q) => new URLSearchParams(q);

test("empty URL gives defaults", () => {
  assert.deepEqual(readParams(sp("")), DEFAULTS);
});

test("invalid / hostile values fall back to defaults", () => {
  const p = readParams(
    sp("status=hax&role=root&sort=password&order=sideways&page=-4&size=9999"),
  );
  assert.equal(p.status, "all");
  assert.equal(p.role, "all");
  assert.equal(p.sort, "created_at");
  assert.equal(p.order, "desc");
  assert.equal(p.page, 1);
  assert.equal(p.size, 20);
  assert.equal(readParams(sp("page=abc")).page, 1);
  assert.equal(readParams(sp(`q=${"x".repeat(300)}`)).q.length, 100);
});

test("valid values are kept", () => {
  const p = readParams(
    sp(
      "q=ann&status=inactive&verified=unverified&role=admin&sort=email&order=asc&page=3&size=50",
    ),
  );
  assert.deepEqual(p, {
    q: "ann",
    status: "inactive",
    verified: "unverified",
    role: "admin",
    sort: "email",
    order: "asc",
    page: 3,
    size: 50,
  });
});

test("toApiQuery maps filters to backend parameters and omits 'all'", () => {
  assert.deepEqual(toApiQuery(DEFAULTS), {
    search: undefined,
    is_active: undefined,
    is_verified: undefined,
    role: undefined,
    sort_by: "created_at",
    order: "desc",
    page: 1,
    page_size: 20,
  });
  const q = toApiQuery({
    ...DEFAULTS,
    q: " ann ",
    status: "inactive",
    verified: "verified",
    role: "user",
    page: 2,
    size: 10,
  });
  assert.equal(q.search, "ann");
  assert.equal(q.is_active, false);
  assert.equal(q.is_verified, true);
  assert.equal(q.role, "user");
  assert.equal(q.page, 2);
  assert.equal(q.page_size, 10);
});
