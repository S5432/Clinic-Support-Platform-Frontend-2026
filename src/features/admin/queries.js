export const adminKeys = {
  lists: ["admin", "users", "list"],
  list: (params) => ["admin", "users", "list", params],
  detail: (id) => ["admin", "users", "detail", id],
  stats: ["admin", "stats"],
};
