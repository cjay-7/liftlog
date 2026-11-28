/** One set: weight in kilograms and whole reps. */
export type SetEntry = { exercise: string; weightKg: number; reps: number };

/** One training session on an ISO date such as `2026-12-01`. */
export type Session = {
  date: string;
  /** A deload week is lighter on purpose and never counts as a stall. */
  isDeload?: boolean;
  sets: SetEntry[];
};
