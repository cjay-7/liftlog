# Security

- Never read, print or commit `.env` files or secrets. Secrets scanning runs before every commit and in CI.
- Every table has row level security. Never trust a user id sent by the client.
- Validate all input on the server. No SQL built from strings.
- OWASP Top 10 awareness: broken access control (row level security and tests for every role), injection (parameterized queries), cryptographic failures (HTTPS only, no secrets in code), insecure design (AI changes need approval), vulnerable dependencies (`npm audit` in CI), and logging failures (an audit log of what the AI read and what the lifter decided).
- Definition of done includes a security check: access tests for each new route and no new secrets in the diff.
