# Application shell — development instructions

Apply these instructions to every change in this repository. Preserve the
standalone, five-package pnpm workspace and its existing public contracts.
Production code and tests must be correct, deterministic and maintainable.

## Read before changing code

- [Architecture and design patterns](.agents/policies/architecture.md)
- [Lit 3 presentation and lifecycle](.agents/policies/lit3.md) — for browser-facing work.
- [Vitest and fixtures](.agents/policies/testing.md) — for every behavior change.
- [Development and release workflow](.agents/policies/development.md)

Use the relevant repository skill as a task procedure:

| Task | Skill |
| --- | --- |
| Design or change a feature, package or contract | [.agents/skills/design-feature/SKILL.md](.agents/skills/design-feature/SKILL.md) |
| Implement Lit 3 modules, hosts or controllers | [.agents/skills/implement-lit-module/SKILL.md](.agents/skills/implement-lit-module/SKILL.md) |
| Add or refactor Vitest regression tests and fixtures | [.agents/skills/write-vitest-tests/SKILL.md](.agents/skills/write-vitest-tests/SKILL.md) |
| Review an implementation or prepare delivery | [.agents/skills/review-changes/SKILL.md](.agents/skills/review-changes/SKILL.md) |

Read these files explicitly if the development tool does not discover
repository skills automatically. They are project-local instructions, not
globally installed skills.

## Non-negotiable rules

- Design interface-first, using SOLID, DRY and composition over inheritance.
- Reuse existing contracts and implementations before introducing alternatives.
- Keep dependency direction explicit; inject dependencies through constructors
  or composition-root factories. No service locator or hidden global state.
- Keep implementation types private to their modules unless public consumers
  need them. Preserve strict TypeScript and the ESM package boundaries.
- Extend with new strategies, adapters, controllers or decorators instead of
  growing central dispatch logic. Do not introduce patterns without a need.
- Write tests against observable contracts and public behavior. Use fresh,
  reusable typed fixtures; no shared mutable test state.
- Never delete existing functionality, weaken tests or suppress compiler
  errors just to make a change pass. Report missing or misplaced code.
- Confirm significant contract changes, dependency additions, package moves
  and architectural decisions with the maintainer before implementing them.
- Do not publish, push, commit, change versions or perform destructive Git
  operations unless explicitly requested.

## Quality gate

From the repository root, use the pinned workspace toolchain:

```powershell
pnpm install --frozen-lockfile
pnpm test
```

The test command builds every package, type-checks tests and runs Vitest.
For changes to packaging, exports or dependencies, also run `pnpm pack:all`
and inspect the tarballs. Report actual checks, failures and unverified
assumptions. Do not claim a passing build or test without running it.
