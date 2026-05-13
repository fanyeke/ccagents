---
name: delivery-decomposition
description: Decomposes approved requirements and architecture into safe parallel work packages with dependencies, write boundaries, worktree recommendations, and merge order.
user-invocable: true
disable-model-invocation: false
---

# Delivery Decomposition

A work package is valid only if it is:
- self-contained enough to execute
- small enough to review
- clear about dependencies
- explicit about allowed and forbidden write scope
- testable or reviewable
- mergeable without requiring hidden decisions

## Required decomposition output
For each task, define:
- Task ID
- Goal
- Inputs and frozen references
- Dependencies
- Parallelizable: yes/no
- Recommended agent
- Suggested worktree/branch
- Allowed write scope
- Forbidden write scope
- Evidence required before completion
- Merge priority

## Important rule
If two tasks are likely to modify the same contract, same central file, or same schema path, prefer sequencing or extract a prior contract task.
