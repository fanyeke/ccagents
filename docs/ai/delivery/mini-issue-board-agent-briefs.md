# Mini Issue Board — Agent Task Briefs

---

## Task B01: 后端基础设施

### Purpose
Set up the backend development environment: Docker Compose for PostgreSQL 17 and the `backend/` project scaffold.

### Frozen References
- Architecture: `docs/ai/architecture/mini-issue-board-architecture.md`
- API Contract: `docs/ai/architecture/mini-issue-board-api-contract.md`
- Data Model: `docs/ai/architecture/mini-issue-board-data-model.md`
- PRD: `docs/ai/product/mini-issue-board-prd.md`
- Delivery Plan: `docs/ai/delivery/mini-issue-board-delivery-plan.md`

### Dependencies
None. This is the first task.

### Allowed Write Scope
- `docker-compose.yml` — PostgreSQL 17 container on port 5433
- `backend/` — entire directory (create from scratch)
- `backend/package.json`
- `backend/tsconfig.json`
- `backend/.env` (for DATABASE_URL, JWT_SECRET, ADMIN_PASSWORD)

### Forbidden Write Scope
- `frontend/` (any file)
- `docs/ai/` (any product/architecture document)
- `specs/` (any spec document)
- `tests/`, `test/`, `e2e/`, `playwright/`

### Implementation Instructions
1. Create `docker-compose.yml` at repo root:
   - Image: `postgres:17`
   - Container name: `mini-issue-board-db`
   - Port: `5433:5432`
   - Env: `POSTGRES_USER=admin`, `POSTGRES_PASSWORD=mini_board_pass`, `POSTGRES_DB=mini_issue_board`
   - Volume: `pgdata:/var/lib/postgresql/data`
2. Create `backend/` directory structure:
   ```
   backend/
   ├── src/
   │   ├── routes/
   │   ├── controllers/
   │   ├── services/
   │   ├── middleware/
   │   └── lib/
   ├── prisma/
   ├── package.json
   ├── tsconfig.json
   └── .env
   ```
3. `backend/package.json`:
   - Dependencies: `express`, `@prisma/client`, `jsonwebtoken`, `zod`, `cors`, `dotenv`, `uuid`
   - DevDependencies: `typescript`, `tsx`, `@types/express`, `@types/jsonwebtoken`, `@types/cors`, `prisma`, `vitest`, `supertest`, `@types/supertest`
   - Scripts: `dev` (tsx watch), `build` (tsc), `start` (node dist/), `test` (vitest), `test:coverage` (vitest --coverage)
4. `backend/tsconfig.json`: target ES2022, module NodeNext, strict mode, outDir dist
5. `backend/.env`:
   ```
   DATABASE_URL="postgresql://admin:mini_board_pass@localhost:5433/mini_issue_board"
   JWT_SECRET="mini-issue-board-dev-secret"
   ADMIN_PASSWORD="dev-admin-2026"
   PORT=3001
   ```
6. Run `docker compose up -d` and verify PostgreSQL is running
7. Run `cd backend && npm install` and verify it completes

### Evidence Required
- `docker compose ps` shows `mini-issue-board-db` running
- `cd backend && npx tsx --version` works
- Directory structure matches above

### Handoff
Next task B02 will add Prisma schema and migration.

---

## Task B02: 数据库层

### Purpose
Define the Prisma schema for the Feedback entity, run initial migration, and create a seed script.

### Frozen References
- Data Model: `docs/ai/architecture/mini-issue-board-data-model.md`
- API Contract: `docs/ai/architecture/mini-issue-board-api-contract.md`

### Dependencies
- B01 (backend scaffold + Docker PostgreSQL running)

### Allowed Write Scope
- `backend/prisma/schema.prisma`
- `backend/prisma/seed.ts`
- `backend/package.json` (add prisma seed config)
- `backend/src/lib/prisma.ts` (Prisma client singleton)

### Forbidden Write Scope
- `frontend/` (any file)
- `docs/ai/` (any product/architecture document)
- `specs/`
- `tests/`, `test/`, `e2e/`, `playwright/`
- `docker-compose.yml`

### Implementation Instructions
1. Create `backend/prisma/schema.prisma`:
   - Provider: `postgresql`
   - Database URL from env `DATABASE_URL`
   - Enum `Status`: `open`, `resolved`
   - Model `Feedback`:
     - `id` String @id @default(uuid()) @db.Uuid
     - `nickname` String? @db.VarChar(50)
     - `title` String @db.VarChar(200)
     - `content` String @db.VarChar(5000)
     - `status` Status @default(open)
     - `createdAt` DateTime @default(now())
     - `@@index([createdAt])`
     - `@@index([status])`
2. Create `backend/src/lib/prisma.ts`:
   ```typescript
   import { PrismaClient } from '@prisma/client'
   const prisma = new PrismaClient()
   export default prisma
   ```
3. Create `backend/prisma/seed.ts`:
   - 15 feedback entries for pagination testing
   - Mix of `open` and `resolved` statuses
   - One entry with known UUID for resolve testing (e.g., `00000000-0000-0000-0000-000000000001`)
   - Varying nicknames (some with, some null for "匿名")
4. Add to `package.json`: `"prisma": { "seed": "tsx prisma/seed.ts" }`
5. Run `cd backend && npx prisma migrate dev --name init` and verify
6. Run `cd backend && npx prisma db seed` and verify

### Evidence Required
- `npx prisma migrate dev` creates migration files
- `npx prisma db seed` populates 15 records
- `psql` or Prisma Studio can query the feedback table

### Handoff
Next task B03 will implement the API endpoints using this schema.

---

## Task B03: API 实现

### Purpose
Implement all 4 REST API endpoints with JWT authentication, input validation, and error handling.

### Frozen References
- API Contract: `docs/ai/architecture/mini-issue-board-api-contract.md` (all endpoint details)
- Architecture: `docs/ai/architecture/mini-issue-board-architecture.md` (backend layers)
- PRD: Sections 5 (Scenarios), 6 (Requirements), 7 (Business Rules), 9 (Edge Cases)

### Dependencies
- B02 (Prisma schema + migration + seed)

### Allowed Write Scope
- `backend/src/index.ts` (entry point)
- `backend/src/routes/` (route definitions)
- `backend/src/controllers/` (request handling)
- `backend/src/services/` (business logic)
- `backend/src/middleware/` (auth, error handler)
- `backend/src/lib/` (extend if needed)
- `backend/package.json` (add scripts if needed)
- `backend/tsconfig.json` (adjust if needed)

### Forbidden Write Scope
- `frontend/` (any file)
- `docs/ai/` (any product/architecture document)
- `specs/`
- `tests/`, `test/`, `e2e/`, `playwright/`
- `backend/prisma/schema.prisma` (frozen)
- `docker-compose.yml`

### Implementation Instructions

#### 1. JWT Utilities (`src/lib/jwt.ts`)
- `signToken()`: sign with `JWT_SECRET`, payload `{ role: "admin" }`, expires in `24h`
- `verifyToken()`: verify and return payload or throw
- Import secret from `process.env.JWT_SECRET`

#### 2. Auth Middleware (`src/middleware/auth.ts`)
- Extract token from `Authorization: Bearer <token>` header
- Missing header → 401 `{ success: false, error: "未授权访问" }`
- Invalid/expired token → 401 same error
- Valid token → attach decoded payload to `req.user`, call `next()`

#### 3. Error Handler Middleware (`src/middleware/error.ts`)
- Catch all errors, return 500 `{ success: false, error: "服务器内部错误" }`
- Handle Zod validation errors → 400 with field-specific messages
- Handle known error types (404, 409, 401, 503) with appropriate messages

#### 4. API Endpoints

**POST /api/feedback** (public)
- Service: `createFeedback(data)` → create and return feedback
- Validation (Zod): title 1-200 required, content 1-5000 required, nickname 0-50 optional
- Empty nickname → store as `null`
- Success: 201 `{ success: true, data: feedback }`
- Validation failure: 400 `{ success: false, error: "..." }`
- DB failure: 503

**POST /api/admin/login** (public)
- Compare password against `ADMIN_PASSWORD` env var
- Success: 200 `{ success: true, data: { token } }`
- Wrong password: 401 `{ success: false, error: "密码错误" }`
- Empty password: 400

**GET /api/admin/feedback** (JWT required)
- Service: `listFeedback(page, limit)` → return paginated results
- Parse `page` and `limit` from query params, apply defaults (1, 10)
- Auto-correct: page < 1 → 1, limit < 1 → 1, limit > 100 → 100
- Sort by `createdAt` descending
- Response: `{ success: true, data: [...], meta: { total, page, limit, totalPages } }`
- Invalid/expired JWT: 401

**PATCH /api/admin/feedback/:id/resolve** (JWT required)
- Service: `resolveFeedback(id)` → update status to `resolved`
- Feedback not found: 404 `{ success: false, error: "反馈不存在" }`
- Already resolved: 409 `{ success: false, error: "反馈已解决" }`
- Success: 200 `{ success: true, data: feedback }`
- Invalid UUID format: 400

#### 5. App Entry Point (`src/index.ts`)
- Express app with CORS, JSON body parser
- Mount routes under `/api`
- 10KB body size limit
- Error handler middleware at the end
- Listen on `process.env.PORT || 3001`

### Evidence Required
- All 4 endpoints respond correctly when tested manually (curl or similar)
- JWT auth works: valid token passes, invalid token rejected
- Validation rejects bad input (missing fields, too long, etc.)
- `npx tsx src/index.ts` starts without errors
- Edge cases: 404 for non-existent ID, 409 for already resolved, pagination clamping

### Handoff
Test Engineer will write integration tests against these endpoints.

---

## Task F01: 前端基础设施

### Purpose
Scaffold the `frontend/` directory with Vite + React + TypeScript + Tailwind CSS, and configure the Vite proxy to the backend.

### Frozen References
- Architecture: `docs/ai/architecture/mini-issue-board-architecture.md` (frontend section)
- API Contract: `docs/ai/architecture/mini-issue-board-api-contract.md` (base URL, proxy)

### Dependencies
None. Can run in parallel with B01.

### Allowed Write Scope
- `frontend/` — entire directory (create from scratch)
- `frontend/package.json`
- `frontend/vite.config.ts`
- `frontend/tsconfig.json`
- `frontend/tsconfig.node.json`
- `frontend/tailwind.config.js`
- `frontend/postcss.config.js`
- `frontend/index.html`
- `frontend/src/` (main.tsx, App.tsx, components/, pages/, hooks/, lib/)

### Forbidden Write Scope
- `backend/` (any file)
- `docs/ai/` (any product/architecture document)
- `specs/`
- `docker-compose.yml`
- `tests/`, `test/`, `e2e/`, `playwright/`

### Implementation Instructions
1. Create `frontend/` with Vite + React + TypeScript (can use `npm create vite@latest` or manual setup)
2. Install dependencies: `react`, `react-dom`, `react-router-dom`
3. Install devDependencies: `typescript`, `@types/react`, `@types/react-dom`, `vite`, `@vitejs/plugin-react`, `tailwindcss`, `postcss`, `autoprefixer`, `vitest`, `@testing-library/react`, `@testing-library/jest-dom`, `jsdom`, `@testing-library/user-event`
4. Configure `vite.config.ts`:
   ```typescript
   import { defineConfig } from 'vite'
   import react from '@vitejs/plugin-react'
   export default defineConfig({
     plugins: [react()],
     server: {
       port: 5173,
       proxy: {
         '/api': 'http://localhost:3001'
       }
     }
   })
   ```
5. Configure Tailwind CSS (v3) with `tailwind.config.js` and `postcss.config.js`
6. Add Tailwind directives to `src/index.css`
7. Create directory structure:
   ```
   frontend/src/
   ├── components/     # Reusable UI components
   ├── pages/          # SubmitPage, AdminLogin, AdminDashboard
   ├── hooks/          # Custom hooks
   ├── lib/            # API client
   ├── App.tsx         # Router setup
   └── main.tsx        # Entry point
   ```
8. Create a minimal `App.tsx` with React Router:
   - `/` → SubmitPage
   - `/admin` → AdminLogin (or AdminDashboard if already logged in)
   - If using simple state, implement basic routing with state and conditionals
9. Add `index.html` at root of `frontend/`
10. `package.json` scripts: `dev` (vite), `build` (tsc && vite build), `preview` (vite preview), `test` (vitest)
11. Run `cd frontend && npm install` and verify
12. Run `cd frontend && npm run dev` and verify Vite starts on :5173

### Evidence Required
- `npm run dev` starts on localhost:5173 without errors
- Vite proxy directs `/api/*` to `localhost:3001` (confirmable when backend exists)
- Tailwind CSS styles render (e.g., a test div with `text-red-500` shows red text)
- Directory structure matches plan

### Handoff
Next task F02 will implement the full UI using this scaffold.

---

## Task F02: 前端页面

### Purpose
Implement all frontend pages: feedback submission form, admin login, and admin dashboard with list/pagination/resolve.

### Frozen References
- PRD: Scenarios S1-S4, Requirements REQ-001~REQ-011, Acceptance Criteria AC-001~AC-010
- API Contract: All 4 endpoints (request/response shapes)
- Architecture: Frontend component structure

### Dependencies
- F01 (frontend scaffold)

### Allowed Write Scope
- `frontend/src/` (all files within)
  - `frontend/src/lib/api.ts` (API client)
  - `frontend/src/pages/SubmitPage.tsx`
  - `frontend/src/pages/AdminLogin.tsx`
  - `frontend/src/pages/AdminDashboard.tsx`
  - `frontend/src/components/` (any shared components)
  - `frontend/src/hooks/` (any custom hooks)
  - `frontend/src/App.tsx` (routing)
  - `frontend/src/index.css` (Tailwind imports, minimal custom styles)
- `frontend/index.html` (title update)

### Forbidden Write Scope
- `backend/` (any file)
- `docs/ai/` (any product/architecture document)
- `specs/`
- `docker-compose.yml`
- `frontend/vite.config.ts` (frozen — proxy config)
- `tests/`, `test/`, `e2e/`, `playwright/`

### Implementation Instructions

#### 1. API Client (`src/lib/api.ts`)
- Base function: `request<T>(method, path, body?, token?)` using `fetch`
- Returns parsed `ApiResponse<T>` or throws on network error
- `submitFeedback(nickname, title, content)` → POST /api/feedback
- `adminLogin(password)` → POST /api/admin/login → returns token
- `listFeedback(page, limit, token)` → GET /api/admin/feedback?page=&limit=
- `resolveFeedback(id, token)` → PATCH /api/admin/feedback/:id/resolve
- Handle 503 → throw user-friendly error "服务暂不可用"
- Handle 401 → clear sessionStorage, redirect to admin login

#### 2. SubmitPage (`src/pages/SubmitPage.tsx`)
- Form fields: nickname (optional, max 50), title (required, max 200), content (required, max 5000)
- Client-side validation before submit (same rules as backend)
- Submit button with loading state
- On success: show green success message "反馈提交成功！", clear form
- On error: show red error message
- Styling: Tailwind, clean and usable, mobile-friendly

#### 3. AdminLogin (`src/pages/AdminLogin.tsx`)
- Password input field
- Submit button with loading state
- On success: store JWT in `sessionStorage`, redirect to dashboard
- On error (401): show "密码错误"
- On network error: show "服务暂不可用"
- If already has valid token in sessionStorage → auto-redirect to dashboard

#### 4. AdminDashboard (`src/pages/AdminDashboard.tsx`)
- On mount: verify JWT exists in sessionStorage, if not → redirect to login
- Fetch feedback list with pagination
- Display table/list with columns: 昵称, 标题, 内容(truncated), 状态, 提交时间
  - Empty nickname → show "匿名"
  - Status: open → "待解决" (yellow badge), resolved → "已解决" (green badge)
  - Date format: readable Chinese locale or ISO
- Pagination controls: 上一页/下一页 buttons, showing "第 X 页 / 共 Y 页"
- "标记已解决" button on each open feedback
  - Confirm dialog optional
  - On click: call resolve API, update list optimistically or re-fetch
  - Already resolved feedback: no button, show "已解决" badge
- Loading state: skeleton or spinner
- Empty state: "暂无反馈"
- Error state: show error message with retry button
- Logout button (clear sessionStorage, redirect to /admin)

#### 5. App.tsx Routing
- `/` → SubmitPage
- `/admin` → AdminLogin (checks token, redirects to dashboard if exists)
- `/admin/dashboard` → AdminDashboard (redirects to /admin if no token)
- Simple React Router setup

### Design Notes
- No design system, just clean Tailwind utility classes
- Focus on usability: clear labels, adequate spacing, responsive layout
- Colors: green for success, red for errors, yellow for pending, non-intrusive neutrals for backgrounds
- All text in Chinese (UI labels, buttons, messages)

### Evidence Required
- SubmitPage: can submit feedback, see success message, form clears
- AdminLogin: correct password logs in, wrong password shows error
- AdminDashboard: lists feedback, paginates, marks resolved
- All states (loading, empty, error, success) render correctly
- `npm run dev` starts and all pages are navigable

### Handoff
Test Engineer will write frontend unit tests and E2E tests.

---

## Task T01: 后端测试

### Purpose
Write and run backend unit and integration tests covering all API endpoints, services, middleware, and edge cases.

### Frozen References
- Test Strategy: `docs/ai/testing/mini-issue-board-test-strategy.md` (backend section)
- API Contract: All endpoint specs, contract test cases
- PRD: AC-001~AC-010, EC-001~EC-007

### Dependencies
- B03 (API implementation complete and merged to main)

### Allowed Write Scope
- `backend/src/**/__tests__/` (test files alongside source)
- `backend/src/**/*.test.ts` or `backend/src/**/*.spec.ts`
- `backend/vitest.config.ts` (if needed)
- `backend/package.json` (add test scripts if needed)

### Forbidden Write Scope
- `backend/src/` (any implementation file — tests only)
- `frontend/` (any file)
- `docs/ai/product/` (product docs)
- `docs/ai/architecture/` (architecture docs)
- `specs/`
- `docker-compose.yml`

### Implementation Instructions
1. Create test database using same PostgreSQL container but different database name (e.g., `mini_issue_board_test`)
2. Use `DATABASE_URL` env var pointing to test database
3. Run migrations before test suite, clean data after each test
4. Write Vitest tests covering:

#### Service Tests (unit — mock Prisma)
- `createFeedback`: creates record with correct data
- `listFeedback`: paginates correctly, sorts by createdAt desc
- `resolveFeedback`: transitions open → resolved
- `resolveFeedback` on already resolved → throws error
- `resolveFeedback` on non-existent ID → throws error

#### Middleware Tests (unit)
- `auth`: valid token passes
- `auth`: expired token → 401
- `auth`: missing header → 401
- `auth`: malformed token → 401

#### API Integration Tests (Supertest + real DB)
- POST /api/feedback valid → 201
- POST /api/feedback missing title → 400
- POST /api/feedback missing content → 400
- POST /api/feedback empty nickname → 201 + nickname null
- POST /api/feedback title > 200 → 400
- POST /api/feedback content > 5000 → 400
- POST /api/feedback body > 10KB → 400
- POST /api/admin/login correct → 200 + JWT
- POST /api/admin/login wrong → 401
- POST /api/admin/login empty → 400
- GET /api/admin/feedback valid → 200 + paginated
- GET /api/admin/feedback no token → 401
- GET /api/admin/feedback negative page → corrected to 1
- GET /api/admin/feedback page beyond max → empty data
- GET /api/admin/feedback limit > 100 → clamped
- PATCH ...resolve valid → 200 + resolved status
- PATCH ...resolve already resolved → 409
- PATCH ...resolve non-existent ID → 404
- PATCH ...resolve no token → 401

### Evidence Required
- `cd backend && npm test` passes all tests
- `cd backend && npm run test:coverage` shows ≥ 80% line coverage
- Coverage report shows ≥ 90% for services and middleware

### Handoff
Next task T03 will write E2E tests after T02 completes.

---

## Task T02: 前端测试

### Purpose
Write and run frontend unit tests covering components, hooks, API client, and edge cases.

### Frozen References
- Test Strategy: `docs/ai/testing/mini-issue-board-test-strategy.md` (frontend section)
- PRD: AC-001~AC-010, EC-001~EC-007
- API Contract: Response shapes

### Dependencies
- F02 (frontend pages complete and merged to main)

### Allowed Write Scope
- `frontend/src/**/__tests__/` (test files alongside source)
- `frontend/src/**/*.test.tsx` or `frontend/src/**/*.spec.tsx`
- `frontend/vitest.config.ts` (if needed)
- `frontend/package.json` (add test scripts if needed)

### Forbidden Write Scope
- `frontend/src/` (any implementation file — tests only)
- `backend/` (any file)
- `docs/ai/` (product/architecture docs)
- `specs/`
- `docker-compose.yml`

### Implementation Instructions
1. Configure Vitest for frontend (jsdom environment, setup file for @testing-library/jest-dom)
2. Write tests:

#### API Client Tests
- `api.submitFeedback`: sends correct request, handles response
- `api.adminLogin`: returns token on success, throws on 401
- `api.listFeedback`: sends page/limit params, parses meta
- `api.resolveFeedback`: sends PATCH with token
- API client: injects JWT in Authorization header when token provided
- API client: handles 503 network error gracefully

#### Component Tests (React Testing Library)
- SubmitForm renders all fields (nickname, title, content, submit button)
- SubmitForm validates required fields (title, content empty → shows error)
- SubmitForm validates max lengths (title > 200, content > 5000, nickname > 50)
- SubmitForm allows empty nickname
- SubmitForm shows success message after valid submission
- AdminLogin renders password input
- AdminLogin calls login API on submit
- AdminLogin shows error on wrong password
- AdminDashboard renders feedback list
- AdminDashboard shows pagination controls
- Components do not render raw HTML from user input (XSS test)

#### Hook Tests
- Any custom hooks used (e.g., useAuth, useFeedback)

### Evidence Required
- `cd frontend && npm test` passes all tests
- `cd frontend && npm run test:coverage` shows ≥ 80% line coverage

### Handoff
Next task T03 will write E2E tests.

---

## Task T03: E2E 测试

### Purpose
Write and run Playwright E2E tests covering all acceptance criteria and full user journeys.

### Frozen References
- Test Strategy: `docs/ai/testing/mini-issue-board-test-strategy.md` (E2E section)
- PRD: AC-001~AC-010 (all acceptance criteria)
- PRD: Scenarios S1-S4

### Dependencies
- T01 (backend tests complete, backend stable)
- T02 (frontend tests complete, frontend stable)

### Allowed Write Scope
- `frontend/e2e/` (Playwright test files)
- `frontend/playwright.config.ts`
- `frontend/package.json` (add Playwright scripts if needed)

### Forbidden Write Scope
- `frontend/src/` (any implementation)
- `backend/` (any file)
- `docs/ai/` (product/architecture docs)
- `specs/`

### Implementation Instructions
1. Install Playwright: `cd frontend && npx playwright install chromium`
2. Configure `playwright.config.ts`:
   - `webServer` config to auto-start both frontend (:5173) and backend (:3001)
   - `baseURL: 'http://localhost:5173'`
   - chromium only (lightweight)
   - video: on-failure
3. Write tests:

**T-E2E-001 (AC-001, AC-002)**: Submit feedback → see success message
- Navigate to /
- Fill title and content
- Submit
- See green success message
- Form is cleared

**T-E2E-002 (AC-003)**: Submit without nickname → displayed as "匿名"
- Navigate to /
- Fill title and content (leave nickname empty)
- Submit
- See success message
- (Verify via API or admin page that nickname is null)

**T-E2E-003 (AC-005, AC-006)**: Admin login → see dashboard
- Navigate to /admin
- Enter correct password
- See feedback list

**T-E2E-004 (AC-007)**: Admin login wrong password → error
- Navigate to /admin
- Enter wrong password
- See error message "密码错误"
- Stay on login page (not redirected)

**T-E2E-005 (AC-008)**: Admin resolve feedback → status changes
- Login as admin
- Click "标记已解决" on an open feedback
- See status change to "已解决"

**T-E2E-006 (AC-009)**: Multi-page pagination
- Create enough feedback (via API) to have multiple pages
- Login as admin
- Verify pagination controls visible
- Click next page, verify data changes

### Evidence Required
- `cd frontend && npx playwright test` passes all 6 E2E tests
- Test report shows all acceptance criteria covered
- Video recordings available for failure analysis

### Handoff
Integration Reviewer will assess merge readiness.

---

## Task I01: 集成审查

### Purpose
Review all completed work, verify spec alignment, test results, and produce an integration readiness report.

### Frozen References
- All documents under `docs/ai/`
- All delivery documents under `docs/ai/delivery/`
- Developer completion summaries
- Test results

### Dependencies
- T03 (E2E tests complete)

### Allowed Write Scope
- `docs/ai/reports/mini-issue-board-integration-review.md` (create or update)

### Forbidden Write Scope
- `frontend/` (any file)
- `backend/` (any file)
- `docs/ai/product/`
- `docs/ai/architecture/`
- `specs/`
- Any implementation or test file

### Implementation Instructions
1. Read all completion summaries from previous agents
2. Read delivery plan and verify all tasks are addressed
3. Read test results (unit, integration, E2E)
4. Read current Git diff/status from main
5. Analyze:
   - Scope drift against frozen specs (PRD, API contract, architecture)
   - File conflicts across parallel work
   - Test-to-requirement traceability
   - Coverage gaps
   - Known risks
6. Produce integration review report at `docs/ai/reports/mini-issue-board-integration-review.md`

### Evidence Required
- Integration review report saved to `docs/ai/reports/`
- Report includes: spec alignment ✅/❌, test status, conflict assessment, merge recommendation
