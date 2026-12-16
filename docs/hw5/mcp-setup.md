# MCP integration: context7 (HW5, part 2)

## What it is and why

context7 is a documentation server. It gives Claude Code the current docs for a library instead of what the model remembers. This project uses Vitest 5, TypeScript 6 (it tried 7 first) and Next.js 16, with Supabase planned, all newer than much of what a model has seen, so a docs server removes a source of wrong config. TypeScript 7 broke the `baseUrl` option once in this repo, before context7 was added (see `docs/session-log.md`). That is the kind of mistake a docs server is meant to prevent.

## How to reproduce

1. Add the server to the project. This writes `.mcp.json`, which is committed so a partner gets the same setup:
   ```bash
   claude mcp add --scope project --transport http context7 https://mcp.context7.com/mcp
   ```
2. Start `claude` in the repo. Claude Code asks you to approve a project server the first time. Approve it, then check it with `/mcp` or `claude mcp list`. Before approval it shows "Pending approval".
3. For a non-interactive run, load the file directly: `claude -p "<task>" --mcp-config .mcp.json`.
4. No key is needed for basic use. context7 allows more requests with an API key, which would go in an environment variable and never in `.mcp.json`.

## What it enabled: one real task

The task and its full output are in `docs/hw5/mcp-run-output.txt`. The prompt asked Claude Code to look up the current Vitest docs for coverage thresholds and then set up 70% coverage for `src/lib/domain`, which Project 3 requires.

| Step                      | What happened                                                                                                                                                                             |
| ------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `resolve-library-id`      | Searched "Vitest" and picked `/vitest-dev/vitest`, because it had the most snippets and the highest score of three matches.                                                               |
| `query-docs` (thresholds) | Returned the shape of `coverage.thresholds`: `lines`, `branches`, `functions`, `statements` as minimum percentages. It said it had no docs indexed for 5.1.2 and served the current ones. |
| `query-docs` (provider)   | Returned `coverage: { provider: 'v8' }`, the `include` option, and `npm i -D @vitest/coverage-v8`.                                                                                        |
| Edit                      | Added the `test.coverage` block to `vitest.config.ts` and a `test:coverage` script.                                                                                                       |
| Blocked                   | The sandboxed run could not run `npm install`. I ran `npm install` and `npm run test:coverage` myself.                                                                                    |
| Result                    | Statements 97.4%, branches 92.9%, functions 95.2%, lines 98.5%. All above the 70% threshold.                                                                                              |

## What it makes possible that was not before

- The config came from the docs, not from memory, and the run named which docs it used.
- The tool call trail (which library, which query) is visible, so a reviewer can check the source.
- The same setup is shared through `.mcp.json`, so every session in this repo gets it.

## Limits

- A docs server only helps when the prompt tells Claude to use it. The run above said so in the prompt.
- context7 said it had no docs for the exact installed version, so the answer is the current docs, which may differ.
- Project servers need a one-time approval, so a fresh clone is not ready until someone runs `claude` once.

## Second task: property-based tests with docs from context7

The first task above left two manual steps, because `npm install` was blocked in the run. For the second task I allowed `npm install`, `npm ls`, `git add` and `git commit` for the run, so it finished alone. The full output is in `docs/hw5/mcp-run2-output.txt`.

| Step                 | What happened                                                                                                                        |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| `resolve-library-id` | Searched "fast-check" and chose `/dubzzz/fast-check` (1848 snippets).                                                                |
| `query-docs`         | Returned the `fc.assert(fc.property(...))` form and the optional `@fast-check/vitest` connector. The run used plain `fast-check`.    |
| Install              | `fast-check ^4.11.0`, committed alone as `be8a3ef chore(deps)`.                                                                      |
| Tests                | `tests/properties.test.ts` with three properties, committed as `5640f9d test(properties)`. All 50 tests pass and typecheck is clean. |

### Checking that the properties can fail

The run said it had not shown that the properties can fail. I checked by breaking the code on purpose and restoring it after each try:

| Change to the code                                         | Result                                                                                   |
| ---------------------------------------------------------- | ---------------------------------------------------------------------------------------- |
| In `stalls.ts`, `<=` became `<` in the session count check | The `isStalled` property failed with a counterexample of two sessions and a window of 2. |
| In `chart-data.ts`, the final sort was removed             | The `chartData` property failed with two sessions in the wrong date order.               |

Both counterexamples were shrunk to the smallest input that fails. After restoring the files, all 50 tests passed again.
