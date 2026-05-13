# Testing Method

## Philosophy

This scaffold intentionally separates developers from test authors.

- Developer agents implement against frozen specs and contracts.
- Test agents derive expected behavior from requirements, acceptance criteria, API/data contracts, and delivery plans.
- Test agents may inspect code later for integration wiring or diagnosis, but not to redefine expected behavior.

## Recommended verification stack

Use the layers that fit the repository:

1. **Static checks**
   - lint
   - typecheck
   - formatting checks

2. **Unit tests**
   - domain logic
   - pure functions
   - validation logic

3. **Integration / contract tests**
   - service-to-service interaction
   - repository/data layer behavior
   - API request/response contracts

4. **E2E tests**
   - highest-value user flows
   - critical happy path plus important failure path

5. **Coverage signal**
   - track coverage when tooling exists
   - interpret coverage as a signal, not a substitute for scenario quality

## Merge recommendation rule

A merge recommendation should include:
- which checks ran
- whether they passed
- what failed or could not run
- coverage signal if available
- whether acceptance criteria are covered by tests or other evidence

## Minimum feature report structure

The test agent should return:
- `TEST-*` IDs and mapped requirements or acceptance criteria
- test files written
- commands run
- pass/fail results
- uncovered risk areas
- suspected owner for each blocker
