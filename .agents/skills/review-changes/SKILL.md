---
name: review-changes
description: Review SOM shell changes for misplaced or missing code, SOLID and dependency-boundary violations, Lit lifecycle correctness, fixture-based test quality and publishable package integrity.
---

# Review changes

Read the root `AGENTS.md` and relevant policies.

1. Review the working tree and diff, then read full affected files and their
   callers. Do not infer behavior from filenames alone.
2. Compare implementation ownership, exports, manifests and TypeScript
   references against the package dependency policy. Identify duplicate,
   misplaced, missing or obsolete abstractions and implementations.
3. Examine public API compatibility, generic type preservation, dependency
   injection, visibility, failure semantics and transaction invariants.
4. For Lit changes, inspect host ownership, element registration, update
   isolation, rendering purity, acquisition, disconnection and async cleanup.
5. Inspect tests for meaningful assertions, typed fixture reuse, isolation,
   failure coverage and cleanup. Identify missing regressions instead of
   relying only on a green test count.
6. Run the feasible quality gates: `pnpm test`, `git diff --check`, plus
   `pnpm pack:all` for changed packaging. Report commands not run.
7. Report findings by severity with file paths, concrete failure or impact,
   and a recommended fix. Distinguish proven defects from design suggestions.
   A review-only request does not authorize changing files.
