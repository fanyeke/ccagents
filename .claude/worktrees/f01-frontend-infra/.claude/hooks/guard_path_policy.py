#!/usr/bin/env python3
"""Audit or deny out-of-role file writes for Claude Code agents.

Input: Claude Code hook JSON on stdin for PreToolUse(Write|Edit).
Output: empty for allow/audit; JSON deny decision for enforce mode violations.
"""
from __future__ import annotations

import fnmatch
import json
import sys
from datetime import datetime, timezone
from pathlib import Path
from typing import Any, Dict, Iterable, Tuple

ROOT = Path.cwd()
POLICY_FILE = ROOT / ".claude" / "policies" / "path-policy.json"
TRACE_DIR = ROOT / ".claude" / "trace"
VIOLATION_FILE = TRACE_DIR / "policy-violations.jsonl"


def safe_load_json(path: Path) -> Dict[str, Any]:
    try:
        data = json.loads(path.read_text(encoding="utf-8"))
        return data if isinstance(data, dict) else {}
    except Exception:
        return {}


def safe_input() -> Dict[str, Any]:
    raw = sys.stdin.read()
    if not raw.strip():
        return {}
    try:
        data = json.loads(raw)
        return data if isinstance(data, dict) else {}
    except json.JSONDecodeError:
        return {}


def candidate_path(tool_input: Dict[str, Any]) -> str | None:
    for key in ("file_path", "path", "new_path", "target_path"):
        value = tool_input.get(key)
        if isinstance(value, str) and value.strip():
            return value
    return None


def normalize_repo_path(raw_path: str | None, cwd: str | None) -> str | None:
    if not raw_path:
        return None
    value = Path(raw_path)
    if value.is_absolute():
        base = Path(cwd) if cwd else ROOT
        try:
            value = value.resolve().relative_to(base.resolve())
        except Exception:
            return value.as_posix().lstrip("/")
    return value.as_posix().lstrip("./")


def matches_any(path: str, patterns: Iterable[str]) -> Tuple[bool, str | None]:
    for pattern in patterns:
        if fnmatch.fnmatch(path, pattern):
            return True, pattern
    return False, None


def append_violation(record: Dict[str, Any]) -> None:
    TRACE_DIR.mkdir(parents=True, exist_ok=True)
    with VIOLATION_FILE.open("a", encoding="utf-8") as fh:
        fh.write(json.dumps(record, ensure_ascii=False) + "\n")


def deny(reason: str) -> None:
    payload = {
        "hookSpecificOutput": {
            "hookEventName": "PreToolUse",
            "permissionDecision": "deny",
            "permissionDecisionReason": reason,
        }
    }
    print(json.dumps(payload, ensure_ascii=False))


def main() -> int:
    data = safe_input()
    policy = safe_load_json(POLICY_FILE)
    mode = str(policy.get("mode", "audit")).lower()
    rules = policy.get("rules") if isinstance(policy.get("rules"), dict) else {}

    agent = data.get("agent_type")
    tool_name = data.get("tool_name")
    tool_input = data.get("tool_input") if isinstance(data.get("tool_input"), dict) else {}
    path = normalize_repo_path(candidate_path(tool_input), data.get("cwd"))

    if tool_name not in {"Write", "Edit"} or not agent or not path:
        return 0

    rule = rules.get(agent) if isinstance(rules.get(agent), dict) else None
    if not rule:
        return 0

    denied, matched_pattern = matches_any(path, rule.get("deny_write_globs", []))
    if not denied:
        return 0

    reason = str(rule.get("reason") or f"Path policy violation for {agent}: {path}")
    record = {
        "ts": datetime.now(timezone.utc).isoformat(),
        "mode": mode,
        "agent_type": agent,
        "tool_name": tool_name,
        "path": path,
        "matched_pattern": matched_pattern,
        "reason": reason,
        "session_id": data.get("session_id"),
    }
    append_violation(record)

    if mode == "enforce":
        deny(f"{reason} Matched policy: {matched_pattern}. Target path: {path}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
