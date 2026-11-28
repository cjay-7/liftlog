# LiftLog

A training log for people who lift on a fixed split. Lifters log sets, see progress per lift, and get flagged when a lift stalls. A coach can be invited to view and comment. Claude drafts a weekly summary, and the lifter approves every suggested change.

## Commands

- `npm test` runs the unit tests.
- `npm run typecheck` runs `tsc --noEmit`.

## Rules

- Write the failing test first and commit it before the code.
- Domain logic lives in `src/lib/domain` as pure functions with no framework imports.
