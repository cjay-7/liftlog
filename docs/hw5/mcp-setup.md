# MCP integration: context7 (HW5, part 2)

## What it is and why

context7 is a documentation server. It gives Claude Code the current docs for a library instead of what the model remembers. This project uses Vitest 5, TypeScript 7 and soon Next.js 16 and Supabase, all newer than much of what a model has seen, so a docs server removes a source of wrong config. TypeScript 7 already broke the `baseUrl` option once in this repo (see `docs/session-log.md`).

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

| Step | What happened |
| --- | --- |
| `resolve-library-id` | Searched "Vitest" and picked `/vitest-dev/vitest`, because it had the most snippets and the highest score of three matches. |
| `query-docs` (thresholds) | Returned the shape of `coverage.thresholds`: `lines`, `branches`, `functions`, `statements` as minimum percentages. It said it had no docs indexed for 5.1.2 and served the current ones. |
| `query-docs` (provider) | Returned `coverage: { provider: 'v8' }`, the `include` option, and `npm i -D @vitest/coverage-v8`. |
| Edit | Added the `test.coverage` block to `vitest.config.ts` and a `test:coverage` script. |
| Blocked | The sandboxed run could not run `npm install`. I ran `npm install` and `npm run test:coverage` myself. |
| Result | Statements 97.4%, branches 92.9%, functions 95.2%, lines 98.5%. All above the 70% threshold. |

## What it makes possible that was not before

- The config came from the docs, not from memory, and the run named which docs it used.
- The tool call trail (which library, which query) is visible, so a reviewer can check the source.
- The same setup is shared through `.mcp.json`, so every session in this repo gets it.

## Limits

- A docs server only helps when the prompt tells Claude to use it. The run above said so in the prompt.
- context7 said it had no docs for the exact installed version, so the answer is the current docs, which may differ.
- Project servers need a one-time approval, so a fresh clone is not ready until someone runs `claude` once.
