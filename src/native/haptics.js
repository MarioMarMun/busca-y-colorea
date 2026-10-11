/**
 * Hápticos. En la web usa navigator.vibrate.
 * En la app de iOS, el plugin de Capacitor (UIImpactFeedbackGenerator).
 */

const IMPACT = {
  light: 10,
  medium: 16,
  heavy: 28,
};

export function vibrate(pattern, env = globalThis) {
  const nav = env.navigator;
  if (typeof nav?.vibrate !== "function") return false;
  try {
    return nav.vibrate(pattern) !== false;
  } catch {
    return false;
  }
}

export function haptic(pattern, env = globalThis) {
  const native = env.Capacitor?.isNativePlatform?.();
  if (native) {
    const style = Array.isArray(pattern) ? "medium" : "light";
    import("@capacitor/haptics")
      .then(({ Haptics, ImpactStyle }) => {
        const map = {
          light: ImpactStyle.Light,
          medium: ImpactStyle.Medium,
          heavy: ImpactStyle.Heavy,
        };
        return Haptics.impact({ style: map[style] || ImpactStyle.Light });
      })
      .catch(() => vibrate(pattern, env));
    return true;
  }
  const webPattern = pattern ?? IMPACT.light;
  return vibrate(webPattern, env);
}
