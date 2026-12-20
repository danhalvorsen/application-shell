---
name: design-feature
description: Design or extend SOM application-shell features, contracts, packages or behavior while preserving SOLID, OOP, package ownership, explicit composition and compatibility.
---

# Design a shell feature

Read [architecture](../../policies/architecture.md) and
[development](../../policies/development.md).

1. Inspect the owning package's source, public exports, manifest, references
   and regression tests. Locate existing contracts and extension points.
2. Describe the requested behavior, inputs, outputs, ownership and error
   semantics. Identify the impacted core invariants.
3. Choose the smallest extension. Reuse an interface or compose a strategy,
   adapter, controller or decorator when it solves the required variation.
   Do not duplicate an existing contract or introduce a pattern for its own sake.
4. Describe the dependency direction and where composition occurs. Keep
   concrete implementation types internal and generic information intact.
5. Ask for approval before significant API or package changes, new dependencies
   or major architecture changes. For design-only requests, stop after the
   proposal; do not modify implementation.
6. For authorized implementation, add typed contracts first when necessary,
   then implement the owning behavior, wire it in the composition root and
   add regression tests using the testing skill.
7. Verify `pnpm test` and package artifacts if public exports or dependencies
   changed. Report the actual results and open design decisions.
