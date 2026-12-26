# SOM application shell

Standalone pnpm workspace for composing modular web applications. The shell
owns module registration and presentation, not application services or state.
Modules receive an explicit application context from the composition root.

## Packages

| Package | Responsibility | Dependencies |
| --- | --- | --- |
| `@danhalvorsen/shell-abstract` | Technology-independent shell contracts | None |
| `@danhalvorsen/shell-lifecycle-abstract` | Resource and object-handle contracts | None |
| `@danhalvorsen/shell-state-abstract` | State reading, subscription and store contracts | shell-lifecycle-abstract |
| `@danhalvorsen/shell-default` | Registration, identity, order and transactional publication | shell-abstract |
| `@danhalvorsen/shell-lit3` | Lit rendering, module lifecycle and state controller | shell-abstract, shell-default, shell-state-abstract, shell-lifecycle-abstract, Lit 3 |

The former SOM state and lifecycle contracts are copied into this workspace
without changes to their interfaces. The shell-owned package names match their
folders, so they do not collide with packages in the original repository.
Consumers should adjust imports to the new package names when using these
contracts directly. No dependency on the old repository remains.

## Development

Use Node.js 22.13+ (Node 24 recommended) and pnpm 11.25.0. From the repository root:

```powershell
pnpm install --frozen-lockfile
pnpm build
pnpm test
pnpm pack:all
```

`pnpm test` builds the workspace, type-checks the tests and runs Vitest.
DOM integration tests use jsdom; other tests run in Node.js.
`pnpm clean` removes TypeScript output; `pnpm test:watch` runs Vitest interactively.

Workspace versions are linked via `workspace:*` during development. Packing
rewrites them into ordinary exact version requirements for registry consumers.

## Application integration

Use `createDefaultShell(presentation)` for a technology-independent
composition root or `createLitShell(application, document)` for Lit.
See [packages/shell-lit3/README.md](packages/shell-lit3/README.md) for module composition and
lifecycle details. Import the public package names, not internal files.

## Publish to your local npm registry

The workspace root is private. All five libraries are publishable at version
0.1.0; confirm version availability (npm registries normally do not permit
overwriting a published version). Each package uses the copied configuration's
`https://localhost:4873/` as its publish registry. Adjust all five manifests
if your local registry URL changes.

Configure the registry for the `@som` scope in your user npm configuration:

```powershell
$registry = 'https://localhost:4873/'
npm config set "@som:registry" $registry --location=user
npm login --scope=@som --registry=$registry
pnpm pack:all
```

Skip login if the registry does not require it. Keep credentials outside the
repository and trust the registry's certificate via your normal CA configuration.

Review the five tarballs in `artifacts/`, then publish in dependency order:

```powershell
npm publish .\artifacts\som-shell-abstract-0.1.0.tgz --registry=$registry
npm publish .\artifacts\som-shell-lifecycle-abstract-0.1.0.tgz --registry=$registry
npm publish .\artifacts\som-shell-state-abstract-0.1.0.tgz --registry=$registry
npm publish .\artifacts\som-shell-default-0.1.0.tgz --registry=$registry
npm publish .\artifacts\som-shell-lit3-0.1.0.tgz --registry=$registry
```

Verify package visibility from the same registry:

```powershell
npm view @danhalvorsen/shell-lit3@0.1.0 --registry=$registry
pnpm add @danhalvorsen/shell-lit3@0.1.0
```

Run the last command from a separate consuming application. Its registry must
resolve the public Lit dependency (directly or through an upstream proxy).
No publishing occurs during install, build, test or pack.
