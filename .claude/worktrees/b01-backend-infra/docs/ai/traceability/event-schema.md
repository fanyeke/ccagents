# Hook Event Trace Schema

`trace_event.py` appends JSONL records to `.claude/trace/events.jsonl`.

Typical fields:
- `ts` — UTC timestamp
- `event` — Claude Code hook event name
- `session_id`
- `agent_type`
- `agent_id`
- `tool_name`
- `tool_use_id`
- `cwd`
- `file_path` for relevant write/edit events
- `command_preview` for Bash events, truncated
- `notification_type`
- `last_assistant_preview` for subagent stop events, truncated

`guard_path_policy.py` appends role-write violations to:
- `.claude/trace/policy-violations.jsonl`

The tracer intentionally avoids storing full user prompts or full transcripts by default.
