# Architecture

- Next.js (App Router) full stack, Supabase for Postgres, auth and real-time comments, Vercel for hosting.
- Domain logic is pure TypeScript in `src/lib/domain`: no React, Next or Supabase imports. It is easy to test and reused by the API and the UI.
- Weights are stored in kilograms as numbers. Dates are ISO strings such as `2026-12-01`.
- Access is enforced in the database with row level security: a lifter sees their own data and a coach sees only what the lifter shares.
- The AI weekly summary only proposes changes. Each one waits in a queue until the lifter approves it.
