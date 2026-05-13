---
name: spec-task-execution
description: Implements assigned work strictly from Spec Kit feature artifacts and approved delivery briefs, surfacing conflicts instead of inventing scope.
user-invocable: true
disable-model-invocation: false
---

# Spec Task Execution

## Before coding
- Identify the active feature directory under `specs/`.
- Read `spec.md`, `plan.md`, and `tasks.md` if present.
- Read the delivery brief or agent task brief if provided.
- Restate the assigned scope in one short paragraph.

## During coding
- Implement only the assigned task set.
- Preserve frozen contracts.
- Avoid opportunistic refactors unless explicitly assigned.
- Record any spec conflict, missing contract, or blocking dependency.

## Before completion
- Run relevant checks that already exist in the repo.
- Report actual command results.
- Produce a handoff note for the next agent.
