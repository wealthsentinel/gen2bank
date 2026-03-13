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
| Sprint 3 | 🔜 | Onboarding, risk profiling |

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
- TOTP/email OTP step-up verification (Sprint 3)
- Session elevation after MFA
- Trusted device fingerprinting

See `TODO Sprint 3` comments in `src/lib/session.ts`.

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

---

## Routes

| Route | Access | Description |
|---|---|---|
| `GET /` | Public | Homepage |
| `GET /login` | Public | Sign-in page |
| `GET /register` | Public | Registration page |
| `GET /app` | Authenticated | Platform shell (any role) |
| `GET /admin` | ADMIN, SUPER_ADMIN | Admin shell |
| `POST /api/auth/register` | Public | Create account |
| `POST /api/auth/login` | Public | Sign in |
| `POST /api/auth/logout` | Authenticated | Sign out |
| `GET /api/auth/me` | Authenticated | Current session user |
| `GET /api/app/status` | Authenticated | App status |
| `GET /api/app/admin` | ADMIN+ | Admin status |
| `GET /api/healthz` | Public | Health check |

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

## Schema Changes (Sprint 2)

### `users` table — new fields

| Field | Type | Description |
|---|---|---|
| `password_hash` | text NOT NULL | bcrypt hash of password |
| `failed_login_count` | integer | Brute-force counter |
| `locked_until` | timestamp | Account lock expiry |

### `sessions` table — new

| Field | Type | Description |
|---|---|---|
| `id` | uuid | Session ID |
| `user_id` | uuid | Reference to user |
| `token` | text | 64-char opaque hex token |
| `is_active` | boolean | Whether session is valid |
| `mfa_verified` | boolean | MFA step-up status (Sprint 3) |
| `expires_at` | timestamp | Session expiry (8 hours) |
| `user_agent` | text | Request user agent |
| `ip_address` | text | Request IP |
| `last_seen_at` | timestamp | Last activity time |

### Running migrations

```bash
# Development (push schema directly)
pnpm --filter @workspace/db run push

# If there are conflicts (e.g. existing data)
pnpm --filter @workspace/db run push-force
```

---

## API Codegen

The OpenAPI spec is the source of truth. After any spec change:

```bash
pnpm --filter @workspace/api-spec run codegen
```

---

## Security Notes

### Known MVP limitations

1. **Rate limiting is in-memory**: Suitable for single-instance Replit deployment. For multi-instance production, replace with Redis-backed store (e.g. `rate-limit-redis`).
2. **Session duration**: Fixed at 8 hours. No sliding expiry. Future: add configurable durations per role.
3. **Email verification**: `email_verified_at` field exists but verification flow not yet implemented (Sprint 3).
4. **Password reset**: Architecture placeholder only — not yet implemented (Sprint 3).
5. **MFA**: `mfa_verified` field and session elevation scaffolded but full TOTP/OTP flow is Sprint 3.
6. **CSP**: Uses `'unsafe-inline'` for styles due to Tailwind. Tighten in production with nonces.

### Production checklist

- Set `NODE_ENV=production` for Secure cookies and HSTS
- Configure `ALLOWED_ORIGINS` to your exact domain
- Replace in-memory rate limiter with Redis-backed store
- Set up HTTPS (handled by Replit deployment automatically)
- Review and tighten CSP directives

---

## Compliance Notes

- This platform does not claim FCA authorisation
- The footer and login page include a compliance disclaimer
- No financial advice is implied anywhere in the UI
- All wording is information-only
