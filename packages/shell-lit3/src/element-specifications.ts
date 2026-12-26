import { Specification } from '@danhalvorsen/specification-default';

const isHtmlElement = (document: Document) =>
    Specification.refine<unknown, HTMLElement>('IsHtmlElement', (value): value is HTMLElement => {
        const browser = document.defaultView;
        return browser !== null && value instanceof browser.HTMLElement;
    });

const belongsToDocument = (document: Document) =>
    Specification.define<HTMLElement>('BelongsToDocument', element => element.ownerDocument === document);

const hasNoParent = Specification.define<HTMLElement>('HasNoParent', element => element.parentNode === null);

const isDisconnected = Specification.define<HTMLElement>('IsDisconnected', element => !element.isConnected);

export const doesNotContain = (owner: HTMLElement) =>
    Specification.define<HTMLElement>('DoesNotContainOwner', element => !element.contains(owner));

const isDetachedElement = (document: Document, owner: HTMLElement) =>
    isHtmlElement(document)
        .and(belongsToDocument(document))
        .and(hasNoParent)
        .and(isDisconnected)
        .and(doesNotContain(owner));

export function requireDetachedElement(
    document: Document,
    value: unknown,
    owner: HTMLElement,
    id: string,
): HTMLElement {
    return isDetachedElement(document, owner).require(value, () =>
        new TypeError(`Module ${id} must create a detached shell-document element.`));
}
