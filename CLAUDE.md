@docs/architecture.md
@docs/testing.md
@docs/security.md

# LiftLog

A training log for people who lift on a fixed split. Lifters log sets, see progress per lift, and get flagged when a lift stalls. A coach can be invited to view and comment. Claude drafts a weekly summary, and the lifter approves every suggested change.

## Commands

- `npm test` runs the unit tests.
- `npm run typecheck` runs `tsc --noEmit`.

## Rules

- Write the failing test first and commit it before the code.
- Domain logic lives in `src/lib/domain` as pure functions with no framework imports.
- Commits are Conventional Commits, one logical change each, for example `feat(stalls): flag a stalled lift`.
- Plans for bigger work go in `docs/plans/` so they survive a `/clear`.
- Permissions are in `.claude/settings.json`. Do not widen an allow rule to a `:*` prefix for commands that can print files, such as `git diff` or `git log`.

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
