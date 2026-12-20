---
name: write-vitest-tests
description: Add, review or consolidate Vitest unit, type-contract, integration and regression tests using reusable typed fixtures and deterministic lifecycle cleanup in the SOM shell.
---

# Write fixture-based tests

Read [testing policy](../../policies/testing.md) and the affected package's
public contracts and existing test files.

1. Establish the expected observable behavior and failure conditions. For a
   reported defect, reproduce it with a focused regression test when feasible.
2. Reuse an existing fixture; otherwise create a fresh typed fixture factory.
   Keep single-file helpers local and extract multi-file reuse to
   `test/fixtures/<capability>.fixture.ts`. Never share mutable fixture state.
3. Arrange the subject through its public API, using explicit dependencies.
   Choose a small fake or mock only at a relevant boundary. Keep scenario
   configuration and test assertions visible.
4. Use parameterized test cases for input variations. Cover normal behavior,
   boundaries, and affected failure invariants, including rollback or
   lifecycle cleanup where applicable.
5. Use `expectTypeOf` for important generic contract relationships. Select
   jsdom only for DOM-specific tests. Await actual asynchronous completion;
   never use arbitrary delays.
6. Ensure teardown removes DOM elements, releases resources and restores
   mocks or timers. Check that tests pass in isolation and with the full suite.
7. Run `pnpm test` from the root. Do not weaken assertions, skip failing tests
   or alter production behavior solely to satisfy a test. Report failures.
