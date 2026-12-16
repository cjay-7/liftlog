import { weeklySummary } from "./weekly-summary";
import type { Session } from "./types";

/** Regular (non-deload) sessions a week needs to keep the streak going. */
export const STREAK_MIN_SESSIONS = 2;

const WEEK_MS = 7 * 24 * 60 * 60 * 1000;

/**
 * How many consecutive weeks, counting back from the week that starts on
 * `weekStart` (included), have at least `STREAK_MIN_SESSIONS` non-deload
 * sessions. A week with any deload session is skipped: it neither adds to the
 * streak nor ends it. Any other week with fewer sessions, including an empty
 * one, ends the streak, so a `weekStart` week that falls short gives 0. Every
 * session counts, even two on the same date, and the in-progress week counts
 * like any other. Throws a `RangeError` if `weekStart` is not a real Monday in
 * `YYYY-MM-DD` form.
 */
export function trainingStreak(
  sessions: readonly Session[],
  weekStart: string,
): number {
  let streak = 0;
  let current = weekStart;
  // weeklySummary validates the first weekStart, so the date maths below is
  // safe. Skipped weeks hold sessions, so the loop reaches an empty week and
  // ends once the sessions run out.
  for (;;) {
    const week = weeklySummary(sessions, current);
    if (week.deloadSessions === 0) {
      if (week.sessions < STREAK_MIN_SESSIONS) break;
      streak += 1;
    }
    current = new Date(new Date(`${current}T00:00:00Z`).getTime() - WEEK_MS)
      .toISOString()
      .slice(0, 10);
  }
  return streak;
}
