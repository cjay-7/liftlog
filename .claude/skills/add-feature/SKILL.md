---
name: add-feature
description: Add a new domain feature to LiftLog test first, with separate red, green and refactor commits. Use when asked to build a pure function in src/lib/domain from a user story.
argument-hint: "<the story and the behavior, in one or two sentences>"
---

# add-feature (v2)

Build the feature described in the arguments as a pure function in `src/lib/domain`, test first. Follow CLAUDE.md. Where this file and CLAUDE.md differ, CLAUDE.md wins.

## Before writing anything

1. Read `CLAUDE.md`, `docs/testing.md`, `docs/security.md`, `src/lib/domain/types.ts` and the closest existing feature in `src/lib/domain` (for example `stalls.ts`).
2. List your assumptions in one short block. Do this for every part of the request that could be read two ways, such as how deload sessions count. Keep each assumption small and cheap to change. Do not stop to ask questions: this skill runs without a person watching.

## Red

3. Write the tests in `tests/<feature>.test.ts`. Name them by behavior, in a `describe("story N ...")` block. Cover the normal case, the edges, and bad input.
4. Run `npx vitest run tests/<feature>.test.ts`. It must fail because the feature does not exist yet, not because of a typo in the test. Show the failing line in your reply.
5. Commit only the test file: `test(<scope>): add failing tests for <behavior>`.

## Green

6. Write the smallest code that passes, in `src/lib/domain/<feature>.ts`. Run the full `npx vitest run` and `npm run typecheck`.
7. Commit only the code: `feat(<scope>): <summary>`.

## Refactor

8. Remove duplication, reusing helpers such as `topSetOf` and `beats` in `top-set.ts` instead of copying them. Run the tests again. Commit as `refactor(<scope>): <summary>`, or skip the commit if nothing changed.

## Constraints

- Pure functions only: no React, Next, Supabase or file system imports, and no new dependencies.
- Use the `@/` alias for imports. Dates are ISO `YYYY-MM-DD` strings and weights are kilograms.
- Validate input that could be wrong (dates, window sizes) and throw a `RangeError` with a clear message, as `docs/security.md` asks.
- Never weaken, skip or delete a test to make it pass. If a test looks wrong, fix the test in its own commit and say why.
- Touch only the feature's files. Do not edit CLAUDE.md, settings, or other features.
- Every commit message ends with the `Co-Authored-By` trailer.

## If a commit is blocked

Do not leave files staged. Unstage them, then end your reply with the exact commands the person should run, one per commit, in order.

## Final reply

Keep it short:

- The commits you made, with hashes.
- The test results (counts) and the typecheck result.
- The assumptions, one line each.
- Anything you could not do and why.
