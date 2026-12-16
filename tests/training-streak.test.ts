import { describe, expect, it } from "vitest";

import { trainingStreak } from "@/lib/domain/training-streak";
import type { Session } from "@/lib/domain/types";

function session(date: string, isDeload = false): Session {
  return {
    date,
    isDeload,
    sets: [{ exercise: "squat", weightKg: 100, reps: 5 }],
  };
}

// Mondays: 2026-11-16, 2026-11-23, 2026-11-30, 2026-12-07.
describe("story 6 training streak", () => {
  it("is 0 when there are no sessions", () => {
    expect(trainingStreak([], "2026-12-07")).toBe(0);
  });

  it("counts consecutive weeks with at least 2 sessions, counting back from the given week", () => {
    const sessions = [
      session("2026-11-23"),
      session("2026-11-25"),
      session("2026-11-30"),
      session("2026-12-02"),
      session("2026-12-07"),
      session("2026-12-09"),
    ];
    expect(trainingStreak(sessions, "2026-12-07")).toBe(3);
  });

  it("ends the streak at the first week with fewer than 2 sessions", () => {
    const sessions = [
      session("2026-11-16"),
      session("2026-11-18"),
      session("2026-11-23"), // only 1 this week: streak stops here
      session("2026-11-30"),
      session("2026-12-02"),
      session("2026-12-07"),
      session("2026-12-09"),
    ];
    expect(trainingStreak(sessions, "2026-12-07")).toBe(2);
  });

  it("is 0 when the given week itself has fewer than 2 sessions", () => {
    const sessions = [
      session("2026-11-23"),
      session("2026-11-25"),
      session("2026-12-07"),
    ];
    expect(trainingStreak(sessions, "2026-12-07")).toBe(0);
  });

  it("ends the streak at a week with no sessions at all", () => {
    const sessions = [
      session("2026-11-16"),
      session("2026-11-18"),
      session("2026-12-07"),
      session("2026-12-09"),
    ];
    expect(trainingStreak(sessions, "2026-12-07")).toBe(1);
  });

  it("skips a week that contains a deload instead of counting it", () => {
    const sessions = [
      session("2026-11-30"),
      session("2026-12-02", true),
      session("2026-12-07"),
      session("2026-12-09"),
    ];
    expect(trainingStreak(sessions, "2026-12-07")).toBe(1);
  });

  it("skips a week with deload sessions: it neither adds to the streak nor ends it", () => {
    const sessions = [
      session("2026-11-16"),
      session("2026-11-18"),
      session("2026-11-23"),
      session("2026-11-25"),
      session("2026-11-30", true),
      session("2026-12-01", true),
      session("2026-12-02", true),
      session("2026-12-07"),
      session("2026-12-09"),
    ];
    expect(trainingStreak(sessions, "2026-12-07")).toBe(3);
  });

  it("skips a week with a deload even when it also has 2 regular sessions", () => {
    const sessions = [
      session("2026-11-23"),
      session("2026-11-25"),
      session("2026-11-30"),
      session("2026-12-01"),
      session("2026-12-02", true),
      session("2026-12-07"),
      session("2026-12-09"),
    ];
    // The deload week of 2026-11-30 is skipped, not counted.
    expect(trainingStreak(sessions, "2026-12-07")).toBe(2);
  });

  it("skips the given week itself when it has a deload and walks back from there", () => {
    const sessions = [
      session("2026-11-16"),
      session("2026-11-18"),
      session("2026-11-23"),
      session("2026-11-25"),
      session("2026-11-30", true),
    ];
    expect(trainingStreak(sessions, "2026-11-30")).toBe(2);
  });

  it("still ends the streak at an empty week after skipping a deload week", () => {
    const sessions = [
      session("2026-11-16"),
      session("2026-11-18"),
      // 2026-11-23 has no sessions at all: the streak ends there.
      session("2026-11-30", true),
      session("2026-12-07"),
      session("2026-12-09"),
    ];
    expect(trainingStreak(sessions, "2026-12-07")).toBe(1);
  });

  it("counts two sessions on the same date as two", () => {
    const sessions = [session("2026-12-07"), session("2026-12-07")];
    expect(trainingStreak(sessions, "2026-12-07")).toBe(1);
  });

  it("counts Monday and Sunday as the first and last days of a week", () => {
    const sessions = [
      session("2026-11-29"), // Sunday: last day of the week of 2026-11-23
      session("2026-11-23"), // Monday: first day of that week
      session("2026-12-07"),
      session("2026-12-13"),
    ];
    // Week of 2026-11-30 is empty, so the streak is just the given week.
    expect(trainingStreak(sessions, "2026-12-07")).toBe(1);
    expect(trainingStreak(sessions, "2026-11-23")).toBe(1);
  });

  it("ignores sessions after the given week", () => {
    const sessions = [
      session("2026-11-30"),
      session("2026-12-02"),
      session("2026-12-07"),
      session("2026-12-09"),
    ];
    expect(trainingStreak(sessions, "2026-11-30")).toBe(1);
  });

  it("counts several sessions in a week once, as a week", () => {
    const sessions = [
      session("2026-12-07"),
      session("2026-12-08"),
      session("2026-12-09"),
      session("2026-12-10"),
    ];
    expect(trainingStreak(sessions, "2026-12-07")).toBe(1);
  });

  it("does not depend on the order of the sessions", () => {
    const sessions = [
      session("2026-12-09"),
      session("2026-12-02"),
      session("2026-12-07"),
      session("2026-11-30"),
    ];
    expect(trainingStreak(sessions, "2026-12-07")).toBe(2);
  });

  it("does not change the sessions it is given", () => {
    const sessions = [session("2026-12-09"), session("2026-12-07")];
    const copy = structuredClone(sessions);
    trainingStreak(sessions, "2026-12-07");
    expect(sessions).toEqual(copy);
  });

  it("throws a RangeError when the week start is not a Monday", () => {
    expect(() => trainingStreak([], "2026-12-08")).toThrow(RangeError);
    expect(() => trainingStreak([], "2026-12-08")).toThrow(/Monday/);
  });

  it("throws a RangeError when the week start is not a real ISO date", () => {
    expect(() => trainingStreak([], "07/12/2026")).toThrow(RangeError);
    expect(() => trainingStreak([], "2026-02-30")).toThrow(RangeError);
    expect(() => trainingStreak([], "")).toThrow(RangeError);
  });
});
