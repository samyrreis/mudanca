# Workspace

## Overview

pnpm workspace monorepo using TypeScript. Personal apartment moving financial tracker (Controle Financeiro da Mudança).

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)
- **Frontend**: React + Vite + Tailwind + shadcn/ui + Recharts + wouter

## Structure

```text
artifacts-monorepo/
├── artifacts/
│   ├── api-server/         # Express API server
│   └── mudanca/            # React frontend (moving financial tracker)
├── lib/
│   ├── api-spec/           # OpenAPI spec + Orval codegen config
│   ├── api-client-react/   # Generated React Query hooks
│   ├── api-zod/            # Generated Zod schemas from OpenAPI
│   └── db/                 # Drizzle ORM schema + DB connection
│       └── src/schema/
│           ├── items.ts    # Moving items table
│           └── budget.ts   # Budget settings table
├── scripts/
│   └── src/seed.ts         # DB seed script (87 items)
└── ...
```

## App Features

- **Dashboard**: KPIs (total planned R$51,244, total spent, savings/loss), progress bars, smart alerts
- **Items**: 87 pre-loaded items in 3 categories (Essencial, Básico, Luxo), filterable list with checkboxes, purchase dialogs, edit, delete, duplicate
- **Categories**: per-category progress bars, subtotals, planned vs real comparison
- **Charts**: bar chart (planned vs real by category), pie (spending distribution), top 10 expensive items
- **Timeline**: chronological purchase history
- **Reports**: tabular view with CSV export
- **Settings**: budget settings per category, general notes, dark/light mode toggle

## API Routes

- `GET/POST /api/items` — list/create items
- `GET/PATCH/DELETE /api/items/:id` — single item CRUD
- `PATCH /api/items/:id/comprar` — mark as purchased with payment details
- `GET /api/dashboard/summary` — KPIs
- `GET /api/dashboard/por-categoria` — category breakdown
- `GET /api/dashboard/timeline` — purchase timeline
- `GET /api/dashboard/top-itens` — top 10 items by planned value
- `GET /api/dashboard/alertas` — smart alerts
- `GET/PUT /api/budget` — budget settings

## DB Schema

- `items` table — all moving items with financial tracking fields
- `budget` table — single-row budget settings per category + general notes

## Seed

Run: `pnpm --filter @workspace/scripts run seed`
Pre-loads 87 items across Essencial (40), Básico (37), Luxo (10) categories.

## TypeScript & Composite Projects

Every package extends `tsconfig.base.json`. Root `tsconfig.json` lists all lib packages as project references.

- **Always typecheck from the root** — `pnpm run typecheck`
- **`emitDeclarationOnly`** — only `.d.ts` files during typecheck

## Packages

### `artifacts/mudanca` (`@workspace/mudanca`)

React + Vite frontend. Routes: `/` (dashboard), `/itens`, `/categorias`, `/graficos`, `/timeline`, `/relatorios`, `/configuracoes`.

### `artifacts/api-server` (`@workspace/api-server`)

Express 5 API server at `/api`. Reads `PORT` env var.

### `lib/db` (`@workspace/db`)

Drizzle ORM with PostgreSQL.
- `pnpm --filter @workspace/db run push` — push schema
- `pnpm --filter @workspace/db run push-force` — force push

### `lib/api-spec` (`@workspace/api-spec`)

OpenAPI 3.1 spec + Orval config.
Run codegen: `pnpm --filter @workspace/api-spec run codegen`

### `scripts` (`@workspace/scripts`)

Utility scripts. `pnpm --filter @workspace/scripts run seed` to seed the DB.
