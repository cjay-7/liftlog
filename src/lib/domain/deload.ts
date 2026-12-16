import type { Session } from "./types";

/** Whole weeks without a deload at which one is suggested. */
export const DELOAD_AFTER_WEEKS = 6;

const ISO_DATE = /^(\d{4})-(\d{2})-(\d{2})$/;
const MS_PER_WEEK = 7 * 24 * 60 * 60 * 1000;

/** Parses `YYYY-MM-DD` to UTC milliseconds, rejecting dates that do not exist. */
function parseIsoDate(value: string, label: string): number {
  const match = ISO_DATE.exec(value);
  if (!match) {
    throw new RangeError(`${label} must be a YYYY-MM-DD date, got "${value}"`);
  }
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const ms = Date.UTC(year, month - 1, day);
  const check = new Date(ms);
  if (
    check.getUTCFullYear() !== year ||
    check.getUTCMonth() !== month - 1 ||
    check.getUTCDate() !== day
  ) {
    throw new RangeError(`${label} is not a real calendar date: "${value}"`);
  }
  return ms;
}

/**
 * Whole weeks since the most recent deload session, or since the first
 * session when there never was one. `weeks` is null with no sessions.
 * A deload is suggested at `DELOAD_AFTER_WEEKS` or more.
 */
export function deloadSuggestion(
  sessions: readonly Session[],
  today: string,
): { weeks: number | null; suggestDeload: boolean } {
  const todayMs = parseIsoDate(today, "today");
  const parsed = sessions.map((session) => ({
    ms: parseIsoDate(session.date, "session date"),
    isDeload: session.isDeload === true,
  }));
  if (parsed.length === 0) return { weeks: null, suggestDeload: false };

  const deloadDates = parsed.filter((s) => s.isDeload).map((s) => s.ms);
  const fromMs =
    deloadDates.length > 0
      ? Math.max(...deloadDates)
      : Math.min(...parsed.map((s) => s.ms));
  if (fromMs > todayMs) {
    throw new RangeError("today is before the date weeks are counted from");
  }

  const weeks = Math.floor((todayMs - fromMs) / MS_PER_WEEK);
  return { weeks, suggestDeload: weeks >= DELOAD_AFTER_WEEKS };
}
