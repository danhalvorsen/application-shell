import { LitElement, css, html, type TemplateResult } from 'lit';
import type { ILitModuleView } from './contracts.js';
import { hasRenderableView } from './module-specifications.js';

/** One host per registration. Let Lit schedule rendering and invoke controllers. */
export class LitModuleHost extends LitElement {
    static override styles = css`:host { display: block; min-width: 0; }`;
    #view: ILitModuleView | undefined;

    configure(view: ILitModuleView): void {
        if (this.isConnected || this.#view) throw new Error('Module host is already configured.');
        hasRenderableView.require(view, () => new TypeError('Invalid Lit module view.'));
        this.#view = view;
        this.addController(view);
        this.requestUpdate();
    }

    protected override render(): TemplateResult {
        return this.#view?.render() ?? html``;
    }
}
