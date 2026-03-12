# Workspace — Sentinel by Gen2

## Overview

pnpm workspace monorepo using TypeScript. Each package manages its own dependencies.

**Platform:** Sentinel by Gen2  
**HoldCo:** Gen2 Holdings  
**Purpose:** UK wealth infrastructure platform — institutional, modern, minimal.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **Frontend**: React 18 + Vite + Tailwind CSS
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle for API server)

## Structure

```text
artifacts-monorepo/
├── artifacts/
│   ├── api-server/         # Express API server
│   └── sentinel/           # Sentinel React frontend (Sprint 0 homepage)
├── lib/                    # Shared libraries
│   ├── api-spec/           # OpenAPI spec + Orval codegen config
│   ├── api-client-react/   # Generated React Query hooks
│   ├── api-zod/            # Generated Zod schemas from OpenAPI
│   └── db/                 # Drizzle ORM schema + DB connection
│       └── src/schema/
│           ├── enums.ts            # UserRole, AccountType, RiskBand, AuditEventType
│           ├── users.ts
│           ├── profiles.ts
│           ├── organisations.ts
│           ├── accounts.ts
│           ├── portfolios.ts
│           ├── riskAssessments.ts
│           └── auditLogs.ts
├── scripts/                # Utility scripts
├── pnpm-workspace.yaml     # Workspace config
├── tsconfig.base.json      # Shared TS options
├── tsconfig.json           # Root TS project references
└── package.json            # Root package
```

## TypeScript & Composite Projects

Every package extends `tsconfig.base.json` which sets `composite: true`. The root `tsconfig.json` lists all packages as project references.

- **Always typecheck from the root** — run `pnpm run typecheck`
- **`emitDeclarationOnly`** — only `.d.ts` files are emitted; JS bundling is handled by esbuild/tsx/vite
- **Project references** — when package A depends on package B, A's `tsconfig.json` must list B in `references`

## Root Scripts

- `pnpm run build` — runs `typecheck` first, then recursively runs `build` in all packages
- `pnpm run typecheck` — runs `tsc --build --emitDeclarationOnly` using project references

## Packages

### `artifacts/sentinel` (`@workspace/sentinel`)

React + Vite frontend. Sprint 0 homepage placeholder with institutional design.

- Entry: `src/main.tsx`
- App: `src/App.tsx` — router setup
- Pages: `src/pages/home.tsx` — homepage with hero, trust cards, CTAs, footer
- Primitives: `src/components/ui/primitives/` — Container, Section, Button, Card, PageHeader
- Utilities: `src/lib/env.ts`, `src/lib/auth.ts`, `src/lib/validation.ts`
- Design: institutional dark-mode, deep navy/slate palette, Inter font

### `artifacts/api-server` (`@workspace/api-server`)

Express 5 API server.

- Entry: `src/index.ts` — reads `PORT`, starts Express
- App setup: `src/app.ts` — mounts CORS, JSON parsing, routes at `/api`
- Routes: `src/routes/health.ts` — `GET /api/healthz`

### `lib/db` (`@workspace/db`)

Database layer using Drizzle ORM with PostgreSQL.

- `src/index.ts` — creates a `Pool` + Drizzle instance, exports schema
- `src/schema/index.ts` — barrel re-export of all models
- Schema models: users, profiles, organisations, accounts, portfolios, risk_assessments, audit_logs
- Enums: user_role, account_type, risk_band, audit_event_type
- `drizzle.config.ts` — Drizzle Kit config (requires `DATABASE_URL`)

Push schema: `pnpm --filter @workspace/db run push`

### `lib/api-spec` (`@workspace/api-spec`)

OpenAPI 3.1 spec and Orval codegen config.

Run codegen: `pnpm --filter @workspace/api-spec run codegen`

### `lib/api-zod` / `lib/api-client-react`

Generated from the OpenAPI spec — do not edit manually.

### `scripts` (`@workspace/scripts`)

Utility scripts. Each `.ts` file in `src/` with a matching npm script.

## Database Schema Summary

| Table | Key columns |
|---|---|
| users | id, email, role (UserRole), is_active, last_login_at |
| profiles | id, user_id, first/last name, DOB, NIN, address |
| organisations | id, name, slug, fca_reference, registration_number |
| accounts | id, user_id, org_id, account_type (AccountType), account_number, current_value |
| portfolios | id, user_id, account_id, target_risk_band (RiskBand), allocation_json |
| risk_assessments | id, user_id, version, assigned_risk_band, adviser_override |
| audit_logs | id, actor_user_id, event_type (AuditEventType), resource, metadata, ip_address |

## Sprint Status

- **Sprint 0** ✅ — Foundation: scaffold, schema, homepage placeholder
- **Sprint 1** 🔜 — Authentication, onboarding, client dashboard
