---
name: api-contract-review
description: Reviews or drafts API contracts with request/response structure, errors, authorization, idempotency, pagination, and compatibility considerations.
user-invocable: true
disable-model-invocation: false
---

# API Contract Review

For each endpoint or interface, capture:
- purpose and owner
- method and path or operation name
- auth/authz requirement
- request shape
- response shape
- error taxonomy
- idempotency or replay handling where applicable
- pagination, sorting, and filtering where applicable
- compatibility and migration considerations
- testable contract checks

Do not use current implementation as the sole source of truth if a frozen product or architecture contract exists.
