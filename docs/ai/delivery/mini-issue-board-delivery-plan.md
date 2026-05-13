# Mini Issue Board — Delivery Plan

## 1. Scope

Build a lightweight anonymous feedback board with admin management, as a full AI workflow walkthrough project. Two actors: anonymous submitter and password-protected admin. Monorepo with `frontend/` (Vite+React+Tailwind) and `backend/` (Express+tsx+Prisma), PostgreSQL 17 via Docker.

**Frozen documents** (used as spec — no Spec Kit generated):
- PRD: `docs/ai/product/mini-issue-board-prd.md` (v1.0)
- Architecture: `docs/ai/architecture/mini-issue-board-architecture.md`
- API Contract: `docs/ai/architecture/mini-issue-board-api-contract.md`
- Data Model: `docs/ai/architecture/mini-issue-board-data-model.md`
- Test Strategy: `docs/ai/testing/mini-issue-board-test-strategy.md`

## 2. Confirmed Architecture Decisions

| Decision | Value |
|----------|-------|
| Monorepo layout | `frontend/` + `backend/` |
| Package management | Independent `npm install`, no workspaces |
| Backend runtime | tsx (watch mode) |
| Auth | JWT, 24h expiry, `sessionStorage` |
| DB | PostgreSQL 17, Docker, port 5433, container `mini-issue-board-db` |
| Dev credentials | Admin password: `dev-admin-2026`, JWT secret: `mini-issue-board-dev-secret` |
| DB credentials | user=`admin`, password=`mini_board_pass`, db=`mini_issue_board` |
| ORM | Prisma |
| Vite proxy | `/api` → `http://localhost:3001` |
| Response format | `ApiResponse<T>` success, `{ error: string }` error |
| Tests | Vitest (unit+integration), Playwright (E2E) |
| Backend layers | routes / controllers / services / middleware / lib |

## 3. Task Decomposition

### Phase 1: Backend (sequential chain)

| Task ID | Goal | Dependencies | Agent Role |
|---------|------|-------------|------------|
| **B01-后端基础设施** | `docker-compose.yml` + `backend/` scaffold (package.json, tsconfig, tsx, dir structure) | None | `backend-developer` |
| **B02-数据库层** | Prisma schema (Feedback model), migration, seed script | B01 | `backend-developer` |
| **B03-API实现** | JWT utils, auth middleware, 4 endpoints + validation + error handler | B02 | `backend-developer` |

### Phase 2: Frontend (sequential chain)

| Task ID | Goal | Dependencies | Agent Role |
|---------|------|-------------|------------|
| **F01-前端基础设施** | Vite + React + TS + Tailwind scaffold, Vite proxy config, dir structure | None | `frontend-developer` |
| **F02-前端页面** | API client + SubmitPage + AdminLogin + AdminDashboard + routing | F01 | `frontend-developer` |

### Phase 3: Testing (can partially parallelize)

| Task ID | Goal | Dependencies | Agent Role |
|---------|------|-------------|------------|
| **T01-后端测试** | Backend unit + integration tests (Vitest + Supertest) | B03 | `test-engineer` |
| **T02-前端测试** | Frontend unit tests (Vitest + Testing Library) | F02 | `test-engineer` |
| **T03-E2E测试** | Playwright E2E tests (AC-001~010) | T01 + T02 | `test-engineer` |

### Phase 4: Integration

| Task ID | Goal | Dependencies | Agent Role |
|---------|------|-------------|------------|
| **I01-集成审查** | Integration review report, merge readiness assessment | T03 | `integration-reviewer` |

### Execution Flow

```
B01 → B02 → B03 ──→ T01 ──→ T03 ──→ I01
                      ↗
F01 → F02 ─────────→ T02
```

- B01 和 F01 可并行启动（零依赖）
- T01 和 T02 可并行启动（互不依赖）
- T03 必须等 T01 + T02 都完成
- 用户按顺序逐个释放 Agent，每个完成后手动合并到 main

## 4. Shared Contract Hotspots

前后端必须对齐的契约点（已由 API Contract 文档定义）：

| Hotspot | Backend Responsibility | Frontend Responsibility |
|---------|----------------------|------------------------|
| API path prefix | `/api/*` | Vite proxy: `/api` → `:3001` |
| Auth header | Validate `Authorization: Bearer <jwt>` | Send `Authorization: Bearer <jwt>` |
| Response shape | `{ success, data?, error?, meta? }` | Parse & display |
| Error shape | `{ success: false, error: "..." }` | Display error message |
| Pagination params | `page` (≥1), `limit` (1-100) | Send `page`, `limit` |
| Pagination meta | `{ total, page, limit, totalPages }` | Render pagination UI |
| Field naming | `id`, `createdAt` (camelCase) | Use same field names |
| Null nickname | Return `nickname: null` | Display "匿名" |
| Token storage | Issue JWT with `role:admin` | Store in `sessionStorage` |
| Validation rules | title 1-200, content 1-5000, nickname 0-50 | Frontend pre-validation same rules |

## 5. Merge Ordering Rationale

| Order | Branch | Rationale |
|-------|--------|-----------|
| 1 | B01 → main | Establish Docker + backend foundation |
| 2 | B02 → main | Database schema needed by API |
| 3 | B03 → main | API endpoints — backend complete |
| 4 | F01 → main | Frontend scaffold (can merge anytime, zero conflict with backend) |
| 5 | F02 → main | Frontend pages — frontend complete |
| 6 | T01 → main | Backend tests |
| 7 | T02 → main | Frontend tests |
| 8 | T03 → main | E2E tests |
| 9 | I01 → main | Review report |

**Conflict expectation**: Each agent works in an isolated temporary worktree/branch created by `claude agents`. Since each task only writes to its allowed scope, and the merge sequence is strictly sequential, **zero merge conflicts are expected** as long as earlier tasks are merged to main before later tasks start.

## 6. Verification Expectations

Each agent must produce:

| Task | Implementation Evidence | Testing Evidence |
|------|----------------------|-----------------|
| B01 | `docker compose up -d` works; `backend/` dir exists with package.json, tsconfig; `npm install` succeeds | Docker container running; `npx tsx --version` works |
| B02 | `prisma/schema.prisma` with Feedback model; `npx prisma migrate dev` succeeds; seed populates data | DB has `feedback` table; `npx prisma db seed` works |
| B03 | 4 endpoints respond correctly; JWT auth works; validation rejects bad input | `curl` or manual API test against each endpoint |
| F01 | Vite dev server starts on :5173; proxy to backend works; Tailwind CSS renders | `npm run dev` starts; page loads on localhost:5173 |
| F02 | SubmitPage submits feedback; AdminLogin authenticates; AdminDashboard lists + paginates + resolves | 3 pages render correctly in browser |
| T01 | Backend test files with Vitest | `npm test` passes; coverage ≥ 80% |
| T02 | Frontend test files with Vitest | `npm test` passes; coverage ≥ 80% |
| T03 | Playwright test files | `npx playwright test` passes for all ACs |
| I01 | Integration review report | Report documents spec alignment, test results, risks |

## 7. Risks and Open Questions

| Risk | Mitigation |
|------|-----------|
| Agent worktree isolation may behave differently than expected | Validate by running B01 first as a trial |
| Ports 5173/3001/5433 occupied | Agent should detect and report; use env vars |
| Docker not available on machine | B01 agent must detect and report; blocker |

## 8. Agent Launch Sequence Summary

```
Step 1:  claude agents backend-developer      → B01-后端基础设施
Step 2:  claude agents backend-developer      → B02-数据库层
Step 3:  claude agents backend-developer      → B03-API实现
Step 4:  claude agents frontend-developer     → F01-前端基础设施
Step 5:  claude agents frontend-developer     → F02-前端页面
Step 6:  claude agents test-engineer          → T01-后端测试
Step 7:  claude agents test-engineer          → T02-前端测试
Step 8:  claude agents test-engineer          → T03-E2E测试
Step 9:  claude agents integration-reviewer   → I01-集成审查
```
