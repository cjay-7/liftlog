import type { Session } from "./types";

export type WeeklySummary = {
  /** The Monday the week starts on, as given. */
  weekStart: string;
  /** Regular (non-deload) sessions in the week. */
  sessions: number;
  /** Sets in the regular sessions. */
  totalSets: number;
  /** Weight times reps, summed over the regular sessions. */
  totalVolumeKg: number;
  /** Deload sessions in the week. They are not in the other totals. */
  deloadSessions: number;
};

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;
const DAY_MS = 24 * 60 * 60 * 1000;
const MONDAY = 1;

/** Parses `YYYY-MM-DD` as a UTC date, or throws if it is not a real date. */
function parseIsoDate(value: string): Date {
  const date = new Date(`${value}T00:00:00Z`);
  if (!ISO_DATE.test(value) || Number.isNaN(date.getTime())) {
    throw new RangeError(
      `Expected an ISO date like 2026-12-01, got "${value}"`,
    );
  }
  // Reject rolled-over dates such as 2026-02-30.
  if (date.toISOString().slice(0, 10) !== value) {
    throw new RangeError(`Not a real calendar date: "${value}"`);
  }
  return date;
}

/**
 * Totals for the 7 days starting on `weekStart`, a Monday. Deload sessions
 * are counted in `deloadSessions` and left out of the other totals.
 * Dates are compared as ISO strings, so keep them in `YYYY-MM-DD`.
 */
export function weeklySummary(
  sessions: readonly Session[],
  weekStart: string,
): WeeklySummary {
  const start = parseIsoDate(weekStart);
  if (start.getUTCDay() !== MONDAY) {
    throw new RangeError(`Week start must be a Monday, got "${weekStart}"`);
  }
  const weekEnd = new Date(start.getTime() + 6 * DAY_MS)
    .toISOString()
    .slice(0, 10);

  const summary: WeeklySummary = {
    weekStart,
    sessions: 0,
    totalSets: 0,
    totalVolumeKg: 0,
    deloadSessions: 0,
  };

  for (const session of sessions) {
    if (session.date < weekStart || session.date > weekEnd) continue;
    if (session.isDeload) {
      summary.deloadSessions += 1;
      continue;
    }
    summary.sessions += 1;
    summary.totalSets += session.sets.length;
    summary.totalVolumeKg += session.sets.reduce(
      (sum, set) => sum + set.weightKg * set.reps,
      0,
    );
  }
  return summary;
}
