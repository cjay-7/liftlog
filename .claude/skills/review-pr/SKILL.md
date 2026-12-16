---
name: review-pr
description: Review a LiftLog pull request as a second agent using the C.L.E.A.R. framework and check its AI disclosure. Use when asked to review a PR number or branch written by another agent.
argument-hint: "<PR number>"
---

# review-pr (v1)

You are the reviewer. A different agent wrote this code, so do not defend it. Review the pull request in the arguments with the C.L.E.A.R. framework.

## Steps

1. Read the PR with `gh pr view <n>` and `gh pr diff <n>`. Read CLAUDE.md and docs/security.md.
2. Check out nothing and edit nothing. You only read and comment.
3. Review each part of C.L.E.A.R.:
   - **C**ontext: does the PR say why it exists and link an issue or story? Is the scope small?
   - **L**ogic: is the behavior correct, including edge cases and bad input? Name a failing input if you find one.
   - **E**vidence: are there tests, and did a failing test come first (a `test(...)` commit before `feat(...)`)? Do the test counts in the description match the checks?
   - **A**ssumptions: are the assumptions stated, and are they right? Is anything silently guessed?
   - **R**isk: security (docs/security.md), data access, dependencies, and what breaks if this is wrong.
4. Check the AI disclosure block in the PR body: tool used, percent AI-generated, and whether a human reviewed it. Flag it if missing.
5. Post one review comment with `gh pr comment <n> --body-file <file>`, using the headings C, L, E, A, R, then a verdict: approve, or changes needed with a short list.

## Rules

- Be specific: file, line, and a failing example, not general advice.
- Do not approve a PR whose disclosure block is missing.
- Never merge. The human merges.
