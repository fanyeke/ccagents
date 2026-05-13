# AI SDLC Scaffold

This directory stores the durable operating model and outputs for a human-orchestrated, Claude Code + Spec Kit development workflow.

## Directory map

- `product/` — frozen PRDs or change briefs produced after human-led requirement dialogue
- `architecture/` — frozen architecture notes, API contracts, data models, ADR-style decisions
- `delivery/` — decomposition plans, agent briefs, merge plans
- `testing/` — test strategy, independent test plans, quality expectations
- `reports/` — integration and merge-readiness reviews
- `traceability/` — traceability matrix and hook event schema
- `templates/` — reusable document templates

## High-level sequence

1. Talk with `requirement-clarifier`
2. Talk with `system-architect`
3. Talk with `delivery-lead`
4. Use Spec Kit for feature-level specification and tasking
5. Launch implementation agents in isolated worktrees
6. Use `test-engineer` independently
7. Use `integration-reviewer` before merge

See:
- `docs/ai/operating-model.md`
- `docs/ai/testing-method.md`
- `docs/ai/hooks-and-skills.md`
