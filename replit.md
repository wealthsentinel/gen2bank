# Workspace — Sentinel by Gen2

## Overview

pnpm workspace monorepo using TypeScript. Each package manages its own dependencies.

**Platform:** Sentinel by Gen2  
**HoldCo:** Gen2 Holdings  
**Purpose:** UK wealth infrastructure platform — institutional, modern, secure.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **Frontend**: React 18 + Vite + Tailwind CSS
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Auth**: Database-backed sessions, bcrypt passwords, HttpOnly cookies
- **Validation**: Zod (`zod` in api-server, `zod/v4` in lib/db)
- **Security**: Helmet, express-rate-limit
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle for API server)

## Sprint Status

- Sprint 0 ✅ Foundation
- Sprint 2 ✅ Authentication, RBAC, security
- Sprint 3 ✅ Investor onboarding (9-step flow, DB persistence, audit logging, admin view)
- Sprint 4 🔜 Risk profiling, portfolio proposals

## Structure

```text
artifacts-monorepo/
├── artifacts/
│   ├── api-server/             # Express API server
│   │   └── src/
│   │       ├── lib/
│   │       │   ├── audit.ts       # Audit log writer (fire-and-forget)
│   │       │   ├── password.ts    # bcrypt hashing + validation
│   │       │   ├── session.ts     # Session create/resolve/invalidate
│   │       │   └── validation.ts  # Zod schemas for auth routes
│   │       ├── middlewares/
│   │       │   ├── auth.middleware.ts      # attachSession, requireAuth, requireRole
│   │       │   └── security.middleware.ts  # Helmet, rate limiters
│   │       └── routes/
│   │           ├── auth.ts    # POST /api/auth/register|login|logout, GET /api/auth/me
│   │           ├── app.ts     # GET /api/app/status, GET /api/app/admin
│   │           └── health.ts  # GET /api/healthz
│   └── sentinel/               # React frontend
│       └── src/
│           ├── components/
│           │   ├── auth/
│           │   │   ├── AuthCard.tsx
│           │   │   ├── AuthFormField.tsx
│           │   │   ├── AuthLayout.tsx
│           │   │   ├── ProtectedRoute.tsx
│           │   │   ├── ProtectedRouteNotice.tsx
│           │   │   └── RoleBadge.tsx
│           │   └── ui/primitives/  # Container, Section, Button, Card, PageHeader
│           ├── contexts/
│           │   └── AuthContext.tsx  # Auth state, useAuth hook
│           ├── lib/
│           │   ├── auth.ts         # Role helpers, displayName
│           │   ├── env.ts
│           │   └── validation.ts   # Zod schemas for forms
│           └── pages/
│               ├── home.tsx     # Homepage
│               ├── login.tsx    # /login
│               ├── register.tsx # /register
│               ├── app.tsx      # /app (protected)
│               └── admin.tsx    # /admin (ADMIN+)
├── lib/
│   ├── api-spec/            # OpenAPI spec + Orval config
│   ├── api-client-react/    # Generated React Query hooks
│   ├── api-zod/             # Generated Zod schemas
│   └── db/
│       └── src/schema/
│           ├── enums.ts            # UserRole, AccountType, RiskBand, AuditEventType
│           ├── users.ts            # Auth fields: passwordHash, failedLoginCount, lockedUntil
│           ├── sessions.ts         # Sessions table (token, mfa_verified, expires_at)
│           ├── profiles.ts
│           ├── organisations.ts
│           ├── accounts.ts
│           ├── portfolios.ts
│           ├── riskAssessments.ts
│           └── auditLogs.ts
└── scripts/
    └── src/
        └── seed-dev.ts    # DEV ONLY: creates admin@gen2.dev and client@gen2.dev
```

## Auth Architecture

**Session flow:**
1. Login/register → bcrypt verify → create session row → set HttpOnly cookie
2. Each request → `attachSession` middleware reads cookie → `resolveSession()` → joins sessions + users → attaches `req.sessionUser`
3. Protected routes use `requireAuth` (checks presence) and `requireRole(...)` (checks hierarchy)
4. Logout → `invalidateSession(token)` → clear cookie

**Session cookie:** `sentinel_session` — HttpOnly, SameSite=Lax, Secure in production

**Role hierarchy:** READ_ONLY(0) < CLIENT(1) < ADVISER(2) < ADMIN(3) < SUPER_ADMIN(4)

**MFA-ready:** `sessions.mfa_verified` column exists. Sprint 3 will add TOTP/OTP step-up.

## Dev Seed

```bash
pnpm --filter @workspace/scripts run seed-dev
# Creates: admin@gen2.dev / Admin1234Dev! (ADMIN)
#          client@gen2.dev / Client1234Dev! (CLIENT)
```

## Onboarding Architecture (Sprint 3)

**9 Steps:** Welcome → Personal → Tax & Residency → Financial → Objectives → Experience → Source of Wealth → Declarations → Review & Submit

**Data model:**
- `onboarding_profiles` — master record (status DRAFT/SUBMITTED/UNDER_REVIEW/APPROVED/REJECTED, currentStep, personal info, tax info)
- `financial_situations` — net worth/income/liquid assets bands
- `investment_objectives` — time horizon, primary goal, purpose, risk tolerance self-assessment
- `investment_experiences` — years investing + per-asset-class experience levels
- `source_of_wealth` — boolean flags per source + narrative
- `declaration_consents` — four required declarations with confirmedAt timestamp

**Save model:** Each step PUTs to `/api/onboarding/<step>`, upserts the relevant table. Progress is tracked via `currentStep`. Users can resume at any step.

**Audit events:** `ONBOARDING_STEP_COMPLETED` on each save, `ONBOARDING_SUBMITTED` on final submission.

**Frontend state:** `OnboardingContext` manages data fetching and step-save operations. `ProgressIndicator` allows backward navigation to completed steps.

**Admin view:** `/admin/onboarding` — list of all profiles with status, progress bar, legal name, submitted date (ADMIN+).

## Key Commands

```bash
# Push DB schema
pnpm --filter @workspace/db run push

# Run codegen (after OpenAPI changes)
pnpm --filter @workspace/api-spec run codegen

# Seed dev users
pnpm --filter @workspace/scripts run seed-dev

# Typecheck everything
pnpm run typecheck
```

## Security Notes

- Rate limiters are in-memory (single instance, Replit MVP). Production: use Redis-backed store.
- CSP uses `unsafe-inline` for styles (Tailwind). Tighten with nonces in production.
- `NODE_ENV=production` required for Secure cookies and HSTS headers.
