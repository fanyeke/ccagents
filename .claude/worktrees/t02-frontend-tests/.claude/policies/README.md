# Path Policy

`path-policy.json` is consumed by `.claude/hooks/guard_path_policy.py`.

## Why it exists

The prompt layer tells agents what they should do. The hook layer records or blocks obviously out-of-role writes so you can later inspect whether the workflow is actually being followed.

## Modes

- `audit` — default. Violations are recorded in `.claude/trace/policy-violations.jsonl`, but the tool call is not denied.
- `enforce` — violations are denied through a `PreToolUse` hook decision.

Because this project starts without an application-specific folder layout, the default is intentionally `audit`. Once you know your code structure, refine the globs and switch to `enforce`.

## Typical first customization

- Backend project: add exact implementation directories such as `server/**`, `api/**`, or `services/**`.
- Frontend project: add exact UI directories such as `frontend/**`, `web/**`, or `src/components/**`.
- Test project: add your real test layout and remove globs that are too broad.
