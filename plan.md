# CareerOS — Implementation Plan

## Product

CareerOS is an AI-powered career operating system for college students. One student profile
(name, college, year, branch, skills, interests, goals) is the single source of truth that feeds
every module. Phase 1 delivers the foundation: project setup, authentication, onboarding, profile
storage, the application shell (desktop sidebar + mobile bottom nav), the dashboard, and a
persistent AI Career Agent panel available on every page. The remaining modules get routed
placeholders so navigation and the information architecture are complete.

## Stack

- **Next.js 15 (App Router) + React 19 + TypeScript**, Tailwind CSS v4.
- **Data**: managed MySQL through `mysql2` (pool with short idle timeout), schema in `db/schema.sql`,
  applied by an idempotent `scripts/db-setup.mjs` before the dev/production server starts.
- **Auth**: email + password (scrypt, per-user salt) with opaque session tokens stored in MySQL and a
  `careeros_session` cookie (`HttpOnly; Secure; SameSite=None` so it works inside the Preview iframe).
  A demo account lets reviewers enter a pre-filled profile instantly. The auth layer is isolated in
  `lib/auth/*` so a Supabase adapter can replace it once Supabase project credentials are provided;
  the data layer uses plain SQL for the same reason.
- **AI**: platform LLM gateway (`MANUS_API_URL` / `MANUS_API_KEY`, OpenAI-compatible). `gpt-6-luna`
  for conversational replies, `gpt-6-sol` for strict JSON-schema outputs. All AI routes are
  server-only, validate input with zod, return typed JSON, and surface friendly errors.

## Architecture

```
app/
  page.tsx                 marketing landing + redirect when signed in
  login/ signup/           auth screens
  onboarding/              multi-step profile form
  (app)/                   authenticated shell: sidebar, bottom nav, agent panel
    dashboard/ discover/ roadmap/ learn/ showcase/ opportunities/ identity/ jobs/
  api/
    auth/{signup,login,demo,logout}/
    profile/               GET / PUT profile (partial saves)
    journey/               POST toggle a journey step
    ai/weekly-focus/       structured "this week's focus" with weekly cache
    agent/                 GET history / POST chat / DELETE clear
lib/
  db.ts                    mysql2 pool + query helper
  repos/*.ts               one repository per concern (users, profile, journey, agent, focus)
  auth/*.ts                password hashing, session creation/validation
  ai/*.ts                  LLM client, agent prompt, weekly focus generator
modules/
  agent/                   AgentProvider + panel + message renderer
  onboarding/              wizard and step components
  dashboard/               journey card, weekly focus, quick links
components/                design-system primitives and layout
```

Client state is minimal: the onboarding wizard is a client component that auto-saves each step;
the agent panel is a client context that loads history once and posts messages; everything else is
server-rendered and revalidated with `router.refresh()` after mutations.

## Data model

- `users(id, email, password_hash, name, is_demo, created_at)`
- `sessions(token, user_id, expires_at)`
- `profiles(user_id PK, full_name, college, year, branch, skills JSON, interests JSON, goals,
  career_path, onboarding_complete, public_slug, public_enabled, updated_at)`
- `journey_steps(user_id, step_key, completed_at)` — 8 steps drive the journey progress bar
- `agent_messages(id, user_id, role, content, created_at)`
- `weekly_focus(user_id, week_start, payload JSON)` — avoids paying for the same generation twice

## Journey model

`profile → discover → roadmap → learn → showcase → opportunities → identity → jobs`.
Onboarding completion marks `profile`. Module completion will mark later steps as modules ship;
the dashboard shows completed count, the current step, and links to each module.

## AI Career Agent

A slide-over panel (desktop right drawer, mobile full-height sheet) opened from the header, the
bottom nav, or a floating action button. The server builds a system prompt from the live profile,
journey state and the page the student is on, so "what should I do this week?" is grounded in their
data. Replies are Markdown with optional suggested actions (`{label, href}`) rendered as chips.
History persists per user; conversations can be cleared. Loading, retry and error states are
explicit, and duplicate sends are blocked while a reply is in flight.

## Design

Three candidate styles (probabilities sampled from the tails):

- Calm academic modernism — soft gradients, generous whitespace, indigo accents (0.06)
- Neo-brutalist study planner — heavy borders, offset shadows, loud type (0.03)
- Liquid-glass productivity — translucent layered panels, frosted nav (0.04)

**Chosen: Calm academic modernism.**

- **Design Movement**: Nordic study-studio minimalism fused with contemporary SaaS dashboards —
  quiet surfaces, precise typography, color used as meaning (progress, path, focus).
- **Core Principles**: calm over loud; one clear next action per screen; progress always visible but
  never nagging; information density that still breathes on a 360 px phone.
- **Color Philosophy**: deep ink text on a near-white lavender mist, with "Scholar Indigo" as the
  primary and soft violet as the secondary. Blue-violet signals thoughtful guidance rather than
  hustle; mint is reserved exclusively for completed progress so success reads instantly.
- **Layout Paradigm**: a fixed left rail on desktop with an offset content column (max 1120 px) and
  bento cards of unequal weight — the journey card dominates, everything else supports it. On mobile
  the rail becomes a five-item bottom bar and cards stack into one column with generous gutters.
- **Signature Elements**: aurora gradient blobs behind hero surfaces; thin 6 px progress rails with
  rounded caps; numbered step chips connected by a dotted spine.
- **Interaction Philosophy**: every click has a visible consequence within 150 ms (optimistic check,
  pressed state, inline spinner). Nothing modal unless it is the agent.
- **Animation**: 180–260 ms ease-out for panels and drawers, springless and subtle; staggered 40 ms
  fade-up for card lists on first paint; progress bars animate width only; respect
  `prefers-reduced-motion`.
- **Typography System**: Plus Jakarta Sans (600/700) for display and headings with tight tracking;
  Inter (400/500) for body and UI at 14–16 px; 11 px uppercase tracked labels for eyebrows.
- **Brand Essence**: the calm operating system for a student's career — for ambitious
  undergraduates — because every module shares one profile. Personality: composed, encouraging,
  precise.
- **Brand Voice**: direct, warm, second person, no hype. Examples: "One profile. Every step of your
  career." / "Pick up where you left off — your roadmap is waiting."
- **Wordmark & Logo**: a lowercase "career" in Plus Jakarta Sans with a dotted orbit around a filled
  indigo "O" that doubles as a progress ring.
- **Signature Brand Color**: Scholar Indigo `#5A57D6`.

## Sample data

The demo account (`demo@careeros.app`) is seeded with a realistic profile and is labelled "Sample
data" everywhere it appears. Later modules ship their sample datasets with visible SAMPLE badges.

## Delivery (phase 1)

Dev server on port 3000 via the platform runtime; `/manus-routes.json` lists routes; health endpoint
for container readiness; Dockerfile with migrations on start; checkpoint pushed to `origin/main`.
