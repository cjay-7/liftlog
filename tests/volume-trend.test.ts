import { describe, expect, it } from "vitest";

import { volumeTrend } from "@/lib/domain/volume-trend";
import type { Session } from "@/lib/domain/types";

// This week is Mon 2026-12-07 to Sun 2026-12-13. Last week starts 2026-11-30.
const THIS_WEEK = "2026-12-07";

/** One session with a single set, so volume is easy to read: kg times reps. */
function session(
  date: string,
  weightKg: number,
  reps: number,
  isDeload = false,
): Session {
  return { date, isDeload, sets: [{ exercise: "squat", weightKg, reps }] };
}

describe("story 3 and 6 volume trend", () => {
  it("returns this week, last week and the percent change", () => {
    const sessions = [
      session("2026-11-30", 100, 10), // last week: 1000
      session("2026-12-07", 100, 12), // this week: 1200
    ];
    expect(volumeTrend(sessions, THIS_WEEK)).toEqual({
      thisWeekKg: 1200,
      lastWeekKg: 1000,
      percentChange: 20,
    });
  });

  it("sums every session in each week", () => {
    const sessions = [
      session("2026-11-30", 100, 5),
      session("2026-12-06", 100, 5), // last week's Sunday: total 1000
      session("2026-12-07", 100, 5),
      session("2026-12-13", 100, 10), // this week's Sunday: total 1500
    ];
    expect(volumeTrend(sessions, THIS_WEEK)).toEqual({
      thisWeekKg: 1500,
      lastWeekKg: 1000,
      percentChange: 50,
    });
  });

  it("rounds a rise down toward zero", () => {
    // 1019 / 1000 is +1.9%, which becomes 1.
    const sessions = [
      session("2026-11-30", 1000, 1),
      session("2026-12-07", 1019, 1),
    ];
    expect(volumeTrend(sessions, THIS_WEEK).percentChange).toBe(1);
  });

  it("rounds a drop up toward zero, not down", () => {
    // 981 / 1000 is -1.9%, which becomes -1 (not -2).
    const sessions = [
      session("2026-11-30", 1000, 1),
      session("2026-12-07", 981, 1),
    ];
    expect(volumeTrend(sessions, THIS_WEEK).percentChange).toBe(-1);
  });

  it("reports a drop as a negative percent", () => {
    const sessions = [
      session("2026-11-30", 100, 10),
      session("2026-12-07", 100, 5),
    ];
    expect(volumeTrend(sessions, THIS_WEEK).percentChange).toBe(-50);
  });

  it("returns 0, not -0, for a change that rounds to nothing", () => {
    // 999 / 1000 is -0.1%, which truncates to -0 unless it is normalized.
    const sessions = [
      session("2026-11-30", 1000, 1),
      session("2026-12-07", 999, 1),
    ];
    expect(Object.is(volumeTrend(sessions, THIS_WEEK).percentChange, 0)).toBe(
      true,
    );
  });

  it("returns 0 when volume is unchanged", () => {
    const sessions = [
      session("2026-11-30", 100, 10),
      session("2026-12-07", 100, 10),
    ];
    expect(volumeTrend(sessions, THIS_WEEK).percentChange).toBe(0);
  });

  it("returns a null percent when last week has no sessions", () => {
    const sessions = [session("2026-12-07", 100, 10)];
    expect(volumeTrend(sessions, THIS_WEEK)).toEqual({
      thisWeekKg: 1000,
      lastWeekKg: 0,
      percentChange: null,
    });
  });

  it("returns a null percent when last week has only deload volume", () => {
    const sessions = [
      session("2026-12-02", 100, 10, true),
      session("2026-12-07", 100, 10),
    ];
    expect(volumeTrend(sessions, THIS_WEEK)).toEqual({
      thisWeekKg: 1000,
      lastWeekKg: 0,
      percentChange: null,
    });
  });

  it("returns -100 when this week has no volume but last week did", () => {
    const sessions = [session("2026-11-30", 100, 10)];
    expect(volumeTrend(sessions, THIS_WEEK)).toEqual({
      thisWeekKg: 0,
      lastWeekKg: 1000,
      percentChange: -100,
    });
  });

  it("returns a null percent when neither week has volume", () => {
    expect(volumeTrend([], THIS_WEEK)).toEqual({
      thisWeekKg: 0,
      lastWeekKg: 0,
      percentChange: null,
    });
  });

  it("leaves deload sessions out of both weeks, as weeklySummary does", () => {
    const sessions = [
      session("2026-11-30", 100, 10), // last week: 1000
      session("2026-12-02", 50, 10, true), // last week deload: ignored
      session("2026-12-07", 100, 10), // this week: 1000
      session("2026-12-09", 200, 10, true), // this week deload: ignored
    ];
    expect(volumeTrend(sessions, THIS_WEEK)).toEqual({
      thisWeekKg: 1000,
      lastWeekKg: 1000,
      percentChange: 0,
    });
  });

  it("ignores sessions older than last week or after this week", () => {
    const sessions = [
      session("2026-11-29", 100, 10), // the Sunday before last week
      session("2026-11-30", 100, 10),
      session("2026-12-07", 100, 10),
      session("2026-12-14", 100, 10), // the Monday after this week
    ];
    expect(volumeTrend(sessions, THIS_WEEK)).toEqual({
      thisWeekKg: 1000,
      lastWeekKg: 1000,
      percentChange: 0,
    });
  });

  it("does not depend on the order of the sessions", () => {
    const sessions = [
      session("2026-11-30", 100, 10),
      session("2026-12-07", 100, 12),
      session("2026-12-09", 100, 1),
    ];
    expect(volumeTrend([...sessions].reverse(), THIS_WEEK)).toEqual(
      volumeTrend(sessions, THIS_WEEK),
    );
  });

  it("finds last week across a month and year boundary", () => {
    // Last week is 2026-12-28 to 2027-01-03 when this week starts 2027-01-04.
    const sessions = [
      session("2026-12-28", 100, 10),
      session("2027-01-04", 100, 15),
    ];
    expect(volumeTrend(sessions, "2027-01-04")).toEqual({
      thisWeekKg: 1500,
      lastWeekKg: 1000,
      percentChange: 50,
    });
  });

  it("rejects a week start that is not a Monday", () => {
    expect(() => volumeTrend([], "2026-12-08")).toThrow(RangeError);
  });

  it("rejects a week start that is not an ISO date", () => {
    expect(() => volumeTrend([], "12/07/2026")).toThrow(RangeError);
  });

  it("rejects a date that does not exist", () => {
    expect(() => volumeTrend([], "2026-02-30")).toThrow(RangeError);
  });
});
