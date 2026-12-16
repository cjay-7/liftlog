# HW5 retrospective: custom skill and MCP integration

Jay Choudhary. Project: LiftLog, my solo P3 project. Repo: https://github.com/cjay-7/liftlog. The skill is in `.claude/skills/add-feature/`, the MCP setup is in `.mcp.json` and `docs/hw5/`.

## How the custom skill changed my workflow

I built one skill, `/add-feature`. It takes a user story and builds a pure function test first, with separate red, green and refactor commits. Before it, I typed the same instructions into every prompt: write the test first, commit it alone, do not touch other files, keep dates as ISO strings. Now I type one line and the rules come with it.

The most useful part was running it and then fixing it. Version 1 was four short steps: write tests, write code, run the tests, commit. I ran it on a real task, the weekly summary for story 6. It worked, but it showed four problems. The run itself said v1 conflicted with my CLAUDE.md rule about committing the failing test first. The failing run was not shown, and the run made one combined commit. I split the red test commit out by hand afterwards, so the red commit in the history is my repair, not the skill's. The commit was blocked and left a half-staged mess. And part of my request was ambiguous, how deload sessions count, and the run guessed without telling me up front.

Version 2 fixed those, and I ran it on two more tasks (personal records and a week-over-week volume trend). It has separate red, green and refactor steps. It makes the test fail for the right reason and quote the failing line. It has a rule for a blocked commit, which is to unstage everything and give me the exact commands. And it lists its assumptions before writing code. Both times the history reads test commit, then feature commit, the failing line is in the reply, and six assumptions are listed. The third run made both commits itself with nothing blocked. I could review the decisions in thirty seconds instead of reading the code.

What got easier: reviewing. Because every run ends with the commits, the test counts and the assumptions in the same shape, I know where to look. What did not change: I still have to read the assumptions. v2 also guessed a story number, so a next version should take the story number as an argument.

## What MCP integration enabled

I connected context7, a documentation server, with `claude mcp add` and committed `.mcp.json`. The task was to set up 70% test coverage, which Project 3 requires. I told Claude Code to use the server and not its memory. It searched for the Vitest library, read the docs on coverage thresholds, and wrote the config from them. The reply named each call it made, so I could check where the answer came from. Coverage came out at 97% statements and 98% lines. A second MCP task looked up fast-check, installed it, and wrote three property-based tests, and I checked that two of the properties fail with a small counterexample when I break the code on purpose.

Before this, config for new tools came from whatever the model remembered. That has already hurt me once in this repo: TypeScript 7 removed an option and my typecheck failed while the tests passed. A docs server cuts that risk. It also has limits. It only helps if the prompt tells Claude to use it. It had no docs for my exact Vitest version and served the current ones. And a project server needs a one-time approval, so a fresh clone is not ready until someone runs `claude` once.

## What I would build next

- **Hooks.** A hook that runs the tests before Claude finishes a turn, and one that blocks edits to `.env` and CLAUDE.md. Right now those rules are only written down.
- **A sub-agent.** A reviewer agent that reads each pull request for security problems, since the security review of my settings file caught two real mistakes I had missed.
- **More skills.** A `/review-pr` skill with a checklist and a `/new-api-route` skill for when the app has routes.
- **A better MCP server.** A database server for Supabase, once the app has tables, so Claude can check row level security policies against the real schema.
