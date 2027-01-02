/** Presentation only. The learning engine remains the source of actual streaks and goals. */
export function streakVisual(days: number | null, today: number | null, goal: number | null) {
  const progress = today === null || goal === null || goal <= 0 ? 0 : Math.max(0, Math.min(1, today / goal));
  const tier = days === null ? "unknown" : days === 0 ? "ash" : days >= 30 ? "legend" : days >= 15 ? "blaze" : days >= 7 ? "warm" : "spark";
  return { progress, tier, full: progress === 1 };
}

export type StreakVisualStats = { days: number | null; today: number | null; goal: number | null };
export type StreakCelebration = "spark" | "warm" | "blaze" | "legend" | "century";

/** Only celebrate a newly completed daily goal or a newly recorded streak day.
 * Loading, remounting, routine sync and resetting the daily goal are not unlocks.
 */
export function streakCelebration(previous: StreakVisualStats | null, current: StreakVisualStats): StreakCelebration | null {
  if (!previous || previous.days === null || previous.today === null || previous.goal === null ||
      current.days === null || current.today === null || current.goal === null || current.days < 1) return null;
  const before = streakVisual(previous.days, previous.today, previous.goal);
  const after = streakVisual(current.days, current.today, current.goal);
  if (!after.full || current.days < previous.days || (current.days === previous.days && (before.full || current.today <= previous.today))) return null;
  if (current.days >= 100) return "century";
  if (current.days >= 30) return "legend";
  if (current.days >= 15) return "blaze";
  if (current.days >= 7) return "warm";
  return "spark";
}

export function streakFillBoundary(progress: number) {
  return progress <= 0 ? "118%" : progress >= 1 ? "-18%" : `${(1 - progress) * 100}%`;
}
