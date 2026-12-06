/**
 * Preferencia del recordatorio. La notificación real del sistema llegará
 * con la app nativa. Aquí, si el navegador lo permite y la persona lo pide,
 * se avisa solo con la página abierta. Apagado por defecto.
 */

export function reminderSettings(raw) {
  const hour = Math.round(Number(raw?.reminderHour));
  return {
    reminder: raw?.reminder === true,
    reminderHour: hour >= 0 && hour <= 23 ? hour : 18,
  };
}

/** ¿Toca avisar ahora? Una vez por día, a la hora elegida, y solo si está encendido. */
export function reminderDue({ reminder, reminderHour, hour, sentKey, today }) {
  if (!reminder) return false;
  if (sentKey === today) return false;
  return hour === reminderHour;
}

export function maybeNotify({ reminder, title, body }) {
  const NotificationAPI = globalThis.Notification;
  if (!reminder || typeof NotificationAPI === "undefined") return "unsupported";
  if (NotificationAPI.permission !== "granted") return "silent";
  try {
    const note = new NotificationAPI(title, { body, silent: true });
    return note ? "shown" : "silent";
  } catch {
    return "silent";
  }
}
