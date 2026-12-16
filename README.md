# LiftLog

A training log for people who lift on a fixed split. Lifters log sets, see progress per lift, and get flagged when a lift stalls. An invited coach can view and comment. Claude drafts a weekly summary and suggests the next session, and the lifter approves every change.

**Live demo:** https://liftlog-bay-nine.vercel.app (demo data only). API: `/api/summary?week=2026-12-07`.

**Video walkthrough (about 9 minutes):** https://northeastern.hosted.panopto.com/Panopto/Pages/Viewer.aspx?id=03e6323d-4b4c-4488-babf-b52200b05ea8

**Blog post:** https://dev.to/cjay7/what-i-learned-giving-claude-code-rules-hooks-and-a-second-pair-of-eyes-3e03

This repository is a Project 3 for the course CS6983, built solo with Claude Code. **Status:** the domain logic, a demo web app (Next.js), tests, Claude Code setup and CI are done. The database, sign in and the AI call are not built yet. See [Status](#status).

## What exists today

Pure TypeScript functions in `src/lib/domain`, each built test first:

| Function           | What it does                                                              |
| ------------------ | ------------------------------------------------------------------------- |
| `isStalled`        | Flags a lift with no new best in the last 3 sessions, leaving deloads out |
| `chartData`        | One point per session for a lift: top weight, reps and volume             |
| `weeklySummary`    | Sessions, sets and volume for a Monday-to-Sunday week                     |
| `personalRecords`  | Each session that set a new personal record                               |
| `volumeTrend`      | This week's volume against last week's, as a percent change               |
| `trainingStreak`   | Consecutive weeks that met the session target                             |
| `deloadSuggestion` | Suggests a deload week after a run of hard weeks, ignoring future dates   |

## Architecture

```mermaid
flowchart LR
  Lifter[Lifter browser] --> Web[Next.js app on Vercel]
  Coach[Coach browser] --> Web
  Web --> Domain[Domain logic: src/lib/domain]
  Web --> DB[(Supabase Postgres + row level security)]
  Web --> Agent[Claude Agent SDK: weekly summary]
  Agent -->|proposes only| Queue[Suggestion queue]
  Queue -->|lifter approves| DB
  Agent --> Log[Audit log of what AI read and what was decided]
```

Built today: the domain box, its tests and a Next.js app on Vercel that reads demo data. The database, sign in and the AI call are the target design in [docs/architecture.md](docs/architecture.md).

## Run it

```bash
npm ci
npm test               # unit and property tests
npm run test:coverage  # coverage with a 70% threshold
npm run typecheck
npm run lint
```

## Claude Code setup

See [CLAUDE.md](CLAUDE.md). It imports the architecture, testing, security and definition-of-done docs. The repo has two skills (`/add-feature`, `/review-pr`), three hooks, a `security-reviewer` sub-agent, a context7 MCP server in `.mcp.json`, and a CI pipeline in `.github/workflows/ci.yml`. The Homework 4 and 5 evidence is in [docs/session-log.md](docs/session-log.md) and `docs/hw5/`.

## Status

Done: domain logic with test-first history, 70%+ coverage, property-based tests, a Next.js app with a lifter dashboard, a coach view (it shows every lift and has a note box that is not saved), an AI suggestion queue (the AI only proposes) and `GET /api/summary`, Playwright end to end tests, skills, hooks, a sub-agent, MCP, lint, format, typecheck, secrets scanning, security headers and CI.

Not done: the database (Supabase), sign in, saved suggestion decisions and coach notes, the Claude Agent SDK call (the demo suggestion is written by hand), the blog post and the demo video. The app serves demo data only.
