import { describe, expect, it } from "vitest";

import { personalRecords } from "@/lib/domain/personal-records";
import type { Session } from "@/lib/domain/types";

function squat(date: string, weightKg: number, reps: number): Session {
  return { date, sets: [{ exercise: "squat", weightKg, reps }] };
}

describe("story 7 personal records", () => {
  it("returns nothing when the exercise was never done", () => {
    const sessions: Session[] = [
      {
        date: "2026-12-01",
        sets: [{ exercise: "bench", weightKg: 80, reps: 5 }],
      },
    ];
    expect(personalRecords(sessions, "squat")).toEqual([]);
    expect(personalRecords([], "squat")).toEqual([]);
  });

  it("always counts the first session with the exercise as a record", () => {
    expect(personalRecords([squat("2026-12-01", 100, 5)], "squat")).toEqual([
      { date: "2026-12-01", weightKg: 100, reps: 5 },
    ]);
  });

  it("lists each session whose top set beat every earlier top set", () => {
    const sessions = [
      squat("2026-12-01", 100, 5),
      squat("2026-12-03", 102.5, 5),
      squat("2026-12-05", 100, 5),
      squat("2026-12-07", 105, 3),
    ];
    expect(personalRecords(sessions, "squat")).toEqual([
      { date: "2026-12-01", weightKg: 100, reps: 5 },
      { date: "2026-12-03", weightKg: 102.5, reps: 5 },
      { date: "2026-12-07", weightKg: 105, reps: 3 },
    ]);
  });

  it("counts more reps at the same weight as a record", () => {
    const sessions = [squat("2026-12-01", 100, 5), squat("2026-12-03", 100, 6)];
    expect(personalRecords(sessions, "squat").map((r) => r.date)).toEqual([
      "2026-12-01",
      "2026-12-03",
    ]);
  });

  it("does not count a tie with the best as a record", () => {
    const sessions = [squat("2026-12-01", 100, 5), squat("2026-12-03", 100, 5)];
    expect(personalRecords(sessions, "squat")).toHaveLength(1);
  });

  it("uses the top set of a session, not its other sets", () => {
    const session: Session = {
      date: "2026-12-01",
      sets: [
        { exercise: "squat", weightKg: 90, reps: 8 },
        { exercise: "squat", weightKg: 100, reps: 5 },
        { exercise: "squat", weightKg: 95, reps: 6 },
      ],
    };
    expect(personalRecords([session], "squat")).toEqual([
      { date: "2026-12-01", weightKg: 100, reps: 5 },
    ]);
  });

  it("sorts sessions by date before judging them", () => {
    const sessions = [
      squat("2026-12-05", 105, 5),
      squat("2026-12-01", 100, 5),
      squat("2026-12-03", 100, 5),
    ];
    expect(personalRecords(sessions, "squat").map((r) => r.date)).toEqual([
      "2026-12-01",
      "2026-12-05",
    ]);
  });

  it("leaves deload sessions out, so a light deload is never the first record", () => {
    const sessions: Session[] = [
      { ...squat("2026-12-01", 60, 5), isDeload: true },
      squat("2026-12-03", 100, 5),
    ];
    expect(personalRecords(sessions, "squat")).toEqual([
      { date: "2026-12-03", weightKg: 100, reps: 5 },
    ]);
  });

  it("ignores other lifts", () => {
    const sessions: Session[] = [
      squat("2026-12-01", 100, 5),
      {
        date: "2026-12-03",
        sets: [{ exercise: "bench", weightKg: 200, reps: 5 }],
      },
    ];
    expect(personalRecords(sessions, "squat")).toHaveLength(1);
  });

  it("does not change the sessions it is given", () => {
    const sessions = [squat("2026-12-05", 105, 5), squat("2026-12-01", 100, 5)];
    const copy = structuredClone(sessions);
    personalRecords(sessions, "squat");
    expect(sessions).toEqual(copy);
  });

  it("rejects a session date that is not a real ISO date", () => {
    expect(() =>
      personalRecords([squat("12/01/2026", 100, 5)], "squat"),
    ).toThrow(RangeError);
    expect(() =>
      personalRecords([squat("2026-02-30", 100, 5)], "squat"),
    ).toThrow(RangeError);
  });

  it("rejects an empty exercise name", () => {
    expect(() => personalRecords([], "")).toThrow(RangeError);
    expect(() => personalRecords([], "   ")).toThrow(RangeError);
  });
});
