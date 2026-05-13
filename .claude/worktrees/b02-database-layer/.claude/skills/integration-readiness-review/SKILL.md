---
name: integration-readiness-review
description: Reviews completed parallel work for spec alignment, conflict hotspots, test sufficiency, and merge readiness.
user-invocable: true
disable-model-invocation: false
---

# Integration Readiness Review

Review against four axes:
1. **Spec alignment** — implemented behavior matches frozen requirements and contracts.
2. **Parallel-work conflicts** — overlapping files, duplicated logic, contract mismatch, schema order.
3. **Verification evidence** — tests run, failures, coverage signals, unresolved skips.
4. **Merge strategy** — recommended order, rebase needs, rollback notes.

Produce a written report under `docs/ai/reports/` when asked or when acting as `integration-reviewer`.
