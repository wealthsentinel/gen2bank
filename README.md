# Sentinel by Gen2

**Platform:** Sentinel  
**HoldCo:** Gen2 Holdings  
**Site label:** Sentinel by Gen2

A UK wealth infrastructure platform. Institutional, modern, and secure.

---

## Sprint Status

| Sprint | Status | Description |
|---|---|---|
| Sprint 0 | ✅ | Foundation — scaffold, schema, homepage |
| Sprint 2 | ✅ | Authentication, sessions, RBAC, security |
| Sprint 3 | ✅ | Investor onboarding — 9-step flow, DB persistence, audit logging, admin view |

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18, Vite, TypeScript, Tailwind CSS |
| Backend | Express 5, TypeScript |
| Database | PostgreSQL + Drizzle ORM |
| Validation | Zod |
| Password hashing | bcrypt (cost factor 12) |
| Sessions | Database-backed (opaque token, HttpOnly cookie) |
| Security headers | Helmet |
| Rate limiting | express-rate-limit |
| API Contract | OpenAPI 3.1 + Orval codegen |
| Package Manager | pnpm workspaces |

---

## Authentication (Sprint 2)

### How auth works

1. **Registration:** User submits name, email, password. Server validates, hashes password with bcrypt (cost 12), creates a user + profile record, creates a session, and returns a session cookie.
2. **Sign in:** Server validates credentials, checks for account lock, verifies bcrypt hash, resets failure count, creates a new session, and sets a session cookie.
3. **Session cookie:** `sentinel_session` — HttpOnly, SameSite=Lax. Secure flag is set in production only.
4. **Session resolution:** On every request, the session token is looked up in the database. If expired or inactive, it is invalidated and the user is treated as unauthenticated.
5. **Sign out:** Session is marked inactive in the database. Cookie is cleared.
6. **Protected routes:** `requireAuth` middleware checks for a valid session. `requireRole(...)` additionally checks the role hierarchy.

### Why database-backed sessions over JWTs

- Sessions can be invalidated instantly (important for financial platforms)
- No token theft / replay attack concern with opaque session IDs
- Cleaner MFA elevation model (sessions can carry `mfa_verified` state)
- Full audit trail of sessions in the database

### Role model

| Role | Level | Access |
|---|---|---|
| `READ_ONLY` | 0 | Minimal, read-only access |
| `CLIENT` | 1 | Standard client area |
| `ADVISER` | 2 | Adviser tools (future sprints) |
| `ADMIN` | 3 | Admin area |
| `SUPER_ADMIN` | 4 | Full platform access |

Roles are hierarchical — a higher level can access anything a lower level can.

### MFA-ready architecture

The sessions table includes a `mfa_verified` boolean. The session resolution logic is structured to support:
- TOTP/email OTP step-up verification (future sprint)
- Session elevation after MFA
- Trusted device fingerprinting

### Security controls

| Control | Implementation |
|---|---|
| Password hashing | bcrypt, cost factor 12 |
| Password rules | Min 10 chars, upper + lower + number |
| Brute-force protection | Account lock after 5 failed attempts (15 min) |
| Rate limiting | 10 req/15 min general auth; 5 req/15 min login |
| Security headers | Helmet: CSP, X-Frame-Options DENY, noSniff, Referrer-Policy |
| Email enumeration | Generic "Invalid credentials" on login failure |
| CORS | Credentials: true, origin-restricted |
| Cookie security | HttpOnly, SameSite=Lax, Secure (production) |
| Body size limit | 10kb max |
| HSTS | Configured for production (Strict-Transport-Security) |
| Audit logging | Every auth event written to `audit_logs` table |

### Audit events logged

- `SIGN_UP_SUCCESS` — successful registration
- `SIGN_IN_SUCCESS` — successful login
- `SIGN_IN_FAILURE` — failed login attempt (with reason)
- `SIGN_OUT` — user signed out
- `UNAUTHORIZED_ROUTE_ATTEMPT` — unauthenticated access to protected route
- `ROLE_DENIED` — authenticated user without sufficient role
- `ACCOUNT_LOCKED` — account locked after brute-force threshold
- `ONBOARDING_STEP_COMPLETED` — an onboarding step was saved
- `ONBOARDING_SUBMITTED` — onboarding profile submitted for review

---

## Onboarding Architecture (Sprint 3)

### 9-Step Flow

1. **Welcome** — introduction screen
2. **Personal Information** — legal name, date of birth, nationality, residence country
3. **Tax & Residency** — tax residency country, TIN, US-person declaration
4. **Financial Situation** — net worth, annual income, liquid assets (banded selectors)
5. **Investment Objectives** — time horizon, primary goal, purpose, risk tolerance self-assessment
6. **Investment Experience** — years investing, per-asset-class experience levels (equities, bonds, funds, derivatives), total portfolio size
7. **Source of Wealth** — boolean flags per source (employment, business ownership, inheritance, investments, other) + narrative
8. **Declarations & Consents** — four required declarations (accuracy, risk acknowledgement, terms, data processing) with `confirmedAt` timestamp
9. **Review & Submit** — read-only summary, final submission

### Save model

Each step PUTs to `/api/onboarding/<step>`, which upserts the relevant database table. Progress is tracked via the `currentStep` field on the onboarding profile. Users can navigate back to completed steps and resume at any point.

### Frontend state

`OnboardingContext` manages data fetching and step-save operations. The `ProgressIndicator` component allows backward navigation to completed steps.

### Admin view

`/admin/onboarding` — a table of all onboarding profiles with status, progress bar, legal name, and submitted date. Requires `ADMIN` or higher role.

---

## Routes

### Backend (API)

| Route | Method | Access | Description |
|---|---|---|---|
| `/api/auth/register` | POST | Public | Create account |
| `/api/auth/login` | POST | Public | Sign in |
| `/api/auth/logout` | POST | Authenticated | Sign out |
| `/api/auth/me` | GET | Authenticated | Current session user |
| `/api/app/status` | GET | Authenticated | App status |
| `/api/app/admin` | GET | ADMIN+ | Admin status |
| `/api/healthz` | GET | Public | Health check |
| `/api/onboarding/me` | GET | Authenticated | Get or create onboarding profile (full data) |
| `/api/onboarding/personal` | PUT | Authenticated | Save personal information (step 2) |
| `/api/onboarding/tax` | PUT | Authenticated | Save tax & residency (step 3) |
| `/api/onboarding/financial` | PUT | Authenticated | Save financial situation (step 4) |
| `/api/onboarding/objectives` | PUT | Authenticated | Save investment objectives (step 5) |
| `/api/onboarding/experience` | PUT | Authenticated | Save investment experience (step 6) |
| `/api/onboarding/source-of-wealth` | PUT | Authenticated | Save source of wealth (step 7) |
| `/api/onboarding/declarations` | PUT | Authenticated | Save declarations & consents (step 8) |
| `/api/onboarding/submit` | POST | Authenticated | Submit onboarding profile for review |
| `/api/admin/onboarding` | GET | ADMIN+ | List all onboarding submissions |

### Frontend

| Route | Access | Description |
|---|---|---|
| `/` | Public | Homepage |
| `/login` | Public | Sign-in page |
| `/register` | Public | Registration page |
| `/app` | Authenticated | Platform shell (any role) |
| `/app/onboarding` | Authenticated | 9-step onboarding flow |
| `/admin` | ADMIN+ | Admin shell |
| `/admin/onboarding` | ADMIN+ | Onboarding submissions list |

---

## Environment Variables

```env
# Database (auto-provisioned by Replit)
DATABASE_URL=postgresql://user:password@localhost:5432/sentinel

# Server
NODE_ENV=development   # Set to 'production' for secure cookies + HSTS
PORT=8080

# CORS (optional — defaults allow localhost and replit domains)
ALLOWED_ORIGINS=https://your-domain.com
```

---

## Development Setup

### Replit

Everything runs automatically. Database is provisioned and workflows start on load.

### Local setup

```bash
# 1. Install dependencies
pnpm install

# 2. Set environment variables
cp .env.example .env
# Edit .env with your DATABASE_URL

# 3. Push schema to database
pnpm --filter @workspace/db run push

# 4. Seed dev users (development only)
pnpm --filter @workspace/scripts run seed-dev

# 5. Start services
pnpm --filter @workspace/api-server run dev   # API: localhost:8080
pnpm --filter @workspace/sentinel run dev      # Frontend: localhost:18756
```

---

## Dev Seed Users

Run `pnpm --filter @workspace/scripts run seed-dev` to create:

| Role | Email | Password |
|---|---|---|
| ADMIN | admin@gen2.dev | Admin1234Dev! |
| CLIENT | client@gen2.dev | Client1234Dev! |

> **These are development credentials only. Never use in production.**

---

## Database

### Schema management

This project uses `drizzle-kit push` to apply schema changes directly to the database. There are **no file-based migrations** — Drizzle introspects the current schema definitions in `lib/db/src/schema/` and pushes any differences to the database.

```bash
# Push schema changes (interactive — confirms destructive changes)
pnpm --filter @workspace/db run push

# Force push (skips confirmation — use when you know what you're doing)
pnpm --filter @workspace/db run push-force
```

There are no migration files to run in sequence. If you change a schema file, run `push` to apply it.

### Schema tables

#### Foundation (Sprint 0)

| Table | Description |
|---|---|
| `users` | User accounts — email, role, password hash, failed login tracking, lock |
| `profiles` | User profile data — first name, last name |
| `organisations` | Organisation records |
| `accounts` | Financial account records (ISA, GIA, SIPP, etc.) |
| `portfolios` | Portfolio records |
| `risk_assessments` | Risk assessment records |
| `audit_logs` | Audit trail — every significant action logged with actor, event type, metadata |

#### Authentication (Sprint 2)

| Table | Key fields |
|---|---|
| `users` (new fields) | `password_hash`, `failed_login_count`, `locked_until` |
| `sessions` | `token` (64-char hex), `is_active`, `mfa_verified`, `expires_at` (8h), `user_agent`, `ip_address`, `last_seen_at` |

#### Onboarding (Sprint 3)

| Table | Description |
|---|---|
| `onboarding_profiles` | Master onboarding record — status (DRAFT/SUBMITTED/UNDER_REVIEW/APPROVED/REJECTED), `current_step`, personal info fields, tax/residency fields, `submitted_at` |
| `financial_situations` | Net worth band, annual income band, liquid assets band |
| `investment_objectives` | Time horizon, primary goal, purpose of investing, risk tolerance self-assessment |
| `investment_experiences` | Years investing, per-asset-class experience (equities, bonds, funds, derivatives), total portfolio size |
| `source_of_wealth` | Boolean flags per source (employment, business ownership, inheritance, investments, other), narrative field |
| `declaration_consents` | Four required declarations (accuracy, risk, terms, data processing) with `confirmed_at` timestamp |

---

## API Codegen

The OpenAPI spec is the source of truth. After any spec change:

```bash
pnpm --filter @workspace/api-spec run codegen
```

This generates React Query hooks in `lib/api-client-react/` and Zod schemas in `lib/api-zod/`.

---

## Testing

### Automated tests

There are currently **no automated test suites**. Testing is performed manually.

### Typecheck

```bash
pnpm run typecheck
```

This runs TypeScript type checking across all workspace packages. Run this before committing to catch type errors.

### Manual test flows

#### Client onboarding flow

1. Run `pnpm --filter @workspace/scripts run seed-dev` to create seed users
2. Sign in as the CLIENT user: `client@gen2.dev` / `Client1234Dev!`
3. Navigate to `/app/onboarding`
4. Complete all 9 steps:
   - **Step 1 (Welcome):** Read the introduction, proceed
   - **Step 2 (Personal):** Enter legal name, date of birth, nationality, residence country
   - **Step 3 (Tax):** Enter tax residency, TIN, US-person status
   - **Step 4 (Financial):** Select net worth, annual income, liquid assets bands
   - **Step 5 (Objectives):** Select time horizon, primary goal, purpose, risk tolerance
   - **Step 6 (Experience):** Select years investing, experience per asset class, portfolio size
   - **Step 7 (Source of Wealth):** Toggle wealth sources, add narrative
   - **Step 8 (Declarations):** Confirm all four declarations
   - **Step 9 (Review):** Review the summary and submit
5. Verify the profile status changes from DRAFT to SUBMITTED

#### Admin onboarding review

1. Sign in as the ADMIN user: `admin@gen2.dev` / `Admin1234Dev!`
2. Navigate to `/admin/onboarding`
3. Verify the submitted client profile appears in the list with correct status, progress, legal name, and submitted date

---

## Known Limitations

1. **Rate limiting is in-memory**: Suitable for single-instance Replit deployment. For multi-instance production, replace with Redis-backed store (e.g. `rate-limit-redis`).
2. **MFA scaffolded but not implemented**: The `sessions.mfa_verified` column exists and session elevation logic is structured, but no TOTP/OTP flow has been built yet.
3. **`firstName` is null in session responses**: The `GET /api/auth/me` endpoint currently returns `null` for `firstName` — the session resolver does not join the profiles table to populate it. This should be resolved to pull the actual first name from the `profiles` table.
4. **"Forgot password" is a non-functional placeholder**: The text appears on the login page but is non-clickable and does not lead to a working password-reset flow.
5. **Adviser tools deferred**: The ADVISER role exists in the hierarchy but has no dedicated routes or UI.
6. **Audit log review UI deferred**: Audit events are written to the database but there is no admin UI to browse or search them.
7. **CSP uses `'unsafe-inline'` for styles**: Required for Tailwind CSS. Tighten with nonces in production.
8. **Session duration**: Fixed at 8 hours. No sliding expiry. Future: add configurable durations per role.
9. **Email verification**: `email_verified_at` field exists but verification flow not yet implemented.

### Production checklist

- Set `NODE_ENV=production` for Secure cookies and HSTS
- Configure `ALLOWED_ORIGINS` to your exact domain
- Replace in-memory rate limiter with Redis-backed store
- Set up HTTPS (handled by Replit deployment automatically)
- Review and tighten CSP directives

---

## Before Next Sprint

- [ ] Verify all onboarding data persists correctly end-to-end (submit as client, confirm all fields stored)
- [ ] Confirm admin onboarding view returns all submissions with correct data
- [ ] Resolve the `firstName` null in `/api/auth/me` — pull from profiles table
- [ ] Replace in-memory rate limiter with Redis before scaling beyond single instance
- [ ] Add an `.env.example` file if missing
- [ ] Run a full typecheck pass: `pnpm run typecheck`

---

## Compliance Notes

- This platform does not claim FCA authorisation
- The footer and login page include a compliance disclaimer
- No financial advice is implied anywhere in the UI
- All wording is information-only
