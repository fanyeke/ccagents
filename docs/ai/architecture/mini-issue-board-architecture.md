# Mini Issue Board — Architecture Memo

## 1. Scope and Inputs

- **PRD**: `docs/ai/product/mini-issue-board-prd.md` (v1.0, frozen 2026-05-13)
- **Goal**: Build a lightweight anonymous feedback board with admin management, as a full AI workflow walkthrough project
- **Actors**: Anonymous submitter, Admin (password-protected)
- **Key constraints**: Local-only, no user registration, no file upload, no analytics

## 2. Current Repository Context

This is the `ccagents` AI-First SDLC scaffold repository. The feature is being added into an otherwise empty scaffold — no existing frontend or backend code. The repository provides:

- Agent definitions under `.claude/agents/`
- Skills under `.claude/skills/`
- Templates under `docs/ai/templates/`
- A traceability framework under `docs/ai/traceability/`

No pre-existing application code, build configurations, or database schemas exist.

## 3. Proposed Architecture Direction

### System Context

```
Browser (User)                  Local Machine
┌─────────────────┐     ┌─────────────────────┐
│  Vite Dev Server │────▶│  Express API Server │
│  :5173           │     │  :3001              │
│  React + Tailwind│     │  TypeScript + Prisma│
│  Proxy /api→3001 │     │  JWT Auth           │
└─────────────────┘     └──────────┬──────────┘
                                   │
                          ┌────────▼──────────┐
                          │  PostgreSQL 17     │
                          │  Docker Container  │
                          │  :5433             │
                          └───────────────────┘
```

### Monorepo Layout

```
mini-issue-board/              (within ccagents repo)
├── frontend/
│   ├── src/
│   │   ├── components/        # UI components
│   │   ├── pages/             # Page-level components (SubmitPage, AdminLogin, AdminDashboard)
│   │   ├── hooks/             # Custom React hooks
│   │   ├── lib/               # API client, utilities
│   │   ├── App.tsx
│   │   └── main.tsx
│   ├── index.html
│   ├── package.json
│   ├── tsconfig.json
│   ├── vite.config.ts
│   └── tailwind.config.js
├── backend/
│   ├── src/
│   │   ├── routes/            # Route definitions (thin layer)
│   │   ├── controllers/       # Request handling logic
│   │   ├── services/          # Business logic
│   │   ├── middleware/        # JWT auth middleware, error handler
│   │   ├── lib/               # Prisma client singleton
│   │   └── index.ts           # Entry point
│   ├── prisma/
│   │   └── schema.prisma
│   ├── package.json
│   └── tsconfig.json
├── docker-compose.yml         # PostgreSQL 17 container
└── README.md                  # Quick start guide
```

## 4. Module Boundaries

| Module | Responsibility | Dependencies |
|--------|---------------|-------------|
| **frontend** | Public submit form, admin login & dashboard UI | React, Vite, Tailwind CSS |
| **backend/routes** | Map HTTP paths to controllers | Express Router |
| **backend/controllers** | Parse request, call service, format response | Express req/res, services |
| **backend/services** | Business logic, Prisma queries | Prisma client |
| **backend/middleware** | JWT verification, error handling, rate limiting (optional) | jsonwebtoken |
| **backend/lib** | Prisma client singleton | @prisma/client |
| **Prisma schema** | Database model definition | Prisma CLI |
| **Docker Compose** | PostgreSQL container lifecycle | Docker |

## 5. API / Contract Implications

4 REST endpoints, 2 public and 2 admin-protected (JWT). See API Contract document for full details.

Key implications:
- JWT is passed via `Authorization: Bearer <token>` header
- All admin endpoints return 401 if token is missing or invalid
- Token expiry is 24h, stored in `sessionStorage` on the frontend
- Frontend Vite dev server proxies `/api/*` to `localhost:3001`

## 6. Data Model Implications

Single entity `Feedback` with 6 fields. Simple lifecycle: `open` → `resolved` (irreversible). See Data Model document for full details.

## 7. Operational and Security Considerations

| Concern | Mitigation |
|---------|-----------|
| **XSS** | Frontend renders via React (default JSX escaping). No double-escaping on backend. |
| **Admin password** | Hardcoded as `dev-admin-2026` in development. Note in code to extract to env variable for production. |
| **JWT secret** | Hardcoded string in development (`mini-issue-board-dev-secret`). Extract to env for production. |
| **DB credentials** | Hardcoded in dev (PostgreSQL user/pass in docker-compose). Extract to env for production. |
| **Brute force** | Not addressed in this version (optional rate limiting noted in PRD EC-007). |
| **Error messages** | Return generic `{ error: string }` — no stack traces or internal details leaked. |

## 8. Testing Strategy Implications

See test strategy document for full details. Key architectural impacts:

- **Controller/Service separation** enables unit testing business logic independently from Express req/res
- **JWT statelessness** means integration tests only need a valid token in headers, no session setup
- **Vite proxy** allows E2E tests to talk to a single origin
- **Prisma** enables easy test fixtures via programmatic inserts

## 9. ADR Candidates

| ID | Decision | Alternatives | Consequences |
|----|----------|-------------|--------------|
| ADR-001 | Monorepo with `frontend/` + `backend/` | Separate repos, flat directory | Single docker-compose, easy worktree split; shared git history |
| ADR-002 | JWT for admin auth | Session tokens, basic auth | Stateless, easy to test; no server-side session store needed |
| ADR-003 | tsx for backend runtime | ts-node + nodemon, tsc + node | Zero config, built-in watch, fast startup |
| ADR-004 | Vitest for both frontend and backend tests | Jest (backend), Vitest (frontend) | Single runner, consistent config, fast |
| ADR-005 | Playwright for E2E | Cypress | Lighter install, faster execution, multi-browser |

## 10. Confirmed / Assumed / Open

### Confirmed
- Monorepo layout with `frontend/` and `backend/`
- No npm workspaces — each dir manages its own dependencies
- Backend runtime: tsx (with watch mode)
- Auth: JWT, 24h expiry, stored in sessionStorage
- Database: PostgreSQL 17 via Docker, port 5433
- ORM: Prisma
- Admin password (dev): `dev-admin-2026`, hardcoded with migration note
- JWT secret (dev): `mini-issue-board-dev-secret`, hardcoded with migration note
- Frontend Vite proxy: `/api` → `http://localhost:3001`
- API endpoints: 4 endpoints as defined in API contract
- Response format: `ApiResponse<T>` for success, `{ error: string }` for errors
- Test framework: Vitest (unit + integration), Playwright (E2E)
- Backend layered: routes / controllers / services / middleware / lib

### Assumed
- Docker is available on the development machine
- Ports 5173, 3001, 5433 are not occupied by other processes
- Node.js 18+ and npm 9+ are available
- Git worktree will be used for parallel development (frontend/backend split)
- Pagination default: 10 items/page
- Nickname null → displayed as "匿名" on frontend

### Open Questions
- Git branch/worktree strategy (deferred per human instruction)
- Production deployment configuration (out of scope per PRD)

## 11. Suggested Input for `/speckit.plan`

```
Feature: Mini Issue Board — Implementation Plan

Architecture decisions already frozen in docs/ai/architecture/.
Key context:
- Monorepo: frontend/ (Vite+React+Tailwind) + backend/ (Express+tsx+Prisma)
- Docker Compose for PostgreSQL 17 on port 5433
- JWT auth (24h), password dev-admin-2026
- 4 REST endpoints (2 public + 2 admin)
- Vitest for unit/integration, Playwright for E2E
- Backend layers: routes / controllers / services / middleware / lib

Plan priorities:
1. Stand up Docker + Prisma schema + seed
2. Backend API (routes → controllers → services)
3. Frontend pages (Submit → Admin Login → Admin Dashboard)
4. Integration wiring (Vite proxy, auth flow)
5. Tests (unit → integration → E2E)

See specs/mini-issue-board/ for spec, plan, tasks.
```
