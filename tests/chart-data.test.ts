import { describe, expect, it } from "vitest";

import { chartData } from "@/lib/domain/chart-data";
import type { Session } from "@/lib/domain/types";

const sessions: Session[] = [
  {
    date: "2026-12-03",
    sets: [
      { exercise: "squat", weightKg: 100, reps: 5 },
      { exercise: "squat", weightKg: 100, reps: 6 },
      { exercise: "bench", weightKg: 60, reps: 8 },
    ],
  },
  { date: "2026-12-01", sets: [{ exercise: "squat", weightKg: 90, reps: 5 }] },
  { date: "2026-12-02", sets: [{ exercise: "bench", weightKg: 60, reps: 8 }] },
];

describe("story 3 chart data for one lift", () => {
  it("returns one point per session with the lift, oldest first", () => {
    expect(chartData(sessions, "squat").map((p) => p.date)).toEqual([
      "2026-12-01",
      "2026-12-03",
    ]);
  });

  it("gives the top weight, its reps and the total volume", () => {
    expect(chartData(sessions, "squat")[1]).toEqual({
      date: "2026-12-03",
      topWeightKg: 100,
      topReps: 6,
      volumeKg: 1100,
    });
  });

  it("returns an empty list for a lift that was never logged", () => {
    expect(chartData(sessions, "deadlift")).toEqual([]);
  });
});
