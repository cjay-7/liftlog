import { describe, expect, it } from "vitest";

import { weeklySummary } from "@/lib/domain/weekly-summary";
import type { Session } from "@/lib/domain/types";

// 2026-12-07 is a Monday, so the week is 2026-12-07 to 2026-12-13.
const WEEK_START = "2026-12-07";

const sessions: Session[] = [
  {
    date: "2026-12-07",
    sets: [
      { exercise: "squat", weightKg: 100, reps: 5 },
      { exercise: "squat", weightKg: 100, reps: 5 },
    ],
  },
  {
    date: "2026-12-13",
    sets: [{ exercise: "bench", weightKg: 60, reps: 8 }],
  },
  // Outside the week: the Sunday before and the Monday after.
  { date: "2026-12-06", sets: [{ exercise: "squat", weightKg: 90, reps: 5 }] },
  { date: "2026-12-14", sets: [{ exercise: "squat", weightKg: 90, reps: 5 }] },
];

describe("story 6 weekly summary", () => {
  it("counts sessions, sets and volume for the 7 days from the Monday", () => {
    expect(weeklySummary(sessions, WEEK_START)).toEqual({
      weekStart: "2026-12-07",
      sessions: 2,
      totalSets: 3,
      totalVolumeKg: 1480,
      deloadSessions: 0,
    });
  });

  it("includes the Monday and the Sunday but not the days around the week", () => {
    const summary = weeklySummary(sessions, WEEK_START);
    expect(summary.sessions).toBe(2);
  });

  it("counts deload sessions separately from the totals", () => {
    const withDeload: Session[] = [
      ...sessions,
      {
        date: "2026-12-09",
        isDeload: true,
        sets: [{ exercise: "squat", weightKg: 50, reps: 10 }],
      },
    ];
    expect(weeklySummary(withDeload, WEEK_START)).toEqual({
      weekStart: "2026-12-07",
      sessions: 2,
      totalSets: 3,
      totalVolumeKg: 1480,
      deloadSessions: 1,
    });
  });

  it("returns zeros for a week with no sessions", () => {
    expect(weeklySummary(sessions, "2026-11-23")).toEqual({
      weekStart: "2026-11-23",
      sessions: 0,
      totalSets: 0,
      totalVolumeKg: 0,
      deloadSessions: 0,
    });
  });

  it("does not depend on the order of the sessions", () => {
    const reversed = [...sessions].reverse();
    expect(weeklySummary(reversed, WEEK_START)).toEqual(
      weeklySummary(sessions, WEEK_START),
    );
  });

  it("works across a month and year boundary", () => {
    const newYear: Session[] = [
      {
        date: "2026-12-28",
        sets: [{ exercise: "squat", weightKg: 100, reps: 1 }],
      },
      {
        date: "2027-01-03",
        sets: [{ exercise: "squat", weightKg: 100, reps: 1 }],
      },
      {
        date: "2027-01-04",
        sets: [{ exercise: "squat", weightKg: 100, reps: 1 }],
      },
    ];
    expect(weeklySummary(newYear, "2026-12-28").sessions).toBe(2);
  });

  it("rejects a week start that is not a Monday", () => {
    expect(() => weeklySummary(sessions, "2026-12-08")).toThrow(RangeError);
  });

  it("rejects a week start that is not an ISO date", () => {
    expect(() => weeklySummary(sessions, "12/07/2026")).toThrow(RangeError);
  });
});
