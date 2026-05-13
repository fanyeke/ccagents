---
name: architecture-decision-dialogue
description: Guides human-led architecture exploration, trade-off discussion, and ADR drafting without prematurely freezing technical decisions.
user-invocable: true
disable-model-invocation: false
---

# Architecture Decision Dialogue

Use this skill after requirements are substantially clear.

## Method
1. Read the approved PRD or change brief.
2. Inspect existing repository structure and conventions.
3. Surface decisions that materially affect downstream development:
   - domain boundaries
   - API shape
   - data model
   - auth and security posture
   - performance and reliability
   - deployment/runtime constraints
   - testing strategy
4. Compare viable options using explicit trade-offs.
5. Ask the human to decide or confirm before freezing.

## Output when requested
Use architecture templates under `docs/ai/templates/` and record ADR candidates with:
- Context
- Decision
- Alternatives considered
- Consequences
