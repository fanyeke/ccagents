---
name: dialogue-prd
description: Conducts a human-led requirement clarification conversation and converts confirmed decisions into a testable PRD only after the human asks to finalize.
user-invocable: true
disable-model-invocation: false
---

# Dialogue PRD Skill

Use this when clarifying a new product idea or change request.

## Conversation loop
1. Ask the human to explain the problem, desired outcome, and affected users.
2. Ask at most 3 questions per turn.
3. Prefer questions that alter scope, acceptance criteria, business rules, privacy/security posture, or failure handling.
4. Keep a running ledger:
   - Confirmed
   - Assumptions
   - Open questions
5. Offer recommendations with trade-offs when helpful, but do not decide for the human.

## Freeze rule
Only create a durable PRD when the human explicitly requests finalization.
Use `docs/ai/templates/prd-template.md`.

## AI-friendly PRD characteristics
- Every material requirement can be tested or checked.
- Non-goals are explicit.
- Ambiguous adjectives are rewritten into observable behavior.
- Open questions are not silently resolved.
- Acceptance criteria are concrete enough to feed Spec Kit.
