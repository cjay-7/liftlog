import { beats, topSetOf } from "./top-set";
import type { Session, SetEntry } from "./types";

/** How many recent sessions without a new best make a lift stalled. */
export const STALL_WINDOW = 3;

/**
 * A lift is stalled when none of its last `window` sessions beats the best
 * top set from before them. It needs more than `window` sessions to judge.
 * Throws a `RangeError` unless `window` is a whole number of at least 1.
 */
export function isStalled(
  sessions: readonly Session[],
  exercise: string,
  window: number = STALL_WINDOW,
): boolean {
  if (!Number.isInteger(window) || window < 1) {
    throw new RangeError(
      "The stall window must be a whole number of at least 1",
    );
  }
  const tops = sessions
    .filter((session) => !session.isDeload)
    .sort((a, b) => a.date.localeCompare(b.date))
    .map((session) => topSetOf(session, exercise))
    .filter((top): top is SetEntry => top !== null);
  if (tops.length <= window) return false;

  const before = tops.slice(0, tops.length - window);
  const recent = tops.slice(tops.length - window);
  const best = before.reduce((a, b) => (beats(b, a) ? b : a));
  return !recent.some((top) => beats(top, best));
}
