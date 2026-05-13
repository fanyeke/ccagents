---
name: merge-readiness-planning
description: Produces merge-order recommendations, conflict risk notes, regression checklist, and post-merge verification expectations.
user-invocable: true
disable-model-invocation: false
---

# Merge Readiness Planning

A merge plan should answer:
1. What must land first?
2. What can merge independently?
3. What branches are most likely to conflict?
4. What regression checks are mandatory after integration?
5. What is the rollback or revert surface if something fails?

Output should distinguish:
- Textual merge conflict risk
- Semantic conflict risk
- Test-gap risk
- Release risk
