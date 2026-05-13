#!/usr/bin/env python3
"""Minimal Claude Code hook event tracer.

This script is intentionally conservative: it records enough metadata for process
review without persisting full prompts or full assistant transcripts.
"""
from __future__ import annotations

import json
import sys
from datetime import datetime, timezone
from pathlib import Path
from typing import Any, Dict

ROOT = Path.cwd()
TRACE_DIR = ROOT / ".claude" / "trace"
TRACE_FILE = TRACE_DIR / "events.jsonl"


def _truncate(value: Any, limit: int = 240) -> str | None:
    if value is None:
        return None
    text = str(value).replace("\n", " ").strip()
    if not text:
        return None
    return text[:limit] + ("…" if len(text) > limit else "")


def _safe_read_input() -> Dict[str, Any]:
    raw = sys.stdin.read()
    if not raw.strip():
        return {}
    try:
        data = json.loads(raw)
        return data if isinstance(data, dict) else {"raw_type": type(data).__name__}
    except json.JSONDecodeError:
        return {"parse_error": True, "raw_preview": _truncate(raw, 160)}


def _candidate_path(tool_input: Dict[str, Any]) -> str | None:
    for key in ("file_path", "path", "new_path", "target_path"):
        value = tool_input.get(key)
        if isinstance(value, str) and value.strip():
            return value
    return None


def build_event(data: Dict[str, Any]) -> Dict[str, Any]:
    tool_input = data.get("tool_input") if isinstance(data.get("tool_input"), dict) else {}
    event = {
        "ts": datetime.now(timezone.utc).isoformat(),
        "event": data.get("hook_event_name", "Unknown"),
        "session_id": data.get("session_id"),
        "agent_type": data.get("agent_type"),
        "agent_id": data.get("agent_id"),
        "tool_name": data.get("tool_name"),
        "tool_use_id": data.get("tool_use_id"),
        "cwd": data.get("cwd"),
        "permission_mode": data.get("permission_mode"),
        "notification_type": data.get("notification_type"),
        "task_id": data.get("task_id"),
        "file_path": _candidate_path(tool_input),
        "command_preview": _truncate(tool_input.get("command"), 200),
        "last_assistant_preview": _truncate(data.get("last_assistant_message"), 220),
        "parse_error": data.get("parse_error", False),
    }
    return {k: v for k, v in event.items() if v is not None and v != ""}


def main() -> int:
    data = _safe_read_input()
    TRACE_DIR.mkdir(parents=True, exist_ok=True)
    with TRACE_FILE.open("a", encoding="utf-8") as fh:
        fh.write(json.dumps(build_event(data), ensure_ascii=False) + "\n")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
