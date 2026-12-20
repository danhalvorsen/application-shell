# Architecture and design patterns

## Ownership and dependency direction

Preserve the following package responsibilities and direct workspace dependencies.
All package names use the `@som/` scope.

| Package | Owns | Allowed internal dependencies |
| --- | --- | --- |
| shell-abstract | Module, collection, shell, mounted-entry and presentation contracts | None |
| shell-lifecycle-abstract | Resource disposal and object-handle contracts | None |
| shell-state-abstract | State reader, store and path-reader contracts | shell-lifecycle-abstract |
| shell-default | Technology-independent registration and transactional publication | shell-abstract |
| shell-lit3 | Lit presentation, hosts, adapters and reactive state projection | shell-abstract, shell-default, shell-state-abstract, shell-lifecycle-abstract |

The Lit dependency belongs only in the browser adapter. The other libraries
must build without DOM types or browser APIs. Keep abstraction packages
contract-only; a dependency on another abstraction is allowed only when its
public contract requires it. Do not put concrete behavior in an abstraction
package or duplicate contracts in an implementation package.

Use package exports for cross-package imports. Use `workspace:*` dependencies
and matching TypeScript project references. No cross-package relative imports,
deep imports into another package's `src` or `dist`, circular references,
or imports from the former monorepo. Keep existing package names stable.

## SOLID and encapsulation

- **Single responsibility:** one coherent reason to change per component.
  Separate registration, rendering, state projection and resource ownership.
- **Open/closed:** introduce a new implementation of an existing extension
  contract; avoid feature-specific branches in the shell collection or host.
- **Liskov substitution:** any implementation must honor the same observable
  identity, ordering, failure and lifecycle guarantees as its contract.
- **Interface segregation:** define narrow, capability-oriented ports.
  Consumers of state should depend on `IStateReader`, not `IStateStore`,
  unless they must mutate application state.
- **Dependency inversion:** core code depends on contracts; concrete services
  are selected and assembled at the composition root.

Start with the smallest useful abstraction. Use explicit constructor injection
and typed factory arguments. Keep concrete classes module-private; export
only intentionally supported contracts, factories and public types. Preserve
generic parameters end-to-end. No `any`, unsafe casts, non-null assertions
used to bypass validation, or weakening of strict compiler settings.
Use type-only imports when an import has no runtime role and `.js` extensions
for relative ESM imports.

## Pattern selection

| Pattern | Apply when | Existing extension point |
| --- | --- | --- |
| Factory | Construct a fresh instance and compose dependencies | createDefaultShell, createLitShell, IModule.create |
| Strategy | Select interchangeable presentation or behavior | IShellPresentation |
| Adapter | Translate a foreign presentation into the expected contract | adaptElementModule |
| Observer | Subscribe to state changes with explicit cleanup | IStateReader.subscribe, StateController |
| Decorator | Add optional cross-cutting behavior without changing the decorated contract | Wrap an existing narrow interface |
| Composite | Coordinate multiple independent implementations as one capability | Introduce only when composition is actually required |

Use patterns only to solve a concrete variation or ownership problem. Do not
add a generic framework, inheritance hierarchy, service registry, event bus,
or separate mapper without a demonstrated requirement and maintainer approval.

## Core invariants

- Registration validates identity before activation; duplicate identifiers
  and already-owned presentation instances are rejected.
- Preserve insertion order, stable instance identity, and immutable ordered
  publication snapshots. Iteration must remain a registration snapshot.
- Publish before committing registry state; a failed activation or publication
  must not commit a registration or removal. Presentation publication is
  synchronous and atomic by contract.
- Reentrant registration is rejected. Unknown unregistration remains a no-op.
- One registration owns one fresh presentation. The registry owns registration
  snapshots, not application services or connection-scoped resources.

Change these invariants only through an approved design change and matching
regression tests. If code violates an invariant, report and fix the owning
component rather than compensating in unrelated packages.
