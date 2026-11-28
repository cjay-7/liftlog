import type { Session } from "./types";

export type ChartPoint = {
  date: string;
  topWeightKg: number;
  /** Reps at the top weight. If two sets share it, the higher reps. */
  topReps: number;
  /** Weight times reps, summed over the exercise's sets that day. */
  volumeKg: number;
};

/** One point per session that has the exercise, oldest first. */
export function chartData(
  sessions: readonly Session[],
  exercise: string,
): ChartPoint[] {
  const points: ChartPoint[] = [];
  for (const session of sessions) {
    const sets = session.sets.filter((set) => set.exercise === exercise);
    if (sets.length === 0) continue;
    let top = sets[0]!;
    for (const set of sets) {
      if (
        set.weightKg > top.weightKg ||
        (set.weightKg === top.weightKg && set.reps > top.reps)
      ) {
        top = set;
      }
    }
    points.push({
      date: session.date,
      topWeightKg: top.weightKg,
      topReps: top.reps,
      volumeKg: sets.reduce((sum, set) => sum + set.weightKg * set.reps, 0),
    });
  }
  return points.sort((a, b) => a.date.localeCompare(b.date));
}
