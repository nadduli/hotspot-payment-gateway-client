# Hotspot Payment Gateway — Client

React admin dashboard for the [hotspot-payment-gateway](../hotspot-payment-gateway) FastAPI backend.

## Stack

- Vite + React 19 + TypeScript
- Tailwind CSS v4 + shadcn/ui
- react-router-dom v7
- TanStack Query
- Zustand (auth state in memory only — access token is never written to localStorage)
- react-hook-form + zod
- Biome (lint + format)

## Setup

```bash
npm install
cp .env.example .env.development     # adjust VITE_API_BASE_URL if needed
npm run dev
```

App runs at <http://localhost:5173>. Make sure the backend is running at the URL in
`VITE_API_BASE_URL` (default <http://localhost:8000>) and that the backend's
`CORS_ORIGINS` includes this dev origin.

## Scripts

```bash
npm run dev                 # Vite dev server
npm run build               # type-check + production build
npm run preview             # preview the production build
npx biome check .           # lint + format check
npx biome check --write .   # auto-fix
```

## Auth flow at a glance

```
window.location = /api/v1/auth/google/login   →  Google consent  →  /api/v1/auth/google/callback
                                                                      ↓ Set-Cookie: refresh_token
                                                            302 → /auth/callback (this app)
                                                                      ↓
                                                            POST /api/v1/auth/refresh
                                                                      ↓ access_token
                                                                /dashboard
```

For the password flow, `LoginPage` POSTs to `/login`, stores `access_token` + `user`
in the Zustand store, and navigates to `/dashboard`. The fetch wrapper in
`src/api/client.ts` attaches the access token as `Authorization: Bearer` on every
call and transparently retries once on `401` via `/refresh`.

## Project structure

```
src/
├── main.tsx                  # React root + providers (Router, TanStack Query)
├── App.tsx                   # Route definitions
├── index.css                 # Tailwind + shadcn theme tokens
├── api/
│   └── client.ts             # Typed fetch wrapper with refresh-on-401
├── auth/
│   ├── api.ts                # Typed endpoints: signup, login, refresh, me, …
│   ├── store.ts              # Zustand auth state
│   └── ProtectedRoute.tsx    # Route guard
├── components/
│   └── ui/                   # shadcn components (yours to edit)
├── lib/
│   └── utils.ts              # shadcn's cn() helper
├── pages/                    # One file per route
└── types/
    └── api.ts                # Backend response shapes
```
