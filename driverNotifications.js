export const notificationKey = notification => String(notification?.id ||
  [notification?.title, notification?.message, notification?.createdAt].filter(Boolean).join('|'));

export function parseNotificationKeys(raw) {
  try {
    const keys = JSON.parse(raw || '[]');
    return Array.isArray(keys) ? keys.filter(key => typeof key === 'string') : [];
  } catch (_) { return []; }
}

export function collectNotifications(rows, dismissedKeys, seenKeys) {
  const dismissed = new Set(dismissedKeys), seen = new Set(seenKeys), listed = new Set();
  const visible = (Array.isArray(rows) ? rows : []).filter(notification => {
    const key = notificationKey(notification);
    if (!key || dismissed.has(key) || listed.has(key)) return false;
    listed.add(key);
    return true;
  });
  return {visible, fresh: visible.filter(notification => !notification.readAt && !seen.has(notificationKey(notification)))};
}
