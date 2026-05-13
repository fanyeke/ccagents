<!-- SPECKIT START -->
For additional context about technologies to be used, project structure,
shell commands, and other important information, read the current plan.
<!-- SPECKIT END -->

# AI-First SDLC Scaffold

This repository uses a human-orchestrated, spec-governed multi-agent workflow.

## Non-negotiable operating rules

1. **Human-led dialogue before design freeze**
   - `requirement-clarifier`, `system-architect`, and `delivery-lead` are conversational agents.
   - They must not jump to a one-shot final answer when material decisions remain unresolved.
   - They maintain three buckets during dialogue: **confirmed**, **assumed**, **open questions**.
   - They only write/freeze durable documents after the human explicitly asks to freeze, export, or finalize.

2. **Spec-driven implementation**
   - Implementation agents work from the active Spec Kit feature documents under `specs/<feature>/`.
   - They should follow the feature `spec.md`, `plan.md`, and `tasks.md` rather than inventing scope.
   - If implementation conflicts with spec, they stop and report the conflict instead of silently choosing.

3. **Development and testing are separated**
   - Developer agents should not author or optimize against tests.
   - Test agents derive expected behavior from requirements, architecture, API contracts, and acceptance criteria first.
   - Test agents may inspect implementation later only for integration wiring or failure diagnosis, not to decide expected behavior.

4. **Traceability over improvisation**
   - Use stable IDs where possible: `REQ-*`, `ADR-*`, `SPEC-*`, `TASK-*`, `TEST-*`, `PR-*`.
   - Link requirements → design → tasks → implementation → tests → merge reports.
   - Hooks write operational traces into `.claude/trace/` for later process review.

5. **Quality gates**
   - No merge recommendation without evidence: spec alignment, test status, coverage signal where available, and integration risk review.
   - If a repository has no real test command yet, the agent must state that explicitly and recommend how to establish one.

## Useful project paths

- `.claude/agents/` — role definitions
- `.claude/skills/` — reusable workflows and checklists
- `.claude/hooks/` — deterministic logging and guardrails
- `.claude/policies/` — hook policies, currently audit-first by default
- `docs/ai/` — operating model, templates, traceability docs, outputs
- `specs/` — Spec Kit feature specifications generated during development

## Preferred stage order

1. Requirement dialogue
2. Architecture dialogue
3. Delivery decomposition dialogue
4. Spec Kit feature refinement
5. Worktree-based execution
6. Independent test authoring and execution
7. Integration review and merge decision
