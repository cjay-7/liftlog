# Project 3 evidence index

Where each requirement of the Project 3 page is in this repository. Gaps are listed plainly at the end.

## Claude Code mastery

| Requirement                                              | Where                                                                                                                                                                                                                                                                                                                                                                  |
| -------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| CLAUDE.md with `@imports` and git evolution              | `CLAUDE.md` imports four docs. `git log --follow CLAUDE.md` shows v1 (`c47b947`), the imports (`b03d863`), the `/init` improvements (`a925afd`) and the setup section (`c977193`). `/init` output: `docs/init-output.md`.                                                                                                                                              |
| At least 2 skills, one iterated v1 to v2                 | `.claude/skills/add-feature` (v1 in `docs/hw5/add-feature-v1.md`, changelog in `docs/hw5/skill-changelog.md`, run on five tasks) and `.claude/skills/review-pr` (used on both PRs).                                                                                                                                                                                    |
| At least 2 hooks, one tool-use and one quality hook      | `.claude/settings.json` and `.claude/hooks/`: PreToolUse `protect-files.sh`, PostToolUse `typecheck-on-edit.sh`, Stop `run-tests-on-stop.sh`. Each hook was tested by feeding it sample input. The only record of a hook firing inside an agent run is one line in the agent's reply (`docs/hw5/p3-run-deload-output.txt`), not raw hook output.                       |
| MCP server in `.mcp.json` with use evidence              | `.mcp.json` (context7). Two tasks: `docs/hw5/mcp-run-output.txt` and `docs/hw5/mcp-run2-output.txt`. Setup: `docs/hw5/mcp-setup.md`.                                                                                                                                                                                                                                   |
| At least 1 agent with evidence                           | `.claude/agents/security-reviewer.md`. Run on both PR branches: `docs/hw5/p3-security-reviewer-output.txt`, summarized in a PR 2 comment.                                                                                                                                                                                                                              |
| Parallel development in worktrees                        | Two worktrees, two branches built at the same time: `feature/streaks` and `feature/deload-suggestion` (run outputs `docs/hw5/p3-run-streaks-output.txt` and `p3-run-deload-output.txt`).                                                                                                                                                                               |
| 2 PRs with writer/reviewer, C.L.E.A.R. and AI disclosure | PR 1 and PR 2 on GitHub. A writer agent (`/add-feature`) wrote each. A different agent (`/review-pr`) left a C.L.E.A.R. review, a writer agent fixed the findings test first, and the reviewer ran again. Outputs: `docs/hw5/p3-review-pr*-output.txt`, `p3-review2-pr*-output.txt`, `p3-writer-pr*-output.txt`. Disclosure block: `.github/pull_request_template.md`. |
| Auto-memory                                              | Not demonstrated in the repo. See gaps.                                                                                                                                                                                                                                                                                                                                |

## Testing

| Requirement                                     | Where                                                                                                                                                                                                                     |
| ----------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| TDD red, green, refactor for 3 or more features | Stalls (`3ab6822`, `3fbeb4e`, `119255e`), personal records (`a646abd`, `7fd4dd5`), volume trend (`595d9be`, `a74065e`), streak (`cdcc196`, `b40aa42`) and deload (`1f9490d`, `3946758`, `8213a3c`).                       |
| Unit and property tests                         | `tests/`, including `tests/properties.test.ts` (fast-check). Mutation checks: `docs/hw5/mcp-setup.md`.                                                                                                                    |
| 70% or more coverage                            | `npm run test:coverage`: about 97% to 99%, counted over `src/lib` only (domain and view helpers). Components and the API route are not counted. A 70% threshold is enforced.                                              |
| Integration and E2E test                        | E2E: 7 Playwright tests in `e2e/app.spec.ts`, run in CI against a production build. Integration: `tests/api-summary.test.ts` calls the route handler directly on demo data. There is no database-backed integration test. |

## CI and security

| Requirement                | Where                                                                                                                                                                                                                                         |
| -------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Pipeline stages            | `.github/workflows/ci.yml`: lint and format, typecheck, tests with coverage, npm audit and secrets, AI review (needs an `ANTHROPIC_API_KEY` secret), Playwright, preview and production deploy (these two only print a message, see Gaps).    |
| Security gates (4 or more) | Pre-commit secrets check (`.githooks/pre-commit`, and gitleaks in CI), `npm audit` in CI, the `security-reviewer` sub-agent, security criteria in `docs/definition-of-done.md`, OWASP notes in `docs/security.md`, which `CLAUDE.md` imports. |

## Gaps

- **The app serves demo data only.** There is a Next.js app (lifter dashboard, coach view, AI suggestion queue, `GET /api/summary`) with Playwright end to end tests that run in CI. There is no database, no sign in and no saved data. The two roles are two pages, not two accounts.
- **The AI suggestion is written by hand.** The Claude Agent SDK call is not wired up. The page says so.
- **The security-reviewer sub-agent flagged the missing access checks** on the coach view and the API, and the missing audit trail for decisions. These need the database first. See the comment on PR 3.
- **Vercel:** the app is deployed to production at https://liftlog-bay-nine.vercel.app, deployed from `main` with the Vercel CLI (`vercel deploy --prod`). Automatic deploys on push and preview URLs for pull requests are not working yet, because the Vercel account has no GitHub login connection. The CI preview and production deploy jobs only print a message.
- **The AI review job is skipped** until an `ANTHROPIC_API_KEY` secret is added to the repository.
- **Auto-memory** was not demonstrated in this repository.
- **Pair process:** this is a solo project, so there are no partner standups, sprints or partner reviews. The reviews on the PRs are by a second agent.
- **Blog post, video and showcase form** are separate deliverables outside this repository.
