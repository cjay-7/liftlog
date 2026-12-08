import * as fc from "fast-check";
import { describe, it } from "vitest";

import { chartData } from "@/lib/domain/chart-data";
import { personalRecords } from "@/lib/domain/personal-records";
import { isStalled } from "@/lib/domain/stalls";
import type { Session, SetEntry } from "@/lib/domain/types";

const EXERCISES = ["squat", "bench"] as const;
const DAY_MS = 24 * 60 * 60 * 1000;
const START_MS = Date.UTC(2026, 0, 1);

/** A real `YYYY-MM-DD` date within about a year. Repeats are likely on purpose. */
const isoDate = fc
  .integer({ min: 0, max: 400 })
  .map((day) => new Date(START_MS + day * DAY_MS).toISOString().slice(0, 10));

const setEntry: fc.Arbitrary<SetEntry> = fc.record({
  exercise: fc.constantFrom(...EXERCISES),
  weightKg: fc.integer({ min: 0, max: 600 }).map((half) => half / 2),
  reps: fc.integer({ min: 1, max: 30 }),
});

const session: fc.Arbitrary<Session> = fc.record(
  {
    date: isoDate,
    isDeload: fc.boolean(),
    sets: fc.array(setEntry, { maxLength: 6 }),
  },
  { requiredKeys: ["date", "sets"] },
);

const sessions = fc.array(session, { maxLength: 25 });

/** True when no value is smaller than the one before it. */
function isNonDecreasing<T extends string | number>(values: readonly T[]): boolean {
  return values.every((value, i) => {
    const previous = values[i - 1];
    return previous === undefined || previous <= value;
  });
}

describe("properties of the domain code", () => {
  it("isStalled is false whenever there are no more sessions than the window", () => {
    const windowAndSessions = fc
      .integer({ min: 1, max: 8 })
      .chain((window) =>
        fc.record({
          window: fc.constant(window),
          sessions: fc.array(session, { maxLength: window }),
          exercise: fc.constantFrom(...EXERCISES),
        }),
      );

    fc.assert(
      fc.property(windowAndSessions, ({ window, sessions, exercise }) => {
        return isStalled(sessions, exercise, window) === false;
      }),
    );
  });

  it("chartData always returns points sorted oldest first", () => {
    fc.assert(
      fc.property(sessions, fc.constantFrom(...EXERCISES), (list, exercise) => {
        return isNonDecreasing(chartData(list, exercise).map((point) => point.date));
      }),
    );
  });

  it("personalRecords never returns a weight lower than an earlier record", () => {
    fc.assert(
      fc.property(sessions, fc.constantFrom(...EXERCISES), (list, exercise) => {
        return isNonDecreasing(
          personalRecords(list, exercise).map((record) => record.weightKg),
        );
      }),
    );
  });
});
