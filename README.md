# Compass — personal productivity dashboard

A Next.js 14 (App Router) dashboard: sidebar nav, a briefing overview with stats/schedule/tasks,
an integrations page, an alerts feed, and a settings page. Dark, terminal-inspired UI with
semantic status color (green/amber/red) and IBM Plex Mono for data readouts.

## Run it

```bash
npm install
npm run dev
```

Open http://localhost:3000. The first `npm run dev` needs internet access once, to fetch
Space Grotesk and IBM Plex Mono from Google Fonts via `next/font/google` (they're then cached
and self-hosted at build time — no runtime calls to Google).

## Structure

```
app/
  layout.js          root layout, loads fonts
  page.js             Overview (briefing cards, schedule, tasks)
  integrations/page.js
  alerts/page.js
  settings/page.js
components/
  AppShell.js         sidebar + top bar + mobile drawer state
  Sidebar.js
  TopBar.js
  StatCard.js
  ScheduleList.js
  TaskList.js
  IntegrationCard.js
  AlertRow.js
  ToggleRow.js
  StatusPill.js
data/mock.js           swap this for real API/data source calls
```

## Wiring in real data

Everything currently reads from `data/mock.js`. To connect real sources, replace those exports
with `fetch` calls (e.g. in a server component, or via `app/api/*` routes) — the presentational
components don't care where the data comes from.

## Notes

- Responsive: sidebar collapses into a slide-over drawer under `md` (768px); stat/task grids
  reflow to single column on mobile.
- Accessibility: visible focus rings, `aria-pressed`/`aria-checked` on interactive controls,
  reduced-motion respected in `globals.css`.
- Next.js pinned to `14.2.35` (patched — 14.2.5 had a known security advisory).
