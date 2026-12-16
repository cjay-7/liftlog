# CLAUDE.md

This file gives Claude Code guidance for this repository.

@docs/architecture.md
@docs/testing.md
@docs/security.md
@docs/definition-of-done.md

# LiftLog

A training log for people who lift on a fixed split. Lifters log sets, see progress per lift, and get flagged when a lift stalls. A coach can be invited to view and comment. Claude drafts a weekly summary, and the lifter approves every suggested change.

## Commands

- `npm test` runs the unit tests.
- `npm run typecheck` runs `tsc --noEmit`.
- `npx vitest run tests/stalls.test.ts` runs one file, and `npx vitest run -t "flag a stalled lift"` runs tests by name.

## Current state

Built: the domain functions in `src/lib/domain`, a Next.js App Router app (`src/app`: the lifter dashboard at `/`, the coach view at `/coach` and `GET /api/summary`), view helpers in `src/lib/lift-view.ts`, unit tests in `tests/` and Playwright tests in `e2e/`. The app reads constant demo data from `src/lib/demo-data.ts`. It is deployed at https://liftlog-bay-nine.vercel.app.

Not built: the database and sign in (Supabase is the plan in `docs/architecture.md`), saved decisions and notes, and the Claude Agent SDK call. Issue #4 lists what the database PR must include.

- Coverage only counts `src/lib`, so new app logic belongs in a pure helper there, with tests, not inline in a component.

## Code notes

- Use the `@/` alias for `src/` in imports. It is set in both `tsconfig.json` and `vitest.config.ts`, so keep the two in sync.
- `beats()` and `topSetOf()` in `src/lib/domain/top-set.ts` are the shared ranking rule for stalls and chart data. Changing what counts as a better set changes both.
- `isStalled` leaves deload sessions out and sorts by ISO date string, so keep dates in `YYYY-MM-DD`. It needs more than the window of sessions before it flags a lift. `chartData` does not filter deloads on purpose, so do not copy that filter into it.
- Tests live in `tests/` and are named by story, for example `describe("story 4 flag a stalled lift")`.

## Rules

- Write the failing test first and commit it before the code.
- Domain logic lives in `src/lib/domain` as pure functions with no framework imports.
- Commits are Conventional Commits, one logical change each, for example `feat(stalls): flag a stalled lift`.
- Plans for bigger work go in `docs/plans/` so they survive a `/clear`.
- Permissions are in `.claude/settings.json`. Do not widen an allow rule to a `:*` prefix for commands that can print files, such as `git diff` or `git log`.

## Claude Code setup in this repo

- Skills: `/add-feature` builds a domain function test first (v1 and v2 in `docs/hw5/`), and `/review-pr` reviews a PR as a second agent with C.L.E.A.R.
- Hooks in `.claude/settings.json`: a PreToolUse guard for `.env` and the lockfile, a PostToolUse typecheck after TypeScript edits, and a Stop hook that blocks finishing while tests fail.
- Sub-agent: `.claude/agents/security-reviewer.md` reads a diff for security problems.
- MCP: `.mcp.json` connects context7 for current library docs.
- Every PR uses the template in `.github/pull_request_template.md`, including the AI disclosure block.

## Workflow for every issue

1. Explore: read only, and note how similar code is built.
2. Plan: use Plan mode, restate the acceptance criteria, and wait for approval.
3. Implement with TDD: red, green, refactor.
4. Commit: one logical change per commit.

## Context management

- Start each issue in a fresh session, or run `/clear` when switching issues.
- Run `/compact` when a session passes about 60% of the context window, and say what to keep: the acceptance criteria, the files in play and the failing test names.
- Resume an interrupted session with `claude --continue`.
- Keep anything that must survive a `/clear` in a file, not in the chat.
- Use a subagent for wide searches so file dumps stay out of the main context.
