<template>
    <div class="block">
        <div class="subtitle is-2 header-framework-test-vue">Notes, showing {{ visible.length }} of {{ notes.length }}</div>
        <p class="ft-kicker">List rendering and input binding</p>
        <div class="field has-addons">
            <div class="control">
                <input class="input" type="text" placeholder="New note" v-model="draft" @keyup.enter="addNote" />
            </div>
            <div class="control">
                <button class="button button-framework-test-vue" @click="addNote">Add</button>
            </div>
        </div>
        <div class="field">
            <div class="control">
                <input class="input" type="text" placeholder="Filter" v-model="query" />
            </div>
        </div>
        <p v-if="visible.length === 0" class="ft-muted">No matching notes.</p>
        <ul v-else class="ft-list">
            <li v-for="note in visible" :key="note.id">
                {{ note.text }}
                <button class="button is-small" @click="removeNote(note.id)">Remove</button>
            </li>
        </ul>
    </div>
    <p class="ft-kicker">Source</p>
    <pre class="ft-code"><code class="hljs" v-html="sampleHtml"></code></pre>
</template>

<script setup lang="ts">
    import source from './Notes.vue?raw'
    import { highlightSample } from '../../common/components/codeSample'
    const sampleHtml = highlightSample(source, 'xml')
    import { computed, ref } from 'vue';

    interface Note {
        id: number;
        text: string;
    }

    const notes = ref<Note[]>([
        { id: 1, text: 'Read the page' },
        { id: 2, text: 'Add a button' },
    ]);
    const draft = ref('');
    const query = ref('');
    let nextId = 3;
    const visible = computed(() => {
        const needle = query.value.trim().toLowerCase();
        return notes.value.filter(note => note.text.toLowerCase().includes(needle));
    });

    function addNote() {
        const text = draft.value.trim();
        if (text === '') return;
        notes.value = [...notes.value, { id: nextId, text }];
        nextId += 1;
        draft.value = '';
    }

    function removeNote(id: number) {
        notes.value = notes.value.filter(note => note.id !== id);
    }
</script>
