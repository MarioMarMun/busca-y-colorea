/** Premios sencillos de racha. Perder un día la pone a cero (lo calcula streakEnding). */

export const STREAK_GIFTS = [
  { id: "racha-3", days: 3, stars: 3 },
  { id: "racha-7", days: 7, stars: 8 },
  { id: "racha-30", days: 30, stars: 20 },
];

export function giftsDue(streak, seen) {
  const known = new Set(seen || []);
  return STREAK_GIFTS.filter((gift) => streak >= gift.days && !known.has(gift.id));
}

/** Suma las estrellas de regalo y marca los hitos como vistos. No toca las del nivel. */
export function applyStreakGifts(progress, streak) {
  const due = giftsDue(streak, progress?.seen);
  if (!due.length) return { progress, gifts: [] };
  const seen = [...(progress.seen || [])];
  let bonus = Number(progress.bonus) || 0;
  for (const gift of due) {
    seen.push(gift.id);
    bonus += gift.stars;
  }
  return { progress: { ...progress, seen, bonus }, gifts: due };
}
