import type { Session } from "@/lib/domain/types";

/** The week the demo dashboards show. A Monday. */
export const DEMO_WEEK = "2026-12-07";
export const DEMO_LIFTS = ["squat", "bench", "deadlift"] as const;

const START = Date.UTC(2026, 9, 19); // Monday 2026-10-19
const DAY = 24 * 60 * 60 * 1000;

function iso(offsetDays: number): string {
  return new Date(START + offsetDays * DAY).toISOString().slice(0, 10);
}

function sets(exercise: string, weightKg: number, reps: number) {
  return Array.from({ length: 3 }, () => ({ exercise, weightKg, reps }));
}

/**
 * Eight weeks of a lifter on a three day split. Squat and deadlift keep
 * climbing. Bench stops at 67.5 kg after week 4, so it shows as stalled.
 */
export const DEMO_SESSIONS: Session[] = Array.from({ length: 8 }, (_, week) => {
  const squat = 80 + week * 2.5;
  const bench = [60, 62.5, 65, 67.5, 67.5, 67.5, 67.5, 67.5][week]!;
  const deadlift = 100 + week * 5;
  const monday = week * 7;
  return [
    {
      date: iso(monday),
      sets: [...sets("squat", squat, 5), ...sets("bench", bench, 5)],
    },
    { date: iso(monday + 2), sets: sets("deadlift", deadlift, 5) },
    {
      date: iso(monday + 4),
      sets: [...sets("squat", squat - 5, 5), ...sets("bench", bench - 2.5, 8)],
    },
  ];
}).flat();

/** A suggestion a person wrote by hand. The AI call is not wired yet. */
export const DEMO_SUGGESTION = {
  id: "s1",
  text: "Bench has not improved in 4 sessions. Try 3 sets of 8 at 62.5 kg on Friday, then return to 67.5 kg next week.",
};
