# Vitest and DRY fixtures

## Rules

Use Vitest for every workspace regression test. Tests are part of the design
contract, not a mechanism for merely increasing coverage. Each changed
behavior needs a meaningful assertion. Never remove, skip, quarantine, or
weaken tests to hide a regression.

Keep tests in the owning package under `test/**/*.test.ts`. Import the public
package API and import Vitest functions explicitly. Use the default Node
environment for contracts and core code; select jsdom with
`// @vitest-environment jsdom` for DOM-dependent test files.

Type-check public generic signatures using `expectTypeOf`; the root test
command also runs TypeScript type-checking. Keep compile-time checks separate
from runtime assertions. Test observable results rather than private fields
or exact internal call sequences, except where interaction order is itself
part of the contract.

## Fixture ownership and reuse

- Give each test a fresh fixture. A fixture is a factory that builds its
  subject, explicit dependencies, and useful test doubles.
- Start with a local typed fixture function when only one test file uses it.
  Extract repeated setup used by multiple files into
  `test/fixtures/<capability>.fixture.ts` in the owning package.
- Use typed factory parameters for meaningful variation. Keep defaults valid
  and deterministic; keep per-case invalid inputs explicit.
- Prefer real simple implementations or small typed fakes. Use `vi.fn` and
  spies at dependency boundaries to observe calls or inject failures.
- Keep fixture helpers free of unrelated assertions and hidden test actions.
  The test should expose its arrange, act and assert phases.
- Use `it.each` for equivalent behaviors across multiple inputs; do not
  duplicate complete test bodies. Use `test.extend` only where scoped
  setup/teardown improves reuse and clarity.
- Do not share mutable singleton fixtures, DOM elements, controllers, mocks
  or subscriptions across tests. Reset mocks and clean up DOM and resources.
- Do not introduce a production dependency on test-only utilities, nor import
  another package's internal test fixtures. If true cross-package fixture
  reuse becomes necessary, propose an explicit test-only workspace package.

Example of a fresh typed fixture using current public contracts:

```typescript
import type { IModule, IMountedModule } from '@danhalvorsen/shell-abstract';
import { createDefaultShell } from '@danhalvorsen/shell-default';
import { vi } from 'vitest';

type Mount = { readonly label: string };
type Module = IModule<string, Mount>;

export function createShellFixture(context = 'application') {
    const activate = vi.fn((module: Module) => module.create(context));
    const publish = vi.fn((_entries: readonly IMountedModule<Mount>[]) => {});
    const shell = createDefaultShell({ activate, publish });
    return { shell, activate, publish };
}
```

Create the fixture inside each test. Keep the test's assertions in the test
case itself, rather than in the fixture.

## Regression expectations

For affected capabilities, cover normal behavior, invalid inputs, duplicate
identity, order, rollback, reentrancy, fresh instance ownership, lifecycle
cleanup, repeated/reconnected state subscription and stale callbacks.
For errors, verify both the reported failure and unchanged or recovered
observable state. Do not require every test to check every invariant.

Never use arbitrary sleeps or network dependencies. Use controlled promises,
explicit lifecycle operations and fake timers when appropriate; restore real
timers. Await Lit rendering on the actual host under test. Always remove test
elements and release resources in teardown.

## Gate

Run `pnpm test` at the repository root. This includes a workspace build,
test type-check and Vitest execution. When debugging, a narrower Vitest
selection may be used after a build, but it does not replace the full gate.
Report actual test counts and failures; note any real-browser coverage gaps.
