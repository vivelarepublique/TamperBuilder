import source from './Notes.tsx?raw'
import { highlightSample } from '../../common/components/codeSample'
const sampleHtml = highlightSample(source, 'typescript')
import { useMemo, useState } from 'react';

interface Note {
    id: number;
    text: string;
}

const initialNotes: Note[] = [
    { id: 1, text: 'Read the page' },
    { id: 2, text: 'Add a button' },
];

export default function Notes() {
    const [notes, setNotes] = useState(initialNotes);
    const [draft, setDraft] = useState('');
    const [query, setQuery] = useState('');
    const [nextId, setNextId] = useState(3);
    const visible = useMemo(() => {
        const needle = query.trim().toLowerCase();
        return notes.filter(note => note.text.toLowerCase().includes(needle));
    }, [notes, query]);

    function addNote() {
        const text = draft.trim();
        if (text === '') return;
        setNotes(current => [...current, { id: nextId, text }]);
        setNextId(current => current + 1);
        setDraft('');
    }

    function removeNote(id: number) {
        setNotes(current => current.filter(note => note.id !== id));
    }

    return (
        <div className='block'>
            <div className='subtitle is-2 header-framework-test-react'>Notes, showing {visible.length} of {notes.length}</div>
            <p className='ft-kicker'>List rendering and input binding</p>
            <div className='field has-addons'>
                <div className='control'>
                    <input className='input' type='text' placeholder='New note' value={draft} onChange={event => setDraft(event.target.value)} onKeyDown={event => { if (event.key === 'Enter') addNote(); }} />
                </div>
                <div className='control'>
                    <button className='button button-framework-test-react' onClick={addNote}>Add</button>
                </div>
            </div>
            <div className='field'>
                <div className='control'>
                    <input className='input' type='text' placeholder='Filter' value={query} onChange={event => setQuery(event.target.value)} />
                </div>
            </div>
            {visible.length === 0 ? <p className='ft-muted'>No matching notes.</p> : (
            <ul className='ft-list'>
                {visible.map(note => (
                    <li key={note.id}>
                        {note.text} <button className='button is-small' onClick={() => removeNote(note.id)}>Remove</button>
                    </li>
                ))}
            </ul>
            )}
            <p className='ft-kicker'>Source</p>
            <pre className='ft-code'><code className='hljs' dangerouslySetInnerHTML={{ __html: sampleHtml }} /></pre>
        </div>
    );
}
