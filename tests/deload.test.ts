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
    expect(deloadSuggestion([deload("2028-01-18")], "2028-02-29").weeks).toBe(
      6,
    );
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
    expect(() =>
      deloadSuggestion([normal("2026-13-01")], "2026-12-15"),
    ).toThrow(RangeError);
  });

  it("rejects a malformed session date even next to valid sessions", () => {
    const sessions = [normal("2026-12-01"), normal("2026-12-1")];
    expect(() => deloadSuggestion(sessions, "2026-12-15")).toThrow(RangeError);
  });
});

describe("story 4 and 6 sessions dated after today are ignored", () => {
  it("ignores a deload planned for next week", () => {
    const sessions = [
      deload("2026-11-03"),
      normal("2026-12-01"),
      deload("2026-12-22"),
    ];
    expect(deloadSuggestion(sessions, "2026-12-15")).toEqual({
      weeks: 6,
      suggestDeload: true,
    });
  });

  it("does not throw when the only deload is planned for the future", () => {
    expect(() =>
      deloadSuggestion(
        [normal("2026-12-01"), deload("2026-12-20")],
        "2026-12-15",
      ),
    ).not.toThrow();
  });

  it("ignores a future session when finding the first session", () => {
    const sessions = [normal("2026-12-01"), normal("2027-01-01")];
    expect(deloadSuggestion(sessions, "2026-12-15").weeks).toBe(2);
  });

  it("counts a session dated today", () => {
    expect(deloadSuggestion([normal("2026-12-15")], "2026-12-15")).toEqual({
      weeks: 0,
      suggestDeload: false,
    });
  });

  it("treats a history of only future sessions as no history", () => {
    expect(deloadSuggestion([deload("2026-12-22")], "2026-12-15")).toEqual({
      weeks: null,
      suggestDeload: false,
    });
  });

  it("still rejects a malformed date on a session that is far in the future", () => {
    expect(() =>
      deloadSuggestion([normal("2999-02-30")], "2026-12-15"),
    ).toThrow(RangeError);
  });
});

describe("story 4 and 6 a new lifter with no deload on purpose", () => {
  it("tells a brand-new lifter with 6 weeks of history and no deload to deload", () => {
    const sessions = [
      normal("2026-11-03"),
      normal("2026-11-10"),
      normal("2026-12-14"),
    ];
    expect(deloadSuggestion(sessions, "2026-12-15")).toEqual({
      weeks: 6,
      suggestDeload: true,
    });
  });

  it("does not tell a lifter with under 6 weeks of history and no deload", () => {
    const sessions = [normal("2026-11-04"), normal("2026-12-14")];
    expect(deloadSuggestion(sessions, "2026-12-15")).toEqual({
      weeks: 5,
      suggestDeload: false,
    });
  });
});

describe("story 4 and 6 sessions on the same day", () => {
  it("counts a deload that shares its date with a normal session", () => {
    const sessions = [normal("2026-12-08"), deload("2026-12-08")];
    expect(deloadSuggestion(sessions, "2026-12-15")).toEqual({
      weeks: 1,
      suggestDeload: false,
    });
  });

  it("counts the same-day deload whichever session comes first", () => {
    const sessions = [deload("2026-12-08"), normal("2026-12-08")];
    expect(deloadSuggestion(sessions, "2026-12-15").weeks).toBe(1);
  });

  it("treats the only training date, with a deload and a normal session, as a deload", () => {
    const sessions = [deload("2026-11-03"), normal("2026-11-03")];
    expect(deloadSuggestion(sessions, "2026-12-15")).toEqual({
      weeks: 6,
      suggestDeload: true,
    });
  });
});

describe("story 4 and 6 a very long history", () => {
  it("handles far more sessions than a spread can pass as arguments", () => {
    const sessions = Array.from({ length: 300_000 }, () =>
      normal("2026-12-01"),
    );
    expect(deloadSuggestion(sessions, "2026-12-15").weeks).toBe(2);
  });
});
