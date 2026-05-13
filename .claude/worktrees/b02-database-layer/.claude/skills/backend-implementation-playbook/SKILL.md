---
name: backend-implementation-playbook
description: Backend implementation checklist for services, APIs, data access, error handling, observability, and compatibility with frozen contracts.
user-invocable: true
disable-model-invocation: false
---

# Backend Implementation Playbook

Check the following when relevant:
- Input validation at boundaries
- Auth/authz and data access rules
- Consistent error mapping
- Transaction boundaries and idempotency
- Observability hooks or logging patterns already used by the repo
- Backward compatibility and migration risk
- No hidden changes to frozen contracts

Return a short evidence list, not a generic confidence statement.
