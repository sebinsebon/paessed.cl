/** Presentation only. The learning engine remains the source of actual streaks and goals. */
export function streakVisual(days: number | null, today: number | null, goal: number | null) {
  const progress = today === null || goal === null || goal <= 0 ? 0 : Math.max(0, Math.min(1, today / goal));
  const tier = days === null ? "unknown" : days === 0 ? "ash" : days >= 30 ? "legend" : days >= 15 ? "blaze" : days >= 7 ? "warm" : "spark";
  return { progress, tier, full: progress === 1 };
}
