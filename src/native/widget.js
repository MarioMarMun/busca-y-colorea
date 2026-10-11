/**
 * Lo que mostraría el widget del reto y la racha.
 * En la web se guarda en el teléfono. En iOS, un plugin lo copia
 * al App Group para el WidgetKit.
 */

import { streakEnding, streakLabel } from "../daily.js";

export const WIDGET_KEY = "busca-widget";

export function widgetPayload(progress, today) {
  const dates = progress?.daily || [];
  const streak = streakEnding(dates, today);
  const todayDone = dates.includes(today);
  return {
    streak,
    todayDone,
    title: todayDone ? "Reto de hoy hecho" : "Reto de hoy",
    subtitle: streakLabel(streak, todayDone),
  };
}

export function publishWidget(progress, today, env = globalThis) {
  const payload = widgetPayload(progress, today);
  try {
    env.localStorage?.setItem(WIDGET_KEY, JSON.stringify(payload));
  } catch {
    /* sin almacenamiento */
  }
  const plugin = env.Capacitor?.Plugins?.DailyWidget;
  if (plugin?.setPayload) {
    Promise.resolve(plugin.setPayload(payload)).catch(() => {});
  }
  return payload;
}
