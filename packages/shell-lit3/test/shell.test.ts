// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { html, type ReactiveControllerHost } from 'lit';
import { adaptElementModule, createElementShell, createLitShell, type ILitModule, type ILitModuleView } from '@danhalvorsen/shell-lit3';

type UpdatingElement = HTMLElement & { readonly updateComplete: Promise<boolean> };
async function updated(element: HTMLElement): Promise<void> {
    await (element as UpdatingElement).updateComplete;
}

afterEach(() => document.body.replaceChildren());

describe('Lit presentation', () => {
    it('opts into fill-height per shell without changing the default layout', () => {
        const filling = createLitShell(undefined, document, { layout: 'fill-height' });
        const standard = createLitShell(undefined, document);
        expect(filling.element.getAttribute('layout')).toBe('fill-height');
        expect(standard.element.hasAttribute('layout')).toBe(false);
    });

    it('uses separate module hosts and preserves unaffected mounts', async () => {
        const shell = createLitShell('context', document);
        const connected = vi.fn(), disconnected = vi.fn();
        const make = (id: string): ILitModule<string> => ({
            id, name: id, create: ({ application }) => ({
                render: () => html`<span>${application}:${id}</span>`,
                hostConnected: connected, hostDisconnected: disconnected,
            }),
        });
        shell.modules.register(make('one'));
        shell.modules.register(make('two'));
        expect(connected).not.toHaveBeenCalled();
        document.body.append(shell.element);
        await updated(shell.element);
        const hosts = shell.element.shadowRoot?.querySelectorAll<HTMLElement>('som-lit3-module-host');
        expect(hosts).toHaveLength(2);
        const first = hosts?.[0], second = hosts?.[1];
        if (!first || !second) throw new Error('Missing module hosts');
        await Promise.all([updated(first), updated(second)]);
        expect(first.shadowRoot?.textContent).toContain('context:one');
        expect(second.shadowRoot?.textContent).toContain('context:two');
        expect(connected).toHaveBeenCalledTimes(2);
        shell.modules.unregister('one');
        await updated(shell.element);
        expect(disconnected).toHaveBeenCalledTimes(1);
        expect(shell.element.shadowRoot?.querySelector('som-lit3-module-host')).toBe(second);
        expect(second.isConnected).toBe(true);
    });

    it('requests a render on only the affected host', async () => {
        const shell = createLitShell(undefined, document);
        let firstHost: ReactiveControllerHost | undefined;
        let value = 0;
        const firstRender = vi.fn(() => html`${value}`);
        const secondRender = vi.fn(() => html`other`);
        shell.modules.register({ id: 'a', name: 'a', create: ({ host }) => {
            firstHost = host;
            return { render: firstRender };
        } });
        shell.modules.register({ id: 'b', name: 'b', create: () => ({ render: secondRender }) });
        document.body.append(shell.element);
        await updated(shell.element);
        const hosts = shell.element.shadowRoot?.querySelectorAll<HTMLElement>('som-lit3-module-host');
        if (!hosts?.[0] || !hosts[1] || !firstHost) throw new Error('Missing module hosts');
        await Promise.all([updated(hosts[0]), updated(hosts[1])]);
        value = 1;
        firstHost.requestUpdate();
        await firstHost.updateComplete;
        expect(hosts[0].shadowRoot?.textContent).toContain('1');
        expect(firstRender).toHaveBeenCalledTimes(2);
        expect(secondRender).toHaveBeenCalledTimes(1);
    });

    it('rejects shared views and shared adapted elements', () => {
        const shell = createLitShell(undefined, document);
        const view: ILitModuleView = { render: () => html`view` };
        shell.modules.register({ id: 'a', name: 'a', create: () => view });
        expect(() => shell.modules.register({ id: 'b', name: 'b', create: () => view })).toThrow(/shared/);
        const element = document.createElement('div');
        shell.modules.register(adaptElementModule({ id: 'c', name: 'c', create: () => element }));
        expect(() => shell.modules.register(adaptElementModule({ id: 'd', name: 'd', create: () => element }))).toThrow(/already owned/);
        expect(shell.modules.count).toBe(2);
    });

    it('mounts an adapted existing element and preserves its identity', async () => {
        const shell = createLitShell(undefined, document);
        const element = document.createElement('button');
        shell.modules.register(adaptElementModule({ id: 'a', name: 'a', create: () => element }));
        document.body.append(shell.element);
        await updated(shell.element);
        const host = shell.element.shadowRoot?.querySelector<HTMLElement>('som-lit3-module-host');
        if (!host) throw new Error('Missing module host');
        await updated(host);
        expect(host.shadowRoot?.querySelector('button')).toBe(element);
    });

    it('validates detached elements in the compatibility shell', async () => {
        const shell = createElementShell(undefined, document);
        const attached = document.createElement('div');
        document.body.append(attached);
        expect(() => shell.modules.register({ id: 'a', name: 'a', create: () => attached })).toThrow(/detached/);
        const foreign = document.implementation.createHTMLDocument().createElement('div');
        expect(() => shell.modules.register({ id: 'b', name: 'b', create: () => foreign })).toThrow(/detached/);
        const element = document.createElement('div');
        shell.modules.register({ id: 'c', name: 'c', create: () => element });
        expect(() => shell.modules.register({ id: 'd', name: 'd', create: () => element })).toThrow(/already owned/);
        document.body.append(shell.element);
        await updated(shell.element);
        expect(shell.element.shadowRoot?.querySelector('section div')).toBe(element);
    });
});
