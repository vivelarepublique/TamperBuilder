import source from './Notes.tsx?raw'
import { highlightSample } from '../../common/components/codeSample'
const sampleHtml = highlightSample(source, 'typescript')
import { useState } from 'preact/hooks';
import { computed, signal } from '@preact/signals';

interface Note {
    id: number;
    text: string;
}

function createNotesModel() {
    const notes = signal<Note[]>([
        { id: 1, text: 'Read the page' },
        { id: 2, text: 'Add a button' },
    ]);
    const draft = signal('');
    const query = signal('');
    let nextId = 3;
    const visible = computed(() => {
        const needle = query.value.trim().toLowerCase();
        return notes.value.filter(note => note.text.toLowerCase().includes(needle));
    });
    return {
        notes,
        draft,
        query,
        visible,
        addNote() {
            const text = draft.value.trim();
            if (text === '') return;
            notes.value = [...notes.value, { id: nextId, text }];
            nextId += 1;
            draft.value = '';
        },
        removeNote(id: number) {
            notes.value = notes.value.filter(note => note.id !== id);
        },
    };
}

export default function Notes() {
    const [model] = useState(createNotesModel);
    return (
        <div class='block'>
            <div class='subtitle is-2 header-framework-test-preact'>Notes, showing {model.visible.value.length} of {model.notes.value.length}</div>
            <p class='ft-kicker'>List rendering and input binding</p>
            <div class='field has-addons'>
                <div class='control'>
                    <input class='input' type='text' placeholder='New note' value={model.draft.value} onInput={event => { model.draft.value = (event.target as HTMLInputElement).value; }} onKeyDown={event => { if (event.key === 'Enter') model.addNote(); }} />
                </div>
                <div class='control'>
                    <button class='button button-framework-test-preact' onClick={model.addNote}>Add</button>
                </div>
            </div>
            <div class='field'>
                <div class='control'>
                    <input class='input' type='text' placeholder='Filter' value={model.query.value} onInput={event => { model.query.value = (event.target as HTMLInputElement).value; }} />
                </div>
            </div>
            {model.visible.value.length === 0 ? <p class='ft-muted'>No matching notes.</p> : (
            <ul class='ft-list'>
                {model.visible.value.map(note => (
                    <li key={note.id}>
                        {note.text} <button class='button is-small' onClick={() => model.removeNote(note.id)}>Remove</button>
                    </li>
                ))}
            </ul>
            )}
            <p class='ft-kicker'>Source</p>
            <pre class='ft-code'><code class='hljs' dangerouslySetInnerHTML={{ __html: sampleHtml }} /></pre>
        </div>
    );
}
