import type { Session, SetEntry } from "./types";

/** True when `a` is a better set than `b`: more weight, or more reps at the same weight. */
export function beats(a: SetEntry, b: SetEntry): boolean {
  return (
    a.weightKg > b.weightKg || (a.weightKg === b.weightKg && a.reps > b.reps)
  );
}

/** The best set of one exercise in a session, or null if it was not done. */
export function topSetOf(session: Session, exercise: string): SetEntry | null {
  let top: SetEntry | null = null;
  for (const set of session.sets) {
    if (set.exercise !== exercise) continue;
    if (!top || beats(set, top)) top = set;
  }
  return top;
}
