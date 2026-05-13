# Mini Issue Board — Test Strategy

## 1. Scope

This covers all verification for the Mini Issue Board feature. Tests target 80%+ minimum coverage and cover all acceptance criteria (AC-001 through AC-010), edge cases (EC-001 through EC-007), and negative paths from the API contract.

Three test levels:

| Level | Tool | Scope |
|-------|------|-------|
| **Unit** | Vitest | Frontend components, hooks, utilities; Backend services, middleware |
| **Integration** | Vitest + Supertest | Backend API endpoints, auth flow, database operations |
| **E2E** | Playwright | Full user journeys through the browser |

## 2. Source Artifacts

| Artifact | Location |
|----------|----------|
| PRD + Acceptance Criteria | `docs/ai/product/mini-issue-board-prd.md` |
| Architecture Memo | `docs/ai/architecture/mini-issue-board-architecture.md` |
| API Contract | `docs/ai/architecture/mini-issue-board-api-contract.md` |
| Data Model | `docs/ai/architecture/mini-issue-board-data-model.md` |

## 3. Requirement-to-Test Mapping

### Backend Unit / Integration Tests

| Test ID | Requirement / AC | Level | Scenario |
|---------|------------------|-------|----------|
| T-API01-001 | REQ-002, AC-001 | Integration | POST /api/feedback with valid data → 201 |
| T-API01-002 | REQ-003, AC-003 | Integration | POST with empty nickname → `nickname: null` |
| T-API01-003 | AC-004 | Integration | POST without title → 400 |
| T-API01-004 | AC-004 | Integration | POST without content → 400 |
| T-API01-005 | EC-001 | Integration | POST with oversized content → 400 |
| T-API01-006 | EC-001 | Integration | POST with >10KB body → 400 |
| T-API01-007 | EC-003 | Integration | DB failure → 503 |
| T-API02-001 | REQ-005, AC-006 | Integration | POST /api/admin/login with correct password → 200 + JWT |
| T-API02-002 | REQ-006, AC-007 | Integration | POST with wrong password → 401 |
| T-API02-003 | EC-007 | Integration | POST with empty password → 400 |
| T-API03-001 | REQ-007, REQ-008, AC-009 | Integration | GET /api/admin/feedback with valid token → 200 + paginated list |
| T-API03-002 | REQ-007 | Integration | Verify sort order (newest first) |
| T-API03-003 | AC-010, EC-004 | Integration | GET without token → 401 |
| T-API03-004 | EC-004 | Integration | GET with negative page → auto-corrected |
| T-API03-005 | EC-004 | Integration | GET with page beyond max → empty data |
| T-API03-006 | EC-004 | Integration | GET with limit > 100 → clamped |
| T-API04-001 | REQ-009, AC-008 | Integration | PATCH /api/admin/feedback/:id/resolve → 200 + resolved |
| T-API04-002 | BR-003, EC-005 | Integration | PATCH already resolved → 409 |
| T-API04-003 | EC-005 | Integration | PATCH non-existent ID → 404 |
| T-API04-004 | AC-010 | Integration | PATCH without token → 401 |
| T-SRV-001 | — | Unit | Service layer: `createFeedback` creates record |
| T-SRV-002 | — | Unit | Service layer: `listFeedback` paginates correctly |
| T-SRV-003 | — | Unit | Service layer: `resolveFeedback` transitions status |
| T-SRV-004 | — | Unit | Service layer: `resolveFeedback` on resolved → error |
| T-MDW-001 | — | Unit | JWT middleware: valid token passes |
| T-MDW-002 | — | Unit | JWT middleware: expired token → 401 |
| T-MDW-003 | — | Unit | JWT middleware: missing header → 401 |

### Frontend Unit Tests (Vitest)

| Test ID | Requirement / AC | Level | Scenario |
|---------|------------------|-------|----------|
| T-FE-001 | AC-001 | Unit | SubmitForm component renders correctly |
| T-FE-002 | AC-004 | Unit | SubmitForm validates required fields |
| T-FE-003 | EC-001 | Unit | SubmitForm validates max length |
| T-FE-004 | AC-002 | Unit | SubmitForm calls API on valid submission |
| T-FE-005 | AC-003 | Unit | SubmitForm allows empty nickname |
| T-FE-006 | AC-005 | Unit | AdminLogin component renders password input |
| T-FE-007 | AC-006 | Unit | AdminLogin calls login API on submit |
| T-FE-008 | AC-007 | Unit | AdminLogin shows error on wrong password |
| T-FE-009 | AC-008 | Unit | AdminDashboard renders feedback list |
| T-FE-010 | AC-009 | Unit | AdminDashboard shows pagination controls |
| T-FE-011 | — | Unit | API client sends JWT in Authorization header |
| T-FE-012 | EC-003 | Unit | API client handles 503 gracefully |
| T-FE-013 | EC-006 | Unit | Component does not render raw HTML (XSS) |

### E2E Tests (Playwright)

| Test ID | AC | Scenario |
|---------|-----|----------|
| T-E2E-001 | AC-001, AC-002 | Full flow: Submit feedback → see success message |
| T-E2E-002 | AC-003 | Submit without nickname → displayed as "匿名" |
| T-E2E-003 | AC-005, AC-006 | Admin login → see dashboard |
| T-E2E-004 | AC-007 | Admin login with wrong password → error |
| T-E2E-005 | AC-008 | Admin resolve feedback → status changes |
| T-E2E-006 | AC-009 | Multi-page: submit 15 items, verify pagination |

## 4. Negative and Boundary Cases

Covered in the test IDs above. Summary:

- **Empty fields**: All required fields tested with empty/missing values
- **Length limits**: Boundary testing for title (200), content (5000), nickname (50), total body (10KB)
- **Auth failures**: Missing token, expired token, wrong password, malformed token
- **Resource states**: Non-existent ID, already-resolved feedback
- **Database failures**: Simulated connection errors (service returns 503)
- **Pagination edge cases**: Negative page, page beyond max, limit extremes
- **XSS**: Script injection in title/content, verify no raw HTML rendering

## 5. Data / Fixture Needs

### Prisma Seed Script

```typescript
// prisma/seed.ts — creates sample data for development and testing
// - 1 feedback with known ID for resolve tests
// - 15 feedback entries for pagination tests
// - Mixed open/resolved statuses
```

### Test Database Strategy

- Use the same PostgreSQL container but with a separate database name (e.g., `mini_issue_board_test`)
- Prisma `DATABASE_URL` env variable switches between `mini_issue_board` (dev) and `mini_issue_board_test` (test)
- Integration tests run migrations before suite, truncate all tables after each test

### JWT Testing

- Tests import `signToken` from service layer to generate valid test tokens
- Expired token tests use a fixed secret and pre-computed expired token string

## 6. Commands to Run

```bash
# Backend tests (unit + integration)
cd backend
npm test                  # runs vitest
npm run test:coverage     # with coverage report

# Frontend tests (unit)
cd frontend
npm test                  # runs vitest
npm run test:coverage     # with coverage report

# E2E tests
cd frontend
npx playwright test       # runs E2E against dev server

# All tests (from root)
cd backend && npm test && cd ../frontend && npm test && npx playwright test
```

## 7. Coverage Signals

| Target | Minimum | Measured By |
|--------|---------|-------------|
| Backend overall | 80% lines | Vitest `--coverage` |
| Backend services | 90% lines | Vitest `--coverage` |
| Backend middleware | 90% lines | Vitest `--coverage` |
| Frontend components | 80% lines | Vitest `--coverage` |
| API endpoints | 100% of contract tests | Test runner results |
| E2E scenarios | 100% of AC-001~AC-010 | Playwright results |

## 8. Open Risks

| Risk | Mitigation |
|------|-----------|
| Integration tests require running PostgreSQL container | Add `docker compose up -d` to test setup script or CI config |
| Tests may fail if ports (3001, 5433) are occupied | Use environment variables for all ports; document preconditions |
| E2E tests need both frontend and backend servers running | Add Playwright config `webServer` to auto-start both servers |
| No CI pipeline defined (out of scope) | Tests are designed to run locally; document this clearly |
