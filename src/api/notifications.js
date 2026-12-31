import { http } from "./http.js";

const base = "/notifications";
export const listNotifications = (
  { unreadOnly = false, limit = 50 } = {},
  signal,
) =>
  http.get(base, {
    query: { unread_only: unreadOnly || undefined, limit },
    signal,
  });
export const getUnreadNotificationCount = (signal) =>
  http.get(`${base}/unread-count`, { signal });
export const markNotificationRead = (id) =>
  http.post(`${base}/${encodeURIComponent(id)}/read`);
export const markAllNotificationsRead = () => http.post(`${base}/read-all`);
export const getNotificationPreferences = (signal) =>
  http.get(`${base}/preferences`, { signal });
export const updateNotificationPreferences = (payload) =>
  http.patch(`${base}/preferences`, payload);
