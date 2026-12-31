export function getNotificationItems(response) {
  if (Array.isArray(response)) return response;
  if (Array.isArray(response?.items)) return response.items;
  if (Array.isArray(response?.notifications)) return response.notifications;
  return [];
}

export function getUnreadCount(response) {
  const value = response?.unread_count ?? response?.count ?? 0;
  return Number.isFinite(Number(value)) ? Math.max(0, Number(value)) : 0;
}

export function notificationTitle(item) {
  return (
    item?.title ||
    item?.subject ||
    item?.event_type?.replaceAll("_", " ") ||
    "Notification"
  );
}

export function notificationMessage(item) {
  return item?.body || item?.message || item?.description || "";
}
