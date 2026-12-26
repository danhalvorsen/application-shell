import { Specification } from '@danhalvorsen/specification-default';

type ElementConstructor<T extends HTMLElement> = { new(): T };
type BrowserRealm = NonNullable<Document['defaultView']>;

const hasBrowserRealm = Specification.refine<Document['defaultView'], BrowserRealm>(
    'HasBrowserRealm',
    (browser): browser is BrowserRealm => browser !== null,
);

const acceptsConstructor = <T extends HTMLElement>(constructor: ElementConstructor<T>) =>
    Specification.define<BrowserRealm>('AcceptsConstructor', browser =>
        constructor.prototype instanceof browser.HTMLElement);

const registrationIsCompatible = <T extends HTMLElement>(constructor: ElementConstructor<T>) =>
    Specification.define<CustomElementConstructor | undefined>('RegistrationIsCompatible', existing =>
        existing === undefined || existing === constructor);

const matchesConstructor = <T extends HTMLElement>(constructor: ElementConstructor<T>) =>
    Specification.refine<HTMLElement, T>('MatchesConstructor', (element): element is T =>
        element instanceof constructor);

export function createElement<T extends HTMLElement>(
    document: Document,
    tag: string,
    constructor: ElementConstructor<T>,
): T {
    const browser = hasBrowserRealm.and(acceptsConstructor(constructor)).require(document.defaultView, () =>
        new Error('A browser document in the Lit host realm is required.'));

    const registry = browser.customElements;
    const existing = registrationIsCompatible(constructor).require(registry.get(tag), () =>
        new Error(`Custom element already registered: ${tag}`));

    // Defining a custom element is a side effect, not a specification.
    if (existing === undefined) registry.define(tag, constructor);

    return matchesConstructor(constructor).require(document.createElement(tag), () =>
        new Error(`Unable to create ${tag}.`));
}
