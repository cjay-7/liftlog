import { describe, expect, it } from "vitest";

import type { ChartPoint } from "@/lib/domain/chart-data";
import type { PersonalRecord } from "@/lib/domain/personal-records";
import {
  liftSummaryText,
  sparklineCoords,
  sparklineLabel,
} from "@/lib/lift-view";

const point = (date: string, topWeightKg: number, topReps = 5): ChartPoint => ({
  date,
  topWeightKg,
  topReps,
  volumeKg: topWeightKg * topReps,
});

const record = (date: string, weightKg: number): PersonalRecord => ({
  date,
  weightKg,
  reps: 5,
});

describe("liftSummaryText", () => {
  it("says there are no sessions when the lift has none", () => {
    const text = liftSummaryText([], []);
    expect(text.latest).toBe("No sessions logged yet.");
    expect(text.lastRecord).toBe("No personal records yet.");
    expect(text.latest).not.toMatch(/undefined|NaN/);
  });

  it("describes the latest top set and last record", () => {
    const text = liftSummaryText(
      [point("2026-12-01", 100), point("2026-12-03", 102.5, 4)],
      [record("2026-12-01", 100), record("2026-12-03", 102.5)],
    );
    expect(text.latest).toBe(
      "Latest top set: 102.5 kg for 4 reps. 2 personal records so far.",
    );
    expect(text.lastRecord).toBe("Last record: 102.5 kg on 2026-12-03.");
  });

  it("uses the singular for one record", () => {
    const text = liftSummaryText(
      [point("2026-12-01", 100)],
      [record("2026-12-01", 100)],
    );
    expect(text.latest).toContain("1 personal record so far.");
  });
});

describe("sparklineLabel", () => {
  it("reports no sessions for an empty lift", () => {
    expect(sparklineLabel("squat", [])).toBe("squat: no sessions yet");
  });

  it("uses the singular for one session and names the weight once", () => {
    expect(sparklineLabel("squat", [point("2026-12-01", 80)])).toBe(
      "squat top weight, 1 session at 80 kilograms",
    );
  });

  it("describes a range for several sessions", () => {
    expect(
      sparklineLabel("bench", [
        point("2026-12-01", 60),
        point("2026-12-03", 65),
      ]),
    ).toBe("bench top weight over 2 sessions, from 60 to 65 kilograms");
  });
});

describe("sparklineCoords", () => {
  it("returns nothing for no points", () => {
    expect(sparklineCoords([], 224, 56)).toEqual([]);
  });

  it("draws a flat line across the width for a single point", () => {
    const coords = sparklineCoords([point("2026-12-01", 80)], 224, 56);
    expect(coords).toHaveLength(2);
    expect(coords[0]?.x).toBe(0);
    expect(coords[1]?.x).toBe(224);
    expect(coords[0]?.y).toBe(coords[1]?.y);
  });

  it("puts the heaviest session at the top of the chart", () => {
    const coords = sparklineCoords(
      [point("2026-12-01", 60), point("2026-12-03", 70)],
      224,
      56,
    );
    const [first, second] = coords;
    expect(second?.y).toBeLessThan(first?.y ?? 0);
    expect(second?.x).toBe(224);
  });

  it("keeps every coordinate inside the chart", () => {
    const coords = sparklineCoords(
      [
        point("2026-12-01", 60),
        point("2026-12-03", 70),
        point("2026-12-05", 65),
      ],
      224,
      56,
    );
    for (const c of coords) {
      expect(c.x).toBeGreaterThanOrEqual(0);
      expect(c.x).toBeLessThanOrEqual(224);
      expect(c.y).toBeGreaterThanOrEqual(0);
      expect(c.y).toBeLessThanOrEqual(56);
    }
  });
});
