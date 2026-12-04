# CareerOS — TODO (Phase 1)

- [x] **Project foundation**: Next.js App Router + Tailwind CSS v4 project running on port 3000, `/manus-routes.json` served, `/api/health` returns 200 JSON, managed MySQL schema applied idempotently at startup (`instrumentation.ts` → `lib/db/bootstrap.ts`).
- [x] **Auth**: sign up and log in with email + password (scrypt); sessions validated server-side against MySQL; protected routes redirect to `/login` when signed out (middleware + `requireUser`); logout clears the session; a clearly labelled demo account ("Sample data") opens in one click; friendly inline errors for wrong password, duplicate email and invalid input.
- [x] **Onboarding**: a short, friendly 5-step form collecting name, college, year, branch, skills, interests and goals; each step validates, auto-saves to the profile, supports back/next and shows progress; finishing marks onboarding complete and lands on the dashboard; returning users with a complete profile are redirected to the dashboard, and `/onboarding?edit=1` edits the profile.
- [x] **Profile storage**: profile stored per user in MySQL (skills/interests as JSON), editable after onboarding, exposed through `GET`/`PUT /api/profile`.
- [x] **Dashboard layout**: responsive shell with a sidebar on desktop (all 9 modules + agent) and a bottom nav on mobile; dashboard shows a journey progress bar over the 8 journey steps, "this week's focus" (AI-generated with loading skeleton, error retry and weekly cache), quick links to every module, and a profile snapshot.
- [x] **AI Career Agent**: a persistent chat panel available on every page, reading the student profile and current page; answers questions like "what should I do this week?"; messages persist per user; shows loading, error/retry states; blocks duplicate sends; suggested actions link into modules; conversation can be cleared.
- [x] **Design**: calm blue/purple palette, card-based layout, progress indicators, mobile-first, consistent focus states and reduced-motion support.
- [x] **Module routing**: Discover, Roadmap, Learn & Upskill, Build & Showcase, Opportunities, Professional Identity and Internships & Jobs are routed with clear "coming next" placeholders so every quick link works.
- [x] **Delivery**: TypeScript diagnostics clean, ESLint clean, production build passes, checkpoint saved to the project's main branch.

## Login fix (embedded preview)

Embedded Preview iframes can block third-party cookies, which broke login inside the Preview pane. Sessions now set two cookies (normal + Partitioned) and the server accepts either; the login form verifies the session after submitting and offers an "Open CareerOS in a new tab" fallback. One-click demo login is available on the landing and login pages.
