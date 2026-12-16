import { describe, expect, it } from "vitest";

import { isStalled } from "@/lib/domain/stalls";
import type { Session } from "@/lib/domain/types";

function squat(date: string, weightKg: number, reps: number): Session {
  return { date, sets: [{ exercise: "squat", weightKg, reps }] };
}

describe("story 4 flag a stalled lift", () => {
  it("is not stalled without more sessions than the window", () => {
    const sessions = [
      squat("2026-12-01", 100, 5),
      squat("2026-12-03", 100, 5),
      squat("2026-12-05", 100, 5),
    ];
    expect(isStalled(sessions, "squat")).toBe(false);
  });

  it("is stalled when the last 3 sessions never beat what came before", () => {
    const sessions = [
      squat("2026-12-01", 100, 5),
      squat("2026-12-03", 100, 5),
      squat("2026-12-05", 100, 4),
      squat("2026-12-07", 95, 5),
    ];
    expect(isStalled(sessions, "squat")).toBe(true);
  });

  it("is not stalled when one of the last 3 sessions is a new best", () => {
    const sessions = [
      squat("2026-12-01", 100, 5),
      squat("2026-12-03", 100, 5),
      squat("2026-12-05", 102.5, 5),
      squat("2026-12-07", 100, 5),
    ];
    expect(isStalled(sessions, "squat")).toBe(false);
  });

  it("counts more reps at the same weight as progress", () => {
    const sessions = [
      squat("2026-12-01", 100, 5),
      squat("2026-12-03", 100, 5),
      squat("2026-12-05", 100, 5),
      squat("2026-12-07", 100, 6),
    ];
    expect(isStalled(sessions, "squat")).toBe(false);
  });

  it("does not count a deload session toward the window", () => {
    const sessions: Session[] = [
      squat("2026-12-01", 100, 5),
      squat("2026-12-03", 105, 5),
      squat("2026-12-05", 105, 5),
      squat("2026-12-07", 105, 4),
      { ...squat("2026-12-09", 70, 5), isDeload: true },
    ];
    // Only 2 normal sessions follow the best, so there is no stall yet.
    expect(isStalled(sessions, "squat")).toBe(false);
  });

  it("ignores other lifts when judging one lift", () => {
    const sessions: Session[] = [
      squat("2026-12-01", 100, 5),
      squat("2026-12-03", 100, 5),
      squat("2026-12-05", 100, 5),
      squat("2026-12-07", 100, 5),
      {
        date: "2026-12-08",
        sets: [{ exercise: "bench", weightKg: 80, reps: 5 }],
      },
    ];
    expect(isStalled(sessions, "squat")).toBe(true);
    expect(isStalled(sessions, "bench")).toBe(false);
  });
});

describe("story 4 stall window must be a positive whole number", () => {
  const sessions = [squat("2026-12-01", 100, 5)];
  it.each([0, -1, 1.5, Number.NaN])(
    "throws a RangeError for window %s",
    (w) => {
      expect(() => isStalled(sessions, "squat", w)).toThrow(RangeError);
    },
  );

  it("does not flag a single session with a window of 1", () => {
    expect(isStalled(sessions, "squat", 1)).toBe(false);
  });
});
