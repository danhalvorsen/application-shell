import { describe, expect, it, vi } from 'vitest';
import type { ReactiveControllerHost } from 'lit';
import { StateController } from '@danhalvorsen/shell-lit3';
import type { IStateReader } from '@danhalvorsen/shell-state-abstract';

function fixture() {
    let current = 0;
    const listeners: Array<(value: number) => void> = [];
    const dispose = vi.fn(async () => {});
    const state: IStateReader<number> = {
        read: () => current,
        subscribe: listener => {
            listeners.push(listener);
            return { dispose };
        },
    };
    const host: ReactiveControllerHost = {
        addController: vi.fn(), removeController: vi.fn(),
        requestUpdate: vi.fn(), updateComplete: Promise.resolve(true),
    };
    const report = vi.fn();
    const controller = new StateController(host, state, report);
    return { controller, host, state, report, dispose, listeners, set(value: number) { current = value; } };
}

describe('state controller', () => {
    it('refreshes on connect and only requests updates for changed values', () => {
        const { controller, host, listeners, set } = fixture();
        expect(controller.value).toBe(0);
        set(1);
        controller.hostConnected();
        controller.hostConnected();
        expect(listeners).toHaveLength(1);
        expect(controller.value).toBe(1);
        listeners[0]?.(1);
        listeners[0]?.(2);
        expect(controller.value).toBe(2);
        expect(host.requestUpdate).toHaveBeenCalledTimes(2);
    });

    it('disposes once per connection and ignores stale callbacks', () => {
        const { controller, host, listeners, dispose, set } = fixture();
        controller.hostConnected();
        controller.hostDisconnected();
        controller.hostDisconnected();
        listeners[0]?.(1);
        expect(controller.value).toBe(0);
        set(2);
        controller.hostConnected();
        listeners[0]?.(3);
        expect(controller.value).toBe(2);
        listeners[1]?.(4);
        expect(controller.value).toBe(4);
        controller.hostDisconnected();
        expect(dispose).toHaveBeenCalledTimes(2);
        expect(host.requestUpdate).toHaveBeenCalledTimes(2);
    });

    it('reports rejected cleanup without an unhandled rejection', async () => {
        const { controller, report, dispose } = fixture();
        const error = new Error('dispose');
        dispose.mockRejectedValueOnce(error);
        controller.hostConnected();
        controller.hostDisconnected();
        await Promise.resolve();
        expect(report).toHaveBeenCalledWith(error);
    });

    it('reports subscription failures and permits reconnection', () => {
        const { controller, state, report, listeners } = fixture();
        const error = new Error('subscribe');
        vi.spyOn(state, 'subscribe').mockImplementationOnce(() => { throw error; });
        controller.hostConnected();
        expect(report).toHaveBeenCalledWith(error);
        controller.hostConnected();
        expect(listeners).toHaveLength(1);
    });

    it('disposes a handle returned after a synchronous disconnect', () => {
        const { controller, state, host, dispose } = fixture();
        vi.mocked(host.requestUpdate).mockImplementationOnce(() => controller.hostDisconnected());
        vi.spyOn(state, 'subscribe').mockImplementationOnce(listener => {
            listener(1);
            return { dispose };
        });
        controller.hostConnected();
        expect(dispose).toHaveBeenCalledTimes(1);
    });
});
