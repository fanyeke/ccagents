# Mini Issue Board — Merge Plan

## 1. Merge Strategy

Each Agent session runs in its own isolated worktree/branch (auto-created by `claude agents` with `isolation: worktree`). The agent **cannot merge itself** — the human (you) performs the merge after each agent completes.

**Flow per task:**
```
1. Agent completes work in isolated worktree
2. Agent produces completion summary
3. You review the summary / optionally inspect files
4. You merge the worktree branch into main
5. You delete the temporary branch/worktree
6. You launch the next agent
```

## 2. Merge Sequence

| Step | Task | Merge Action | Conflict Risk | Verification Before Merge |
|------|------|-------------|---------------|--------------------------|
| 1 | B01-后端基础设施 | feature/B01 → main | None (first task) | `docker compose ps` shows PG running; `backend/` dir exists |
| 2 | B02-数据库层 | feature/B02 → main | None (only touches backend/prisma/) | `npx prisma migrate dev` works; seed populates data |
| 3 | B03-API实现 | feature/B03 → main | None (only touches backend/src/) | All 4 endpoints respond correctly |
| 4 | F01-前端基础设施 | feature/F01 → main | None (only touches frontend/) | Vite starts on :5173 |
| 5 | F02-前端页面 | feature/F02 → main | None (only touches frontend/src/) | All 3 pages render and work |
| 6 | T01-后端测试 | feature/T01 → main | Low (adds test files, no implementation changes) | `npm test` passes in backend/ |
| 7 | T02-前端测试 | feature/T02 → main | Low (adds test files, no implementation changes) | `npm test` passes in frontend/ |
| 8 | T03-E2E测试 | feature/T03 → main | Low (adds e2e/ + playwright.config) | `npx playwright test` passes |
| 9 | I01-集成审查 | feature/I01 → main | None (only adds docs/ai/reports/) | Review report is complete |

## 3. Expected Conflicts

**Zero structural conflicts expected** if tasks are merged sequentially because:

- Each task writes to exclusive directories
- B tasks: `backend/` + `docker-compose.yml`
- F tasks: `frontend/`
- T tasks: test files in `backend/` or `frontend/` (implementation files already frozen)
- I tasks: `docs/ai/reports/`

**Potential minor conflict if parallel**: If B02 (Prisma) and B03 (API) were started without B02 merged first, B03 would have no schema to work with. **Since the user releases tasks sequentially, this is avoided.**

## 4. Merge Command Template

After each agent completes, the merge steps are:

```bash
# 1. Identify the temporary branch name
#    Agent will tell you the branch name in its completion summary
#    Typically something like: "worktrees/agent-<hash>" or "feature/<task-id>"

# 2. Switch to main and pull latest
git checkout main
git pull origin main

# 3. Merge the agent's branch
git merge <agent-branch-name>

# 4. Push to main
git push origin main

# 5. Clean up the agent branch (optional)
git branch -d <agent-branch-name>
```

## 5. Rollback Plan

If a merge causes issues:

| Issue | Rollback |
|-------|----------|
| Build broken | `git revert HEAD` and fix |
| Test failures | `git revert HEAD` and report to agent |
| Schema mismatch | `git revert HEAD`, check Prisma migration state |

Rollback command:
```bash
git revert HEAD --no-edit
git push origin main
```

## 6. Post-Merge Verification Checklist

After all 9 tasks are merged:

```markdown
- [ ] `docker compose up -d` → PostgreSQL running
- [ ] `cd backend && npx tsx src/index.ts` → Backend starts on :3001
- [ ] `cd frontend && npm run dev` → Frontend starts on :5173
- [ ] Submit feedback via browser → success message shown
- [ ] Admin login with `dev-admin-2026` → dashboard visible
- [ ] Pagination works (next/prev pages)
- [ ] Mark resolved → status changes
- [ ] `cd backend && npm test` → all passing
- [ ] `cd frontend && npm test` → all passing
- [ ] `cd frontend && npx playwright test` → all passing
```

## 7. Notes for Human

- Each agent session is **interactive** via `claude agents <role>`
- When you launch an agent, paste the prompt from the execution steps guide
- The agent reads its task brief from `docs/ai/delivery/mini-issue-board-agent-briefs.md`
- After the agent completes, it outputs a summary with:
  - Files changed
  - Commands run
  - Test results
  - Branch name (for you to merge)
- **You** are responsible for merging, not the agent
