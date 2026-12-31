// URL search params <-> admin users list state <-> API query. Pure functions (unit-tested).
export const DEFAULTS = {
  q: "",
  status: "all",
  verified: "all",
  role: "all",
  sort: "created_at",
  order: "desc",
  page: 1,
  size: 20,
};
export const SIZES = [10, 20, 50, 100];

export function readParams(sp) {
  const oneOf = (value, allowed, fallback) =>
    allowed.includes(value) ? value : fallback;
  const page = Number.parseInt(sp.get("page"), 10);
  const size = Number.parseInt(sp.get("size"), 10);
  return {
    q: (sp.get("q") ?? "").slice(0, 100),
    status: oneOf(
      sp.get("status"),
      ["all", "active", "inactive"],
      DEFAULTS.status,
    ),
    verified: oneOf(
      sp.get("verified"),
      ["all", "verified", "unverified"],
      DEFAULTS.verified,
    ),
    role: oneOf(sp.get("role"), ["all", "admin", "user"], DEFAULTS.role),
    sort: oneOf(
      sp.get("sort"),
      ["created_at", "updated_at", "email", "full_name"],
      DEFAULTS.sort,
    ),
    order: oneOf(sp.get("order"), ["asc", "desc"], DEFAULTS.order),
    page: Number.isFinite(page) && page > 0 ? page : 1,
    size: SIZES.includes(size) ? size : DEFAULTS.size,
  };
}

export function toApiQuery(p) {
  return {
    search: p.q.trim() || undefined,
    is_active: p.status === "all" ? undefined : p.status === "active",
    is_verified: p.verified === "all" ? undefined : p.verified === "verified",
    role: p.role === "all" ? undefined : p.role,
    sort_by: p.sort,
    order: p.order,
    page: p.page,
    page_size: p.size,
  };
}
