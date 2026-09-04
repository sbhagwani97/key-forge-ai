# KeyForge Frontend

React 19 + TypeScript + Vite + Tailwind CSS v4 + shadcn/ui dashboard for the KeyForge LLM gateway.

## Development

```bash
npm install
npm run dev -- --port 4400
```

The dev server runs on http://localhost:4400 and calls the backend at `http://localhost:5001` (override with `VITE_API_URL`).

## Build

```bash
npm run build   # type-checks with tsc, outputs to dist/
npm run preview # serve the production build locally
```

## Structure

- `src/pages/` — one component per route (login, signup, dashboard, keys, providers, models, teams, logs, clients, settings)
- `src/components/AppShell.tsx` — sidebar layout used by all authenticated pages
- `src/components/ui/` — shadcn/ui components (managed via `npx shadcn add`)
- `src/lib/api.ts` — fetch client, auth token storage, 401 handling
- `src/types.ts` — API payload types

## Deployment

Built as part of `docker compose up --build` from the repo root: the Dockerfile
compiles the app and serves `dist/` from nginx with an SPA fallback so React
Router deep links (e.g. `/dashboard`) resolve on refresh.