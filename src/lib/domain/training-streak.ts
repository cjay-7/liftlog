import { weeklySummary } from "./weekly-summary";
import type { Session } from "./types";

/** Regular (non-deload) sessions a week needs to keep the streak going. */
export const STREAK_MIN_SESSIONS = 2;

const WEEK_MS = 7 * 24 * 60 * 60 * 1000;

/**
 * How many consecutive weeks, counting back from the week that starts on
 * `weekStart` (included), have at least `STREAK_MIN_SESSIONS` non-deload
 * sessions. The first week with fewer ends the streak, so a `weekStart` week
 * that falls short gives 0. Throws a `RangeError` if `weekStart` is not a real
 * Monday in `YYYY-MM-DD` form.
 */
export function trainingStreak(
  sessions: readonly Session[],
  weekStart: string,
): number {
  let streak = 0;
  let current = weekStart;
  // weeklySummary validates the first weekStart, so the date maths below is
  // safe. It stops at the first short week, so the loop ends once the
  // sessions run out.
  while (weeklySummary(sessions, current).sessions >= STREAK_MIN_SESSIONS) {
    streak += 1;
    current = new Date(new Date(`${current}T00:00:00Z`).getTime() - WEEK_MS)
      .toISOString()
      .slice(0, 10);
  }
  return streak;
}
