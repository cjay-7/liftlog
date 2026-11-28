import type { Session, SetEntry } from "./types";

/** How many recent sessions without a new best make a lift stalled. */
export const STALL_WINDOW = 3;

function topSetOf(session: Session, exercise: string): SetEntry | null {
  let top: SetEntry | null = null;
  for (const set of session.sets) {
    if (set.exercise !== exercise) continue;
    if (
      !top ||
      set.weightKg > top.weightKg ||
      (set.weightKg === top.weightKg && set.reps > top.reps)
    ) {
      top = set;
    }
  }
  return top;
}

function beats(a: SetEntry, b: SetEntry): boolean {
  return a.weightKg > b.weightKg || (a.weightKg === b.weightKg && a.reps > b.reps);
}

/**
 * A lift is stalled when none of its last `window` sessions beats the best
 * top set from before them. It needs more than `window` sessions to judge.
 */
export function isStalled(
  sessions: readonly Session[],
  exercise: string,
  window: number = STALL_WINDOW,
): boolean {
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
