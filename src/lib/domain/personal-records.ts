import { beats, topSetOf } from "./top-set";
import type { Session, SetEntry } from "./types";

/** A session whose top set beat every earlier top set of the same lift. */
export type PersonalRecord = { date: string; weightKg: number; reps: number };

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

/** Throws unless `value` is a real `YYYY-MM-DD` calendar date. */
function assertIsoDate(value: string): void {
  const date = new Date(`${value}T00:00:00Z`);
  if (
    !ISO_DATE.test(value) ||
    Number.isNaN(date.getTime()) ||
    date.toISOString().slice(0, 10) !== value
  ) {
    throw new RangeError(
      `Expected a real ISO date like 2026-12-01, got "${value}"`,
    );
  }
}

/**
 * Each session of `exercise` whose top set beat the best top set of all
 * earlier sessions, oldest first. The first session is always a record, and
 * matching the best is not a record. Deload sessions are left out, as in
 * `isStalled`. Dates are compared as ISO strings.
 */
export function personalRecords(
  sessions: readonly Session[],
  exercise: string,
): PersonalRecord[] {
  if (exercise.trim() === "") {
    throw new RangeError("Exercise name must not be empty");
  }
  sessions.forEach((session) => assertIsoDate(session.date));

  const records: PersonalRecord[] = [];
  let best: SetEntry | null = null;
  const ordered = sessions
    .filter((session) => !session.isDeload)
    .sort((a, b) => a.date.localeCompare(b.date));

  for (const session of ordered) {
    const top = topSetOf(session, exercise);
    if (top === null || (best !== null && !beats(top, best))) continue;
    best = top;
    records.push({
      date: session.date,
      weightKg: top.weightKg,
      reps: top.reps,
    });
  }
  return records;
}
