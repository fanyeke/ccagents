# Operating Model: Human-Orchestrated AI SDLC

## 1. Requirement dialogue
Run:

```bash
claude --agent requirement-clarifier
```

The agent converses with the human, tracks confirmed facts / assumptions / open questions, and only freezes a PRD when requested.

Expected durable output after freeze:
- `docs/ai/product/<feature>-prd.md`

## 2. Architecture dialogue
Run:

```bash
claude --agent system-architect
```

The agent reads the approved product brief, inspects repository context, discusses technical options, and freezes architecture artifacts only after human confirmation.

Expected durable outputs after freeze:
- `docs/ai/architecture/<feature>-architecture.md`
- optional API/data/test strategy documents

## 3. Delivery decomposition dialogue
Run:

```bash
claude --agent delivery-lead
```

The lead agent helps the human decide task slicing, worktree boundaries, sequencing, and merge strategy. It does not automatically implement code.

Expected durable outputs after freeze:
- `docs/ai/delivery/<feature>-delivery-plan.md`
- `docs/ai/delivery/<feature>-agent-briefs.md`
- `docs/ai/delivery/<feature>-merge-plan.md`

## 4. Spec Kit feature execution preparation
Typical flow:

```text
/speckit.specify
/speckit.clarify
/speckit.checklist
/speckit.plan
/speckit.tasks
/speckit.analyze
```

The human should inspect the spec/task outputs before entering implementation.

## 5. Parallel implementation
Use isolated worktrees for developer sessions. Example:

```bash
claude --worktree auth-backend --agent backend-developer
claude --worktree auth-frontend --agent frontend-developer
```

Pass each agent a concrete brief from the delivery plan. Developer agents should not author tests.

## 6. Independent testing
Use:

```bash
claude --worktree auth-tests --agent test-engineer
```

The test agent should derive expected behavior from frozen artifacts first, then write/run tests.

## 7. Integration review
Use:

```bash
claude --agent integration-reviewer
```

The integration reviewer assesses merge order, conflicts, test evidence, and rollout risk. It creates a written report under `docs/ai/reports/`.

## 8. Change requests
Use the same pipeline again, scaled to change size:
- small change: clarify-lite → task → implement → test → integrate
- medium change: clarify → architecture impact → delivery lead → spec/task → implement/test
- architectural change: full dialogue + ADR + staged delivery plan
