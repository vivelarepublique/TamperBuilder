<template>
    <div class="block">
        <div class="subtitle is-2 header-framework-test-vue">Window Event, Value is {{ search || 'empty' }}</div>
        <p class="ft-kicker">Lifecycle hooks and conditional rendering</p>
        <p v-if="search" class="ft-status">Keyword: {{ search }}</p>
        <p v-else class="ft-status">Waiting for the page keyword.</p>
        <p class="ft-muted">Listening for {{ seconds }}s. The timer and listener start in onMounted and stop in onUnmounted.</p>
    </div>
    <p class="ft-kicker">Source</p>
    <pre class="ft-code"><code class="hljs" v-html="sampleHtml"></code></pre>
</template>

<script setup lang="ts">
    import source from './WindowEvent.vue?raw'
    import { highlightSample } from '../../common/components/codeSample'
    const sampleHtml = highlightSample(source, 'xml')
    import { onMounted, onUnmounted, ref } from 'vue';

    import { windowProxy } from '../../common/utils/tamperMonkeyFunction';

    const search = ref(windowProxy.scriptTemplate?.search || '');
    const seconds = ref(0);
    let timer = 0;

    function onKeywordChanged() {
        search.value = windowProxy.scriptTemplate?.search || '';
    }

    onMounted(() => {
        windowProxy.addEventListener('kwChanged', onKeywordChanged);
        timer = window.setInterval(() => {
            seconds.value += 1;
        }, 1000);
    });
    onUnmounted(() => {
        windowProxy.removeEventListener('kwChanged', onKeywordChanged);
        window.clearInterval(timer);
    });
</script>
