# Hooks and Skills Design

## Skills: reusable capability packs

Skills in this scaffold encode reusable working methods, not one-off project answers.

Examples:
- dialogue-driven PRD clarification
- architecture decision dialogue
- delivery decomposition
- independent test design
- verification before completion

## Hooks: deterministic process instrumentation

Hooks are used for two purposes:
1. **Traceability** — record selected lifecycle and tool-use metadata into `.claude/trace/events.jsonl`.
2. **Guardrails** — detect or deny role-inconsistent writes through `.claude/hooks/guard_path_policy.py`.

The default path policy uses `audit` mode because the application folder layout is not yet known. After you adapt the patterns, switch the policy to `enforce`.

## Why not over-automate immediately

The upper stages of the workflow — requirements, architecture, and delivery slicing — are intentionally human-dialogue stages. Hooks and skills should make those stages more repeatable, not remove the human from decisions.

## MCP roadmap

MCP is intentionally not preconfigured here. Add it once your project needs stable integration with external systems such as:
- GitHub issues / pull requests
- Linear or Jira tickets
- Figma or design specs
- observability tools
- read-only database inspection

See `docs/ai/mcp-roadmap.md`.
