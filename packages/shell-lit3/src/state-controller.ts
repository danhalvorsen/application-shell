import type { ReactiveController, ReactiveControllerHost } from 'lit';
import type { IStateReader } from '@danhalvorsen/shell-state-abstract';
import type { IResource } from '@danhalvorsen/shell-lifecycle-abstract';

interface Connection {
    subscription?: IResource;
}

/**
 * Projects an immutable SOM state snapshot into a Lit host.
 * Register the controller explicitly with host.addController(controller).
 * The error sink must not throw; disposal errors are reported to it.
 */
export class StateController<TState> implements ReactiveController {
    #value: TState;
    #connection: Connection | undefined;

    constructor(
        private readonly host: ReactiveControllerHost,
        private readonly state: IStateReader<TState>,
        private readonly report: (error: unknown) => void,
    ) {
        this.#value = state.read();
    }

    get value(): TState { return this.#value; }

    hostConnected(): void {
        if (this.#connection) return;
        const connection: Connection = {};
        this.#connection = connection;
        try {
            const resource = this.state.subscribe(value => {
                if (this.#connection === connection) this.#update(value);
            });
            // Also handle a disconnect during a synchronous subscription callback.
            if (this.#connection !== connection) {
                this.#dispose(resource);
                return;
            }
            connection.subscription = resource;
            this.#update(this.state.read());
        } catch (error) {
            if (this.#connection === connection) this.hostDisconnected();
            this.report(error);
        }
    }

    hostDisconnected(): void {
        const connection = this.#connection;
        this.#connection = undefined; // invalidate old callbacks before asynchronous disposal
        if (connection?.subscription) this.#dispose(connection.subscription);
    }

    #update(value: TState): void {
        if (Object.is(this.#value, value)) return;
        this.#value = value;
        this.host.requestUpdate();
    }

    #dispose(resource: IResource): void {
        try { void resource.dispose().catch(error => this.report(error)); }
        catch (error) { this.report(error); }
    }
}
