import { html, type TemplateResult } from 'lit';
import type { IModule } from '@som/shell-abstract';
import { createDefaultShell } from '@som/shell-default';
import type { IElementShell, ILitModule, ILitModuleContext, ILitModuleView, ILitShell } from './contracts.js';
import { LitModuleHost } from './lit-module-host.js';
import { ShellView } from './shell-view.js';

export type { IElementShell, ILitModule, ILitModuleContext, ILitModuleView, ILitShell } from './contracts.js';
export { StateController } from './state-controller.js';

const SHELL_TAG = 'som-module-shell';
const MODULE_HOST_TAG = 'som-lit3-module-host';

type ElementConstructor<T extends HTMLElement> = { new(): T };

function createElement<T extends HTMLElement>(
    document: Document,
    tag: string,
    constructor: ElementConstructor<T>,
): T {
    const browser = document.defaultView;
    if (!browser || !(constructor.prototype instanceof browser.HTMLElement)) {
        throw new Error('A browser document in the Lit host realm is required.');
    }
    const existing = browser.customElements.get(tag);
    if (existing === undefined) browser.customElements.define(tag, constructor);
    else if (existing !== constructor) throw new Error(`Custom element already registered: ${tag}`);
    const element = document.createElement(tag);
    if (!(element instanceof constructor)) throw new Error(`Unable to create ${tag}.`);
    return element;
}

function requireDetachedElement(document: Document, value: unknown, owner: HTMLElement, id: string): HTMLElement {
    const browser = document.defaultView;
    if (!browser || !(value instanceof browser.HTMLElement)
        || value.ownerDocument !== document || value.parentNode !== null
        || value.isConnected || value.contains(owner)) {
        throw new TypeError(`Module ${id} must create a detached shell-document element.`);
    }
    return value;
}

class LitShell<TContext, TView> implements IElementShell<TContext, TView> {
    readonly modules: IElementShell<TContext, TView>['modules'];

    constructor(
        readonly element: ShellView,
        activate: (module: IModule<TContext, TView>) => HTMLElement,
    ) {
        const shell = createDefaultShell<TContext, TView, HTMLElement>({
            activate: module => requireDetachedElement(element.ownerDocument, activate(module), element, module.id),
            publish: entries => element.setEntries(entries),
        });
        this.modules = shell.modules;
    }
}

/** Compatibility boundary for modules which already own a custom element. */
export function createElementShell<TContext>(
    application: TContext,
    document: Document,
): IElementShell<TContext, HTMLElement> {
    const shellView = createElement(document, SHELL_TAG, ShellView);
    return new LitShell<TContext, HTMLElement>(shellView, module => module.create(application));
}

/** Explicit composition root for modules backed by independent Lit hosts. */
export function createLitShell<TContext>(
    application: TContext,
    document: Document,
    options: { readonly layout?: 'fill-height' } = {},
): ILitShell<TContext> {
    const shellView = createElement(document, SHELL_TAG, ShellView);
    if (options.layout) shellView.setAttribute('layout', options.layout);
    const ownedViews = new WeakSet<ILitModuleView>();
    const ownedElements = new WeakSet<HTMLElement>();
    return new LitShell<ILitModuleContext<TContext>, ILitModuleView>(shellView, module => {
        const host = createElement(document, MODULE_HOST_TAG, LitModuleHost);
        const view = module.create(Object.freeze({
            application,
            host,
            claimElement: (value: HTMLElement): HTMLElement => {
                const element = requireDetachedElement(document, value, shellView, module.id);
                if (element.contains(host) || ownedElements.has(element)) {
                    throw new Error(`Module ${module.id} returned an element already owned by the shell.`);
                }
                ownedElements.add(element);
                return element;
            },
        }));
        if (ownedViews.has(view)) throw new Error(`Module ${module.id} returned a shared Lit module view.`);
        host.configure(view);
        ownedViews.add(view);
        return host;
    });
}

class ElementModuleView implements ILitModuleView {
    constructor(private readonly element: HTMLElement) {}
    render(): TemplateResult { return html`${this.element}`; }
}

class ElementModuleAdapter<TContext> implements ILitModule<TContext> {
    readonly id: string;
    readonly name: string;

    constructor(private readonly module: IModule<TContext, HTMLElement>) {
        this.id = module.id;
        this.name = module.name;
    }

    create(context: ILitModuleContext<TContext>): ILitModuleView {
        const element = context.claimElement(this.module.create(context.application));
        return new ElementModuleView(element);
    }
}

/** Adapt an existing element module without making it depend on a shell. */
export function adaptElementModule<TContext>(
    module: IModule<TContext, HTMLElement>,
): ILitModule<TContext> {
    return new ElementModuleAdapter(module);
}
