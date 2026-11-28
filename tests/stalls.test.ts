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
});
