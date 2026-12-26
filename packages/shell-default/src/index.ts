import type { IModule, IModuleCollection, IShell, IShellPresentation, IMountedModule } from '@danhalvorsen/shell-abstract';

interface RegisteredModule<TContext, TView, TMount extends object>
    extends IMountedModule<TMount> {
    readonly definition: IModule<TContext, TView>;
}

class ModuleCollection<TContext, TView, TMount extends object>
    implements IModuleCollection<TContext, TView> {

    #entries = new Map<string, RegisteredModule<TContext, TView, TMount>>();
    #mutating = false;

    constructor(private readonly presentation: IShellPresentation<TContext, TView, TMount>) {}

    get count(): number { return this.#entries.size; }

    find(id: string): IModule<TContext, TView> | undefined {
        return this.#entries.get(id)?.definition;
    }

    [Symbol.iterator](): IterableIterator<IModule<TContext, TView>> {
        return Array.from(this.#entries.values(), entry => entry.definition).values();
    }

    register(module: IModule<TContext, TView>): void {
        this.#mutate(() => {
            const { id, name } = module;
            if (typeof id !== 'string' || !id || id !== id.trim()) {
                throw new TypeError('Module ID must be nonempty and have no surrounding whitespace.');
            }
            if (typeof name !== 'string' || !name.trim()) {
                throw new TypeError('Module name must not be empty.');
            }
            if (this.#entries.has(id)) throw new Error(`Duplicate module ID: ${id}`);

            const instance = this.presentation.activate(module);
            if (Array.from(this.#entries.values()).some(entry => entry.instance === instance)) {
                throw new Error(`Module ${id} returned an instance already owned by the shell.`);
            }

            const next = new Map(this.#entries);
            next.set(id, Object.freeze({ id, name, instance, definition: module }));
            this.#commit(next);
        });
    }

    unregister(id: string): void {
        this.#mutate(() => {
            if (!this.#entries.has(id)) return;
            const next = new Map(this.#entries);
            next.delete(id);
            this.#commit(next);
        });
    }

    #commit(next: Map<string, RegisteredModule<TContext, TView, TMount>>): void {
        const snapshot = Array.from(next.values(), ({ id, name, instance }) =>
            Object.freeze({ id, name, instance }));
        // Commit only after the presentation accepts the new snapshot.
        this.presentation.publish(Object.freeze(snapshot));
        this.#entries = next;
    }

    #mutate(action: () => void): void {
        if (this.#mutating) throw new Error('Reentrant shell registration is not supported.');
        this.#mutating = true;
        try { action(); }
        finally { this.#mutating = false; }
    }
}

class DefaultShell<TContext, TView, TMount extends object> implements IShell<TContext, TView> {
    readonly modules: IModuleCollection<TContext, TView>;

    constructor(presentation: IShellPresentation<TContext, TView, TMount>) {
        this.modules = new ModuleCollection(presentation);
    }
}

export function createDefaultShell<TContext, TView, TMount extends object>(
    presentation: IShellPresentation<TContext, TView, TMount>,
): IShell<TContext, TView> {
    return new DefaultShell(presentation);
}
