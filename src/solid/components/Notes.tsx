import source from './Notes.tsx?raw'
import { highlightSample } from '../../common/components/codeSample'
const sampleHtml = highlightSample(source, 'typescript')
import { createMemo, createSignal, For, Show } from 'solid-js';

interface Note {
    id: number;
    text: string;
}

export default function Notes() {
    const [notes, setNotes] = createSignal<Note[]>([
        { id: 1, text: 'Read the page' },
        { id: 2, text: 'Add a button' },
    ]);
    const [draft, setDraft] = createSignal('');
    const [query, setQuery] = createSignal('');
    let nextId = 3;
    const visible = createMemo(() => {
        const needle = query().trim().toLowerCase();
        return notes().filter(note => note.text.toLowerCase().includes(needle));
    });

    function addNote() {
        const text = draft().trim();
        if (text === '') return;
        setNotes(current => [...current, { id: nextId, text }]);
        nextId += 1;
        setDraft('');
    }

    function removeNote(id: number) {
        setNotes(current => current.filter(note => note.id !== id));
    }

    return (
        <div class='block'>
            <div class='subtitle is-2 header-framework-test-solid'>Notes, showing {visible().length} of {notes().length}</div>
            <p class='ft-kicker'>List rendering and input binding</p>
            <div class='field has-addons'>
                <div class='control'>
                    <input class='input' type='text' placeholder='New note' value={draft()} onInput={event => setDraft((event.target as HTMLInputElement).value)} onKeyDown={event => { if (event.key === 'Enter') addNote(); }} />
                </div>
                <div class='control'>
                    <button class='button button-framework-test-solid' onClick={addNote}>Add</button>
                </div>
            </div>
            <div class='field'>
                <div class='control'>
                    <input class='input' type='text' placeholder='Filter' value={query()} onInput={event => setQuery((event.target as HTMLInputElement).value)} />
                </div>
            </div>
            <Show when={visible().length === 0} fallback={
                <ul class='ft-list'>
                    <For each={visible()}>
                        {note => (
                            <li>
                                {note.text} <button class='button is-small' onClick={() => removeNote(note.id)}>Remove</button>
                            </li>
                        )}
                    </For>
                </ul>
            }>
                <p class='ft-muted'>No matching notes.</p>
            </Show>
            <p class='ft-kicker'>Source</p>
            <pre class='ft-code'><code class='hljs' innerHTML={sampleHtml} /></pre>
        </div>
    );
}
