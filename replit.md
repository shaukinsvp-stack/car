# Alliance Car Rental

A full-stack car rental management system for Alliance Car Rental (Goa, India) — admin dashboard + customer portal in one Vite+React frontend, backed by an Express 5 API with Prisma 7 + PostgreSQL.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 8080)
- `pnpm --filter @workspace/alliance-car-rental run dev` — run the frontend (port 19726)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only, uses Prisma)
- Required env: `DATABASE_URL` — Postgres connection string

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- Frontend: Vite + React + Tailwind CSS + wouter (routing) + Zustand (state) + shadcn/ui
- API: Express 5, pino logging
- DB: PostgreSQL + Prisma 7 (with `@prisma/adapter-pg` for connection pooling)
- Auth: JWT (Bearer token stored in localStorage) — no cookies (cross-origin dev environment)
- File uploads: Cloudinary
- Realtime: Socket.IO
- Build: esbuild (CJS bundle for API)

## Where things live

- `artifacts/api-server/` — Express backend
  - `src/app.ts` — Express app (CORS, helmet, middleware)
  - `src/routes/index.ts` — all routes wired
  - `src/routes/api/portal.routes.ts` — customer portal routes
  - `src/controllers/` — route handlers
  - `src/services/` — business logic
  - `src/lib/prisma.ts` — PrismaClient with PrismaPg adapter
  - `prisma/schema.prisma` — DB schema (no `url` in datasource — Prisma 7 style)
  - `prisma.config.ts` — Prisma 7 config (datasource URL + adapter)
- `artifacts/alliance-car-rental/` — React frontend
  - `src/App.tsx` — wouter-based router (admin + portal routes)
  - `src/pages/` — all page components (dashboard, fleet, bookings, portal, etc.)
  - `src/lib/api.ts` — admin axios instance (auto-attaches Bearer token from localStorage)
  - `src/lib/portalApi.ts` — portal axios instance (auto-attaches Bearer token)
  - `src/stores/auth.store.ts` — admin auth (Zustand + persist)
  - `src/stores/customer.store.ts` — customer/portal auth (Zustand)

## Architecture decisions

- **Bearer tokens over cookies**: The Replit dev proxy serves frontend (port 19726) and API (port 8080) on the same domain but different ports, which breaks `SameSite` cookies. Both `api.ts` and `portalApi.ts` read JWT from localStorage and attach as `Authorization: Bearer <token>`. The API also supports cookies as fallback.
- **Prisma 7 config**: `datasource db` in schema.prisma has no `url` field — it's provided via `prisma.config.ts` and `new PrismaPg({ connectionString })` adapter at runtime.
- **Route aliasing**: portal routes expose both `/portal/me` (canonical) and `/portal/auth/me` (frontend convention) — same handler, two paths.
- **esbuild externals**: `@prisma/client`, `@prisma/adapter-pg`, `prisma`, `pg` are kept external in `build.mjs` to avoid bundling native modules.
- **Socket.IO**: Connects to `/` (same origin) since both services are behind the Replit proxy.

## Product

- **Admin dashboard**: Fleet management, bookings, customers, billing, expenses, maintenance, reports, profit & loss, calendar view, settings, real-time notifications
- **Customer portal**: Public storefront, car catalog with filters, availability calendar, booking widget, customer account (bookings, payments, documents, profile), email/mobile verification

## Default admin credentials

- Email: `admin@alliancecarrental.com`
- Password: `admin123`

## User preferences

_Populate as you build — explicit user instructions worth remembering across sessions._

## Gotchas

- After editing `src/routes/api/portal.routes.ts` or any other backend file, restart the API Server workflow — the dev server uses `tsx watch` but file-watch sometimes misses deep changes.
- `DATABASE_URL` must be set (it's the Replit-managed Postgres URL, available automatically).
- The `src/app/` directory in the frontend is legacy Next.js code from the migration — it is NOT imported anywhere and can be deleted when cleaning up.
- Portal login/register returns `token` in `data.data.token` — frontend must call `setCustomerToken()` to persist it for subsequent requests.

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
- Prisma schema: `artifacts/api-server/prisma/schema.prisma`
- API routes entry: `artifacts/api-server/src/routes/index.ts`
