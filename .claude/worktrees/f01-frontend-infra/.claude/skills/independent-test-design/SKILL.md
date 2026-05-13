---
name: independent-test-design
description: Designs test coverage from requirements and contracts first, then authors unit/integration/E2E tests without treating implementation as expected behavior.
user-invocable: true
disable-model-invocation: false
---

# Independent Test Design

## Inputs
Prefer, in order:
1. PRD or change brief
2. Architecture/API/data contracts
3. Spec Kit `spec.md`, `plan.md`, `tasks.md`
4. Delivery plan and merge plan

## Process
- Map requirements and acceptance criteria to test scenarios.
- Separate unit, integration, E2E, and manual review needs.
- Include negative cases and edge cases.
- Draft expected behavior before reading code for implementation-specific details.
- If code diverges from spec, report the divergence; do not rewrite expectations silently.

## Output
- Test plan or updated test strategy
- Test IDs mapped to requirement IDs where practical
- Executed commands and results when running tests
