# Sentinel by Gen2

**Platform:** Sentinel  
**HoldCo:** Gen2 Holdings  
**Site label:** Sentinel by Gen2

A UK wealth infrastructure platform. Institutional, modern, and minimal.

---

## Sprint 0 — Foundation

This is the Sprint 0 scaffold. It establishes the project foundation only — no login, no onboarding, no dashboards.

### What's included

- React + Vite frontend with institutional dark-mode design
- Express API server
- PostgreSQL database via Drizzle ORM
- Full database schema (User, Profile, Organisation, Account, Portfolio, RiskAssessment, AuditLog)
- Enums: UserRole, AccountType, RiskBand, AuditEventType
- Reusable UI primitives: Container, Section, Button, Card, PageHeader
- Utility modules: lib/env, lib/auth (placeholder), lib/validation
- Placeholder homepage with hero, trust cards, CTAs, footer

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18, Vite, TypeScript, Tailwind CSS |
| Backend | Express 5, TypeScript |
| Database | PostgreSQL + Drizzle ORM |
| Validation | Zod |
| API Contract | OpenAPI 3.1 + Orval codegen |
| Package Manager | pnpm workspaces |

---

## Project Structure

```
├── artifacts/
│   ├── api-server/          # Express API server
│   └── sentinel/            # Sentinel React frontend
│       └── src/
│           ├── components/
│           │   └── ui/
│           │       └── primitives/   # Container, Section, Button, Card, PageHeader
│           ├── lib/
│           │   ├── env.ts            # Typed env access
│           │   ├── auth.ts           # Auth placeholder
│           │   └── validation.ts     # Zod utilities
│           └── pages/
│               └── home.tsx          # Homepage
├── lib/
│   ├── api-spec/            # OpenAPI spec + Orval config
│   ├── api-client-react/    # Generated React Query hooks
│   ├── api-zod/             # Generated Zod schemas
│   └── db/
│       └── src/schema/
│           ├── enums.ts             # UserRole, AccountType, RiskBand, AuditEventType
│           ├── users.ts
│           ├── profiles.ts
│           ├── organisations.ts
│           ├── accounts.ts
│           ├── portfolios.ts
│           ├── riskAssessments.ts
│           └── auditLogs.ts
└── scripts/                 # Utility scripts
```

---

## Local Setup (Replit)

Everything runs automatically in Replit. The database is provisioned and the workflows start on load.

### Manual setup (outside Replit)

1. **Install dependencies**
   ```bash
   pnpm install
   ```

2. **Set environment variables**  
   Copy `.env.example` and fill in values:
   ```bash
   cp .env.example .env
   ```

3. **Push database schema**
   ```bash
   pnpm --filter @workspace/db run push
   ```

4. **Start the API server**
   ```bash
   pnpm --filter @workspace/api-server run dev
   ```

5. **Start the frontend**
   ```bash
   pnpm --filter @workspace/sentinel run dev
   ```

---

## Database Schema

### Enums

| Enum | Values |
|---|---|
| `UserRole` | SUPER_ADMIN, ADMIN, ADVISER, CLIENT, READ_ONLY |
| `AccountType` | ISA, GIA, SIPP, JISA, LISA, BOND, PENSION, OFFSHORE, OTHER |
| `RiskBand` | VERY_LOW, LOW, MEDIUM_LOW, MEDIUM, MEDIUM_HIGH, HIGH, VERY_HIGH |
| `AuditEventType` | USER_CREATED, USER_UPDATED, LOGIN, LOGOUT, RISK_ASSESSMENT_COMPLETED, etc. |

### Tables

- **users** — email, role, active status, login tracking
- **profiles** — name, phone, DOB, NIN, address (linked 1:1 to users)
- **organisations** — FCA reference, registration number, address
- **accounts** — ISA/GIA/SIPP etc., linked to user and organisation
- **portfolios** — target risk band, benchmark, allocation JSON, linked to account
- **risk_assessments** — versioned, with adviser override support
- **audit_logs** — immutable event log with actor/subject/IP/metadata

---

## API Codegen

The OpenAPI spec is the source of truth. After any spec change:

```bash
pnpm --filter @workspace/api-spec run codegen
```

This regenerates React Query hooks (`lib/api-client-react/`) and Zod schemas (`lib/api-zod/`).

---

## Compliance Notes

- This platform does not claim FCA authorisation
- The footer includes a compliance disclaimer
- No financial advice is implied anywhere in the UI
- All wording is information-only

---

## Next Sprints

Sprint 1 will add: authentication, onboarding flow, and client dashboard.
