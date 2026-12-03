# CareerOS

An AI-powered career operating system for college students. One profile feeds every module:
discovery, roadmap, learning, portfolio, opportunities, professional identity and job matching —
with a persistent AI Career Agent on every page.

## Stack

Next.js 15 (App Router) · React 19 · TypeScript · Tailwind CSS v4 · MySQL (`mysql2`) · platform LLM gateway.

## Phase 1 scope

- Authentication (email + password, scrypt hashes, opaque DB sessions) plus a labelled demo account.
- Multi-step onboarding that auto-saves a single student profile.
- Responsive app shell: sidebar on desktop, bottom nav on mobile.
- Dashboard: journey progress (8 steps), AI "this week's focus" (weekly cache + graceful fallback),
  quick links to every module, profile snapshot.
- AI Career Agent drawer on every page, grounded in the profile, journey and current page.
- Routed placeholders for Discover, Roadmap, Learn, Showcase, Opportunities, Identity and Jobs.

## Data

The schema lives in `db/schema.sql` and is applied idempotently at server start by
`instrumentation.ts` → `lib/db/bootstrap.ts`, which also seeds the demo account
(`demo@careeros.app` / `careeros`, sample data). `npm run db:setup` runs the same setup from the CLI.

## Supabase

The auth and data layers are isolated in `lib/auth/*` and `lib/repos/*` using plain SQL. To switch
authentication to Supabase, provide `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`
(or a Supabase Postgres `DATABASE_URL`), then replace the session adapter — no UI changes required.

## Scripts

```bash
npm run dev        # development server on :3000
npm run build      # production build
npm run typecheck  # TypeScript check
npm run db:setup   # apply schema and seed the demo account
```
