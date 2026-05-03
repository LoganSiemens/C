# RVP90

**90 days. No excuses.**

Daily accountability web app for the run to RVP. Tracks habits, business activity, and recruit market depth. SQLite local-first, mobile-first, dark by default.

## Stack

- Next.js 15 (App Router) + TypeScript + Tailwind
- SQLite via `better-sqlite3` (file at `data/rvp90.db`)
- Recharts for trend lines

## Run locally

```bash
npm install
npm run dev
```

Open http://localhost:3000.

The first run creates `data/rvp90.db` automatically and applies migrations.

## Daily flow

1. **Morning:** Open Today. Check off habits as you do them.
2. **Throughout the day:** Increment Contacts, Appts Set, Held, Policies, Premium, Recruits. Take 5 seconds to lock in numbers.
3. **Evening:** Final check-in. Hit "Lock in N%". Yesterday's score sits on top of today's page so you can't escape it.
4. **Sundays:** Weekly review form auto-appears.
5. **Last day of the month:** Monthly review form auto-appears.

## Pages

- `/` — Today check-in (score, habits, activity, notes)
- `/recruits` — Recruit tracker with market depth bars
- `/week` — 7-day rolling stats, daily spine, habit consistency, weekly review
- `/month` — Monthly totals, trend chart, monthly review
- `/ninety` — Countdown to RVP target, progress bars, JSON export

## Deploying to Vercel

The default `better-sqlite3` setup writes to `data/rvp90.db` on the local filesystem. Vercel's standard runtime is **read-only and ephemeral** — your DB will reset on every deploy. Two options:

### Option A — Vercel + Turso (recommended for phone access)

Swap `better-sqlite3` for `@libsql/client` and point at a [Turso](https://turso.tech) database (free tier covers this easily).

1. `npm install @libsql/client`
2. Create a Turso DB: `turso db create rvp90` then `turso db tokens create rvp90`
3. Add env vars in Vercel: `TURSO_DATABASE_URL`, `TURSO_AUTH_TOKEN`
4. Replace `src/lib/db.ts` to use `createClient({ url, authToken })`. The schema migrations in `db.ts` are vanilla SQL and port directly.
5. `vercel deploy`

### Option B — Self-host on a VPS

`better-sqlite3` works as-is on any Node host with a writable disk. Deploy to a $5 Hetzner/Fly.io machine, persist the `data/` directory, and you're done.

### Option C — Vercel for read-only / demo

```bash
npx vercel --prod
```

It will run, but every redeploy wipes your data. Don't actually use it for tracking; use Option A.

## Export

Hit the **Export JSON** button on the 90D page. Saves everything (entries, recruits, reviews, settings) to a timestamped file. Your data is yours.

## Targets baked in

- Habits (5/day): 4AM Wake, Bible, Workout, Reading, Product Knowledge
- Business: 10 contacts, 3 appts set, 1 policy written, 1 recruit per day
- 90D goals: 10 recruits, $50k premium, 5 licenses (edit `src/components/NinetyClient.tsx` to adjust)

## Score formula

```
score = (habits_completed / 5) × 50% + (activity_targets_hit / 4) × 50%
```

`<60%` red — `60-79%` yellow — `80%+` green. Streak counts consecutive 80%+ days.
