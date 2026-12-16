# Definition of done

A change is done when all of these are true.

## Quality

- The failing test was committed before the code, and the history shows red, green, then refactor.
- `npm test`, `npm run typecheck`, `npm run lint` and `npm run format:check` pass.
- Coverage for `src/lib/domain` stays at or above 70%.
- The PR description has the AI disclosure block filled in.
- A second agent reviewed the PR with C.L.E.A.R. (Context, Logic, Evidence, Assumptions, Risk), and its comment is on the PR.

## Security acceptance criteria

- No secrets, keys or `.env` values are in the diff. The pre-commit hook and CI both scan for them.
- Every input that could be wrong (dates, numbers, ids) is validated on the server with a clear error.
- A route or query never trusts a user id from the request. It reads it from the verified session.
- A coach can only read data the lifter shared. A test proves it for each new route.
- The AI can propose changes but never apply them. Every suggestion waits for approval and is logged.
- New dependencies pass `npm audit --audit-level=high`.
- The `security-reviewer` sub-agent has read the diff and its findings are fixed or answered.
