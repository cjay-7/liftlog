import type { ChartPoint } from "@/lib/domain/chart-data";
import type { PersonalRecord } from "@/lib/domain/personal-records";

const plural = (n: number, one: string, many: string) =>
  `${n} ${n === 1 ? one : many}`;

/** The two text lines under a lift's name. Safe for a lift with no sessions. */
export function liftSummaryText(
  points: readonly ChartPoint[],
  records: readonly PersonalRecord[],
): { latest: string; lastRecord: string } {
  const latest = points.at(-1);
  const lastRecord = records.at(-1);
  return {
    latest: latest
      ? `Latest top set: ${latest.topWeightKg} kg for ${latest.topReps} reps. ${plural(records.length, "personal record", "personal records")} so far.`
      : "No sessions logged yet.",
    lastRecord: lastRecord
      ? `Last record: ${lastRecord.weightKg} kg on ${lastRecord.date}.`
      : "No personal records yet.",
  };
}

/** The screen reader label for a lift's chart. */
export function sparklineLabel(
  lift: string,
  points: readonly ChartPoint[],
): string {
  const first = points[0];
  const last = points.at(-1);
  if (!first || !last) return `${lift}: no sessions yet`;
  if (points.length === 1) {
    return `${lift} top weight, 1 session at ${first.topWeightKg} kilograms`;
  }
  return `${lift} top weight over ${points.length} sessions, from ${first.topWeightKg} to ${last.topWeightKg} kilograms`;
}

/**
 * Chart coordinates for the top weight per session. A single session is drawn
 * as a flat line across the chart so it is still visible.
 */
export function sparklineCoords(
  points: readonly ChartPoint[],
  width: number,
  height: number,
): { x: number; y: number }[] {
  if (points.length === 0) return [];
  const weights = points.map((p) => p.topWeightKg);
  const min = Math.min(...weights);
  const span = Math.max(...weights) - min || 1;
  const yFor = (kg: number) => height - 4 - ((kg - min) / span) * (height - 8);
  if (points.length === 1) {
    const y = yFor(min);
    return [
      { x: 0, y },
      { x: width, y },
    ];
  }
  const step = width / (points.length - 1);
  return points.map((p, i) => ({ x: i * step, y: yFor(p.topWeightKg) }));
}
