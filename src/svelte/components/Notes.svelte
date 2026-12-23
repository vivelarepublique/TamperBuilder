<script lang="ts">
    import source from './Notes.svelte?raw'
    import { highlightSample } from '../../common/components/codeSample'
    const sampleHtml = highlightSample(source, 'xml')
    interface Note {
        id: number;
        text: string;
    }

    let notes = $state<Note[]>([
        { id: 1, text: 'Read the page' },
        { id: 2, text: 'Add a button' },
    ]);
    let draft = $state('');
    let query = $state('');
    let nextId = 3;
    let visible = $derived.by(() => {
        const needle = query.trim().toLowerCase();
        return notes.filter(note => note.text.toLowerCase().includes(needle));
    });

    function addNote() {
        const text = draft.trim();
        if (text === '') return;
        notes = [...notes, { id: nextId, text }];
        nextId += 1;
        draft = '';
    }

    function removeNote(id: number) {
        notes = notes.filter(note => note.id !== id);
    }
</script>

<div class="block">
    <div class="subtitle is-2 header-framework-test-svelte">Notes, showing {visible.length} of {notes.length}</div>
    <p class="ft-kicker">List rendering and input binding</p>
    <div class="field has-addons">
        <div class="control">
            <input class="input" type="text" placeholder="New note" bind:value={draft} onkeydown={event => { if (event.key === 'Enter') addNote(); }} />
        </div>
        <div class="control">
            <button class="button button-framework-test-svelte" onclick={addNote}>Add</button>
        </div>
    </div>
    <div class="field">
        <div class="control">
            <input class="input" type="text" placeholder="Filter" bind:value={query} />
        </div>
    </div>
    {#if visible.length === 0}
        <p class="ft-muted">No matching notes.</p>
    {:else}
        <ul class="ft-list">
            {#each visible as note (note.id)}
                <li>
                    {note.text}
                    <button class="button is-small" onclick={() => removeNote(note.id)}>Remove</button>
                </li>
            {/each}
        </ul>
    {/if}
    <p class="ft-kicker">Source</p>
    <pre class="ft-code"><code class="hljs">{@html sampleHtml}</code></pre>

</div>
