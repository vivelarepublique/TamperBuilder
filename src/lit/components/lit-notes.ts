import source from './lit-notes.ts?raw'
import { unsafeHTML } from 'lit/directives/unsafe-html.js'
import { highlightSample } from '../../common/components/codeSample'
const sampleHtml = highlightSample(source, 'typescript')
import { html } from 'lit';
import { customElement, state } from 'lit/decorators.js';
import { repeat } from 'lit/directives/repeat.js';

import { BaseComponent } from '../extends/baseComponents';

interface Note {
    id: number;
    text: string;
}

@customElement('lit-notes')
export class LitNotes extends BaseComponent {
    @state()
    notes: Note[] = [
        { id: 1, text: 'Read the page' },
        { id: 2, text: 'Add a button' },
    ];

    @state()
    draft = '';

    @state()
    query = '';

    private nextId = 3;

    private get visible() {
        const needle = this.query.trim().toLowerCase();
        return this.notes.filter(note => note.text.toLowerCase().includes(needle));
    }

    private addNote = () => {
        const text = this.draft.trim();
        if (text === '') return;
        this.notes = [...this.notes, { id: this.nextId, text }];
        this.nextId += 1;
        this.draft = '';
    };

    private removeNote(id: number) {
        this.notes = this.notes.filter(note => note.id !== id);
    }

    private setDraft = (event: Event) => {
        this.draft = (event.target as HTMLInputElement).value;
    };

    private setQuery = (event: Event) => {
        this.query = (event.target as HTMLInputElement).value;
    };

    private addOnEnter = (event: KeyboardEvent) => {
        if (event.key === 'Enter') this.addNote();
    };

    render() {
        return html`
            <div class="block">
                <div class="subtitle is-2 header-framework-test-lit">Notes, showing ${this.visible.length} of ${this.notes.length}</div>
                <p class="ft-kicker">List rendering and input binding</p>
                <div class="field has-addons">
                    <div class="control">
                        <input class="input" type="text" placeholder="New note" .value=${this.draft} @input=${this.setDraft} @keydown=${this.addOnEnter} />
                    </div>
                    <div class="control">
                        <button class="button button-framework-test-lit" @click=${this.addNote}>Add</button>
                    </div>
                </div>
                <div class="field">
                    <div class="control">
                        <input class="input" type="text" placeholder="Filter" .value=${this.query} @input=${this.setQuery} />
                    </div>
                </div>
                ${this.visible.length === 0
                    ? html`<p class="ft-muted">No matching notes.</p>`
                    : html`<ul class="ft-list">
                        ${repeat(this.visible, note => note.id, note => html`
                            <li>
                                ${note.text}
                                <button class="button is-small" @click=${() => this.removeNote(note.id)}>Remove</button>
                            </li>
                        `)}
                    </ul>`}
                    <p class="ft-kicker">Source</p>
                    <pre class="ft-code"><code class="hljs">${unsafeHTML(sampleHtml)}</code></pre>
            </div>
        `;
    }
}

declare global {
    interface HTMLElementTagNameMap {
        'lit-notes': LitNotes;
    }
}
