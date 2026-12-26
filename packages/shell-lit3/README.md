# Reusable Lit 3 shell

The dependency-free `@danhalvorsen/shell-abstract` package defines module, collection and shell
contracts. `@danhalvorsen/shell-default` implements identity, registration order, iteration and
transactional publication without DOM or Lit. `@danhalvorsen/shell-lit3` supplies the browser
presentation.

## Authoring a module

Implement `ILitModule<TContext>`. The factory receives the explicit application
context and a per-registration `ReactiveControllerHost`. Return a new
`ILitModuleView` whose `render()` produces a Lit template; optional native
`ReactiveController` lifecycle methods are invoked by Lit. The host registers
the returned view automatically; do not register that same view twice.

A module can compose other controller instances with `host.addController(controller)`.
Keep each controller private to its host. `StateController<TState>` reads and
subscribes to the existing SOM `IStateReader`, requests an update on changed
snapshots, and unsubscribes on disconnection. Supply an explicit error sink for
subscription/cleanup errors. Never acquire connection-scoped resources in a
factory; use controller connection hooks and release them on disconnection.
Lit hooks are synchronous, so asynchronous resource disposal must guard stale
callbacks; `StateController` does so and reports rejected disposal.

The shell composition root calls `createLitShell(context, document)`, registers
modules through `shell.modules.register(module)`, then appends `shell.element`.
Each registration owns one host; unregistration schedules removal in the
next Lit render. An existing module that returns a fresh detached HTMLElement
can be wrapped with `adaptElementModule(module)`. Its existing DOM
lifecycle remains responsible for its resources. The adapter claims the
element through the module context, rejecting shared or attached elements. The compatibility
`createElementShell(context, document)` keeps direct element mounting without
a wrapper host.

A module view's `host.requestUpdate()` affects only that module's host, not other
module hosts. `host.updateComplete` is the completion of that host's update, not
a guarantee that all descendants have completed updates. Use explicit
per-component tests for child rendering.

## Layout

The default layout remains a content-sized grid with padding and gaps. To fill
a container with a definite height, call
`createLitShell(context, document, { layout: 'fill-height' })`. The shell
element exposes this mode as `layout="fill-height"`. Each module host fills
one row the height of the container, without surrounding padding. Additional
rows scroll within the shell; oversized module content can scroll within its
row. The shell does not style the contents of a module's own shadow root.

## Ownership

The registry owns registration snapshots, not application services. The
presentation adapter validates detached elements, and publication is synchronous
and atomic from the registry's perspective. Removal and disconnection happen
during rendering; factories must not acquire resources before connection.
No global service locator is used. Custom-element registration occurs only
when a shell is created, in the supplied browser document.

Layout, binding, catalog, and mediator integration remain separate injectable
strategies/controllers. This package does not create a second mapper,
message dispatcher, or binding engine.
