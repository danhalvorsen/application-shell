// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { html } from 'lit';
import { createElementShell, createLitShell } from '@danhalvorsen/shell-lit3';

afterEach(() => document.body.replaceChildren());

function elementFixture() {
    const shell = createElementShell(undefined, document);
    const register = (element: HTMLElement) =>
        shell.modules.register({ id: 'test', name: 'Test', create: () => element });
    return { shell, register };
}

describe('Lit shell specification boundaries', () => {
    it('rejects a detached child with a parent and permits a subsequent valid registration', () => {
        const { shell, register } = elementFixture();
        const parent = document.createElement('div');
        const child = document.createElement('div');
        parent.append(child);

        expect(() => register(child)).toThrow(new TypeError('Module test must create a detached shell-document element.'));
        expect(shell.modules.count).toBe(0);

        child.remove();
        register(child);
        expect(shell.modules.count).toBe(1);
    });

    it('rejects a detached element containing the shell itself', () => {
        const { shell, register } = elementFixture();
        const ancestor = document.createElement('div');
        ancestor.append(shell.element);

        expect(() => register(ancestor)).toThrow(/must create a detached/);
        expect(shell.modules.count).toBe(0);

        shell.element.remove();
    });

    it('rejects a claimed element containing its own module host', () => {
        const shell = createLitShell(undefined, document);

        expect(() => shell.modules.register({
            id: 'test', name: 'Test',
            create: ({ host, claimElement }) => {
                if (!(host instanceof HTMLElement)) throw new Error('Expected a browser element host');
                const ancestor = document.createElement('div');
                ancestor.append(host);
                claimElement(ancestor);
                return { render: () => html`view` };
            },
        })).toThrow('Module test returned an element already owned by the shell.');
        expect(shell.modules.count).toBe(0);

        shell.modules.register({
            id: 'test', name: 'Test', create: () => ({ render: () => html`valid` }),
        });
        expect(shell.modules.count).toBe(1);
    });

    it.each([
        ['element shell', (doc: Document) => createElementShell(undefined, doc)],
        ['Lit shell', (doc: Document) => createLitShell(undefined, doc)],
    ] as const)('rejects a browserless document for the %s', (_name, create) => {
        expect(() => create(document.implementation.createHTMLDocument()))
            .toThrow('A browser document in the Lit host realm is required.');
    });

    it('rejects a custom-element registration owned by a different constructor', () => {
        const browser = document.defaultView;
        if (!browser) throw new Error('Expected a browser realm');
        class OtherElement extends HTMLElement {}
        vi.spyOn(browser.customElements, 'get').mockReturnValueOnce(OtherElement);

        expect(() => createElementShell(undefined, document))
            .toThrow('Custom element already registered: som-module-shell');
    });

    it('rejects a view without a callable render method without registering it', () => {
        const shell = createLitShell(undefined, document);
        const view = { render: () => html`view` };
        Object.defineProperty(view, 'render', { value: undefined });

        expect(() => shell.modules.register({ id: 'test', name: 'Test', create: () => view }))
            .toThrow(new TypeError('Invalid Lit module view.'));
        expect(shell.modules.count).toBe(0);
    });

    it('rejects a created element with the wrong constructor', () => {
        const wrong = document.createElement('div');
        vi.spyOn(document, 'createElement').mockReturnValueOnce(wrong);

        expect(() => createElementShell(undefined, document)).toThrow('Unable to create som-module-shell.');
    });
});
