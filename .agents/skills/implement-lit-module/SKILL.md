---
name: implement-lit-module
description: Implement or review Lit 3 module views, custom-element adapters, ReactiveControllers, state projection and browser lifecycle in the SOM application shell.
---

# Implement a Lit 3 module

Read [Lit 3 policy](../../policies/lit3.md),
[architecture](../../policies/architecture.md) and
`packages/shell-lit3/README.md` from the repository root.

1. Inspect `ILitModule`, `ILitModuleView`, `ILitModuleContext` and existing
   controller implementations. Determine whether a native Lit view or an
   adapted existing element is appropriate.
2. Define the narrow application capabilities that the module receives.
   Implement non-rendering behavior outside the presentation.
3. Return one fresh view per module registration. Compose additional
   controllers using the supplied host; do not double-register the view.
4. Keep templates declarative and side-effect-free. Use Lit property/event
   bindings, scoped styles and accessible controls. Request updates from
   the owning host only.
5. Acquire connection resources in lifecycle hooks. Dispose on disconnection,
   guard stale callbacks and handle synchronous and asynchronous failures.
6. Assemble the module through `createLitShell` and the existing public
   registration API; do not introduce a second shell implementation.
7. Write jsdom tests using fresh fixtures. Assert DOM behavior after the
   appropriate host updates, mount identity, connection/disconnection and
   update isolation. Add real-browser verification when required.
8. Run `pnpm test`; report browser behavior that was not verified.
