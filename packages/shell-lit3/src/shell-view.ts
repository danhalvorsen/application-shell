import { LitElement, css, html, type TemplateResult } from 'lit';
import { repeat } from 'lit/directives/repeat.js';
import type { IMountedModule } from '@danhalvorsen/shell-abstract';

/** Rendering, not registration; original elements are retained by identity. */
export class ShellView extends LitElement {
    static override styles = css`
        :host { display: block; min-width: 0; color: var(--shell-ink, #172334); }
        main { display: grid; gap: 1rem; padding: 1rem; }
        section { min-width: 0; }
        .empty { color: var(--shell-muted, #536579); margin: 0; }

        :host([layout="fill-height"]) { height: 100%; min-height: 0; }
        :host([layout="fill-height"]) main {
            height: 100%; min-height: 0; gap: 0; padding: 0;
            grid-auto-rows: 100%; overflow: auto;
        }
        :host([layout="fill-height"]) section { min-height: 0; overflow: auto; }
        :host([layout="fill-height"]) section > * { height: 100%; min-height: 0; }
    `;

    #entries: readonly IMountedModule<HTMLElement>[] = [];

    setEntries(entries: readonly IMountedModule<HTMLElement>[]): void {
        // requestUpdate schedules a future render; publish only after it succeeds.
        this.requestUpdate();
        this.#entries = entries;
    }

    protected override render(): TemplateResult {
        return html`<main aria-label="Application modules">
            ${this.#entries.length === 0
                ? html`<p class="empty">No modules registered.</p>`
                : repeat(this.#entries, entry => entry.id, entry => html`
                    <section data-module-id=${entry.id} aria-label=${entry.name}>${entry.instance}</section>
                `)}
        </main>`;
    }
}
