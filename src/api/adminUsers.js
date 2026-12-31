import { http } from "./http.js";

export const listUsers = (query, signal) =>
  http.get("/admin/users", { query, signal });
export const getUser = (id, signal) =>
  http.get(`/admin/users/${encodeURIComponent(id)}`, { signal });
export const deactivateUser = (id) =>
  http.patch(`/admin/users/${encodeURIComponent(id)}/deactivate`);
export const activateUser = (id) =>
  http.patch(`/admin/users/${encodeURIComponent(id)}/activate`);
export const deleteUser = (id) =>
  http.delete(`/admin/users/${encodeURIComponent(id)}`);
