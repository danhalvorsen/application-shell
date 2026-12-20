# Lit 3 presentation and lifecycle

## Composition

Use the existing `createLitShell(application, document)` composition root.
Define module capabilities through `ILitModule<TContext>`, receiving the
explicit application context and per-registration controller host. Keep
business logic independent of Lit. Do not construct hidden application
services in element constructors or module render methods.

Each registration creates a fresh `ILitModuleView` and fresh host. Lit
automatically registers the returned view as a controller through the host;
do not register the same view again. Compose additional controllers explicitly
with `host.addController(controller)`. Never share controller instances or
reuse an attached HTMLElement across registrations.

Use `adaptElementModule` for existing native/custom elements and
`createElementShell` for the direct element-mounting compatibility boundary.
Respect ownership validation and the supplied document's realm. Keep
custom-element definition idempotent for its own constructor; reject conflicting
definitions. Do not register custom elements or access a global document at
module-import time.

## Reactive rendering

- Render declaratively with Lit's `html` templates and `css` styles.
  Bind properties and events using template bindings; never construct HTML
  strings from untrusted content or use unsafe HTML for convenience.
- Keep `render()` side-effect-free: no fetch, mutation, service creation,
  subscription, event registration or custom-element definition.
- Preserve per-module update isolation; use the owning host's
  `requestUpdate()` for controller-owned state. Do not rerender the entire
  shell in response to local module state.
- Use stable identities for keyed list rendering and retain existing mounted
  elements when unrelated modules change.
- Prefer native accessible elements, semantic markup, keyboard operation and
  appropriately labelled controls. Preserve Shadow DOM encapsulation unless
  a concrete integration requirement justifies otherwise.

## Connection-scoped resources

- Acquire listeners, observers, timers and subscriptions in connection hooks,
  not in the module factory or render method.
- Release resources in disconnection hooks. If overriding native lifecycle
  methods, honor the superclass lifecycle contract.
- Connection and disconnection must tolerate repeated calls and reconnection.
  Invalidate callbacks from previous connections before asynchronous disposal.
- A synchronous callback can disconnect during subscription. Ensure the
  returned handle is disposed if the connection is already obsolete.
- Report asynchronous disposal failures through an explicit error sink. Do
  not swallow errors or allow unhandled rejections. Keep the
  `StateController` error sink non-throwing as required by its contract.
- Treat state snapshots as immutable; preserve the reader interface and avoid
  redundant updates when a snapshot has not changed.

## Verification

Await the specific Lit host's `updateComplete` before asserting its rendered
state; also await child hosts independently. A parent update does not guarantee
descendant completion. Test connection, removal, reconnection, cleanup,
stale callbacks and update isolation as relevant. Use the repository's jsdom
tests for deterministic DOM behavior; use a real browser for capabilities
jsdom cannot represent, such as layout, rendering and performance.
