# Plan: chart data for one lift (story 3)

Explore found no existing code yet, so this plan sets the shape other features reuse: `Session` and `SetEntry` in `src/lib/domain/types.ts`, pure functions in `src/lib/domain`, tests in `tests/`.

## Acceptance criteria

1. For one exercise, return one point per session that contains it, oldest first.
2. Each point has the date, the top weight, the reps at that weight, and the total volume (weight times reps, summed).
3. Sessions without the exercise are skipped. A lift never logged returns an empty list.

## Files

| File                           | Change                                |
| ------------------------------ | ------------------------------------- |
| `src/lib/domain/types.ts`      | New. Shared types.                    |
| `src/lib/domain/chart-data.ts` | New. `chartData(sessions, exercise)`. |
| `tests/chart-data.test.ts`     | New.                                  |

## Order

Implement, then commit. The tests ship with the code in this part, and Part 3 (stalls) is the strict red, green, refactor feature.
