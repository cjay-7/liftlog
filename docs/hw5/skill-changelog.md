# add-feature skill: v1 to v2

v1 is saved as `docs/hw5/add-feature-v1.md` and in git history at 4e4c763. v2 is `.claude/skills/add-feature/SKILL.md`.

## What happened when v1 ran on a real task

Task 1 was a weekly summary for story 6 (`weeklySummary`). The full output is in `docs/hw5/run1-v1-output.txt`. Four problems showed up:

| Problem seen in the run | Why it happened | Change in v2 |
| --- | --- | --- |
| The run said v1 "conflicts with the test-first-commit-first rule in CLAUDE.md". It followed CLAUDE.md, but only because it noticed. | v1 said "write tests, write code, run tests, commit your work". That is one commit at the end. | Separate Red, Green and Refactor steps, each with its own commit and commit message. CLAUDE.md wins on any conflict. |
| No red commit exists in the history. One test had failed because of a mistake in the test data, and the original failing run was lost. | v1 never asked to show the failing run before writing code. | Step 4: the test must fail because the feature is missing, and the failing line goes in the reply. Step 5 commits the test alone. |
| The commit was blocked. The test file was left staged, the code was untracked, and the test had a later edit, so the staged copy was out of date. | v1 had no plan for a blocked commit. | A "If a commit is blocked" section: unstage everything and end with the exact commands for the person to run. |
| Part of the request was ambiguous: "deload sessions are counted separately". The run guessed that deloads leave the other totals. It also added input validation nobody asked for. | v1 gave no rule for ambiguity or for what to validate. | Step 2 lists assumptions up front, and the final reply repeats them. A constraint says to validate input and throw a `RangeError`. |

## Other changes

- Added `argument-hint` to the frontmatter.
- Added constraints that came from the repo: pure functions only, no new dependencies, the `@/` alias, reuse `top-set.ts`, touch only the feature's files.
- Added a fixed shape for the final reply, so runs are easy to compare.

## What happened when v2 ran on a second real task

Task 2 was personal records (`personalRecords`). The full output is in `docs/hw5/run2-v2-output.txt`.

| What v1 got wrong on task 1 | What v2 did on task 2 |
| --- | --- |
| One combined commit, no red commit | Two commits: `a646abd` test, then `7fd4dd5` feat. The history reads red, then green. |
| No failing run on record | The reply quotes the failing line: `Cannot find package '@/lib/domain/personal-records'`. |
| Commit blocked and files left staged | Both commits went through. The blocked-commit rule was not needed this time. |
| Assumptions were hidden | Six assumptions are listed, such as deloads being left out and a tie not counting as a record. |

## What v2 still gets wrong

- It guessed the story number ("story 7"). A later version should take the story number as an argument.
- It skipped the refactor commit because nothing changed. That is allowed, but a reviewer may want to see a deliberate no-op noted in the commit list.
- The "blocked commit" path is untested. Task 1 hit it before v2 existed, and task 2 did not.
