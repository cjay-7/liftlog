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
 * session when there never was one. `weeks` is null when there are no
 * sessions on or before `today`. A deload is suggested at
 * `DELOAD_AFTER_WEEKS` or more.
 *
 * - Sessions dated after `today` are ignored, not an error, so a deload
 *   planned for next week does not crash the call or reset the count.
 * - A brand-new lifter with `DELOAD_AFTER_WEEKS` of history and no deload is
 *   told to deload. That is intended: the weeks count from the first session.
 * - A same-day deload and normal session both count; the deload wins.
 *
 * @throws {RangeError} When `today` or the date of ANY session is not a real
 * `YYYY-MM-DD` calendar date. This is on purpose: bad data should fail
 * loudly rather than be skipped. Every date is checked, including sessions
 * that would otherwise be ignored for being in the future.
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

  // One reduce, no spreads: Math.max(...xs) overflows the stack on long histories.
  const { firstMs, lastDeloadMs } = parsed
    .filter(({ ms }) => ms <= todayMs)
    .reduce<{ firstMs: number | null; lastDeloadMs: number | null }>(
      (acc, { ms, isDeload }) => ({
        firstMs: acc.firstMs === null ? ms : Math.min(acc.firstMs, ms),
        lastDeloadMs: isDeload
          ? acc.lastDeloadMs === null
            ? ms
            : Math.max(acc.lastDeloadMs, ms)
          : acc.lastDeloadMs,
      }),
      { firstMs: null, lastDeloadMs: null },
    );
  const fromMs = lastDeloadMs ?? firstMs;
  if (fromMs === null) return { weeks: null, suggestDeload: false };

  const weeks = Math.floor((todayMs - fromMs) / MS_PER_WEEK);
  return { weeks, suggestDeload: weeks >= DELOAD_AFTER_WEEKS };
}
