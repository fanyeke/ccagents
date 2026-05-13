---
name: acceptance-criteria-authoring
description: Converts clarified product decisions into testable acceptance criteria using observable outcomes, edge cases, and Given-When-Then examples.
user-invocable: true
disable-model-invocation: false
---

# Acceptance Criteria Authoring

When writing acceptance criteria:
- Give each criterion a stable ID such as `AC-001`.
- Prefer observable outcomes over vague quality words.
- Use `Given / When / Then` when it clarifies behavior.
- Include negative and boundary cases when they materially affect delivery.
- State whether the criterion belongs in unit, integration, E2E, or manual review.
- If a criterion cannot be tested, explain why and propose how to make it testable.
