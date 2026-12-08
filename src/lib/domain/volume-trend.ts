import { weeklySummary } from "./weekly-summary";
import type { Session } from "./types";

export type VolumeTrend = {
  /** Total volume in kg for the week that starts on `weekStart`. */
  thisWeekKg: number;
  /** Total volume in kg for the 7 days before `weekStart`. */
  lastWeekKg: number;
  /** Change from last week to this week as a whole percent, rounded toward zero. Null when last week has no volume. */
  percentChange: number | null;
};

const WEEK_MS = 7 * 24 * 60 * 60 * 1000;

/**
 * Compares this week's total volume with last week's. Both weeks come from
 * `weeklySummary`, so deload sessions are left out of both. Throws a
 * `RangeError` if `weekStart` is not a real Monday in `YYYY-MM-DD` form.
 */
export function volumeTrend(
  sessions: readonly Session[],
  weekStart: string,
): VolumeTrend {
  // weeklySummary validates weekStart, so the date maths below is safe.
  const thisWeekKg = weeklySummary(sessions, weekStart).totalVolumeKg;
  const lastWeekStart = new Date(
    new Date(`${weekStart}T00:00:00Z`).getTime() - WEEK_MS,
  )
    .toISOString()
    .slice(0, 10);
  const lastWeekKg = weeklySummary(sessions, lastWeekStart).totalVolumeKg;

  if (lastWeekKg === 0) return { thisWeekKg, lastWeekKg, percentChange: null };

  // Adding 0 turns -0 into 0 for a drop smaller than 1%.
  const percentChange =
    Math.trunc(((thisWeekKg - lastWeekKg) * 100) / lastWeekKg) + 0;
  return { thisWeekKg, lastWeekKg, percentChange };
}
