/** A module definition creates one independent presentation per registration.
 * Acquire connection-scoped resources in the presentation's lifecycle, not here.
 */
export interface IModule<TContext, TView> {
    readonly id: string;
    readonly name: string;
    create(context: TContext): TView;
}

export interface IModuleCollection<TContext, TView>
    extends Iterable<IModule<TContext, TView>> {
    readonly count: number;
    find(id: string): IModule<TContext, TView> | undefined;
    register(module: IModule<TContext, TView>): void;
    unregister(id: string): void;
}

/** Technology-independent shell: no presentation technology or DOM dependency. */
export interface IShell<TContext, TView> {
    readonly modules: IModuleCollection<TContext, TView>;
}

/** A renderer's immutable, ordered registration snapshot. */
export interface IMountedModule<TMount extends object> {
    readonly id: string;
    readonly name: string;
    readonly instance: TMount;
}

/**
 * Adapter supplied by the composition root. Activation must be synchronous
 * and return a fresh, unconnected instance. Publishing must be atomic:
 * if it throws, it must leave the previous presentation unchanged.
 */
export interface IShellPresentation<TContext, TView, TMount extends object> {
    activate(module: IModule<TContext, TView>): TMount;
    publish(entries: readonly IMountedModule<TMount>[]): void;
}
