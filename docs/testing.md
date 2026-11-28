# Testing

- Test-driven development on every feature: write the failing test, commit it as `test(<scope>): ...`, write the smallest code that passes and commit it as `feat(<scope>): ...`, then refactor with the tests green.
- Unit tests (Vitest) cover all of `src/lib/domain`. Integration tests cover API routes against a local database. End to end tests (Playwright) cover the main flows.
- Name tests by behavior. Never weaken, skip or delete a test to make it pass.

The chart data feature (story 3) shipped its tests and code in one commit. That was a one-off for the Explore, Plan, Implement, Commit exercise. Every later feature follows the failing-test-first rule.
