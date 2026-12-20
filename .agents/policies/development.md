# Development and release workflow

## Before implementation

1. Inspect the current working tree and relevant AGENTS.md files. Read the
   source, public exports, manifest, project references and existing tests.
2. Identify which package owns the requested behavior. Search for existing
   interfaces, strategies, adapters, controllers and fixtures before adding
   a type or package.
3. State the intended scope, expected behavior and regression strategy.
   Ask before moving or renaming packages, changing public API semantics,
   adding dependencies, or choosing a materially different architecture.
4. Preserve the user's uncommitted work. Do not remove unrelated code or
   reorganize working features merely to match a cosmetic preference.
   Report gaps and misplaced implementations explicitly.

## Implementation

Use the root package manager and scripts. Respect the pinned Node/pnpm
requirements, lockfile and workspace layout. Use pnpm, not npm or yarn for
workspace installation. Public distribution is ESM with declarations.
Keep dependencies explicit in the owning package, not accidentally resolved
through root node_modules. Update project references with dependency changes.

Use clear names and small cohesive files. Prefer comments explaining
non-obvious invariants or constraints over comments restating implementation.
Do not add stubs, placeholders, dead code, speculative abstractions or
unrequested framework layers. Document public API changes and usage.

## Verification and delivery

```powershell
pnpm install --frozen-lockfile
pnpm test
git diff --check
```

Validate from a clean build when changing build configuration or package
boundaries. If dependencies intentionally changed, update the lockfile using
pnpm, then verify installation with the frozen lockfile.

For package-related changes, run `pnpm pack:all`. Inspect all five tarballs for:
compiled JavaScript, public declarations and matching exports; no tests,
temporary files, secrets or build caches; internal dependencies rewritten to
ordinary registry versions. Verify external consumption for changed public APIs.
The workspace root remains private; preserve the configured local registry.

Report changed files, checks and results, unresolved issues, and decisions
made without explicit instructions. If returning a patch, validate it with
`git apply --check` against the intended baseline and keep it scoped.

Do not commit, push, tag, publish or rewrite history unless the maintainer
explicitly requests it. Keep credentials out of source control. Never bypass
TLS validation to reach a local registry. Publishing is a separate reviewed
operation, in dependency order, and only to the configured private registry.
