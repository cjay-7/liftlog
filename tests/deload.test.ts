import { describe, expect, it } from "vitest";

import { DELOAD_AFTER_WEEKS, deloadSuggestion } from "@/lib/domain/deload";
import type { Session } from "@/lib/domain/types";

function normal(date: string): Session {
  return { date, sets: [{ exercise: "squat", weightKg: 100, reps: 5 }] };
}

function deload(date: string): Session {
  return { ...normal(date), isDeload: true };
}

describe("story 4 and 6 suggest a deload", () => {
  it("suggests a deload after 6 whole weeks since the last deload", () => {
    const sessions = [deload("2026-11-03"), normal("2026-12-01")];
    expect(deloadSuggestion(sessions, "2026-12-15")).toEqual({
      weeks: 6,
      suggestDeload: true,
    });
  });

  it("does not suggest a deload one day short of 6 weeks", () => {
    const sessions = [deload("2026-11-04"), normal("2026-12-01")];
    expect(deloadSuggestion(sessions, "2026-12-15")).toEqual({
      weeks: 5,
      suggestDeload: false,
    });
  });

  it("counts from the most recent deload, whatever order sessions come in", () => {
    const sessions = [
      deload("2026-12-08"),
      deload("2026-09-01"),
      normal("2026-10-01"),
    ];
    expect(deloadSuggestion(sessions, "2026-12-15").weeks).toBe(1);
  });

  it("counts from the first session when there was never a deload", () => {
    const sessions = [normal("2026-11-03"), normal("2026-12-01")];
    expect(deloadSuggestion(sessions, "2026-12-15")).toEqual({
      weeks: 6,
      suggestDeload: true,
    });
  });

  it("finds the first session even when sessions are unsorted", () => {
    const sessions = [normal("2026-12-10"), normal("2026-12-01")];
    expect(deloadSuggestion(sessions, "2026-12-15").weeks).toBe(2);
  });

  it("returns 0 weeks on the day of the deload", () => {
    expect(deloadSuggestion([deload("2026-12-15")], "2026-12-15")).toEqual({
      weeks: 0,
      suggestDeload: false,
    });
  });

  it("returns null weeks and no suggestion when there are no sessions", () => {
    expect(deloadSuggestion([], "2026-12-15")).toEqual({
      weeks: null,
      suggestDeload: false,
    });
  });

  it("uses a threshold of 6 weeks", () => {
    expect(DELOAD_AFTER_WEEKS).toBe(6);
  });

  it("counts calendar days correctly across a leap day", () => {
    // 2028-02-29 exists: 2028-01-18 to 2028-02-29 is exactly 6 weeks.
    expect(deloadSuggestion([deload("2028-01-18")], "2028-02-29").weeks).toBe(6);
  });

  it("does not change the order of the sessions it is given", () => {
    const sessions = [normal("2026-12-10"), normal("2026-12-01")];
    deloadSuggestion(sessions, "2026-12-15");
    expect(sessions.map((s) => s.date)).toEqual(["2026-12-10", "2026-12-01"]);
  });

  it("rejects a today that is not a YYYY-MM-DD date", () => {
    expect(() => deloadSuggestion([], "12/15/2026")).toThrow(RangeError);
    expect(() => deloadSuggestion([], "2026-12-15T10:00")).toThrow(RangeError);
  });

  it("rejects a today that is not a real calendar date", () => {
    expect(() => deloadSuggestion([], "2026-02-30")).toThrow(RangeError);
  });

  it("rejects a session with a bad date", () => {
    expect(() => deloadSuggestion([normal("2026-13-01")], "2026-12-15")).toThrow(
      RangeError,
    );
  });

  it("rejects a today that is before the date it counts from", () => {
    expect(() =>
      deloadSuggestion([deload("2026-12-20")], "2026-12-15"),
    ).toThrow(RangeError);
  });
});
