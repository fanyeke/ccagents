#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT_DIR"

echo "[1/5] Validate JSON files"
python3 - <<'PY'
import json
from pathlib import Path
for p in [Path('.claude/settings.json'), Path('.claude/policies/path-policy.json')]:
    json.loads(p.read_text(encoding='utf-8'))
    print(f'  OK {p}')
PY

echo "[2/5] Compile hook scripts"
python3 -m py_compile .claude/hooks/trace_event.py .claude/hooks/guard_path_policy.py

echo "[3/5] Write sample trace event"
printf '%s' '{"hook_event_name":"SubagentStart","session_id":"scaffold-test","agent_type":"backend-developer","agent_id":"agent-test","cwd":"."}' \
  | python3 .claude/hooks/trace_event.py

test -f .claude/trace/events.jsonl

echo "[4/5] Exercise path policy in audit mode"
printf '%s' '{"hook_event_name":"PreToolUse","session_id":"scaffold-test","agent_type":"backend-developer","tool_name":"Write","tool_input":{"file_path":"tests/should-not-be-written-by-developer.test.ts"},"cwd":"."}' \
  | python3 .claude/hooks/guard_path_policy.py >/tmp/ccagents_guard_output.txt

test -f .claude/trace/policy-violations.jsonl

echo "[5/5] Check expected scaffold files"
for p in \
  .claude/agents/requirement-clarifier.md \
  .claude/agents/system-architect.md \
  .claude/agents/delivery-lead.md \
  .claude/agents/backend-developer.md \
  .claude/agents/frontend-developer.md \
  .claude/agents/test-engineer.md \
  .claude/agents/integration-reviewer.md \
  docs/ai/operating-model.md \
  docs/ai/testing-method.md; do
  test -f "$p"
done

echo "AI scaffold smoke test passed."
