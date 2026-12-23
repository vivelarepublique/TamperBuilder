<script lang="ts">
    import source from './WindowEvent.svelte?raw'
    import { highlightSample } from '../../common/components/codeSample'
    const sampleHtml = highlightSample(source, 'xml')
    import { onMount } from 'svelte';

    import { windowProxy } from '../../common/utils/tamperMonkeyFunction';

    let search = $state(windowProxy.scriptTemplate?.search || '');
    let seconds = $state(0);

    onMount(() => {
        const onKeywordChanged = () => {
            search = windowProxy.scriptTemplate?.search || '';
        };
        windowProxy.addEventListener('kwChanged', onKeywordChanged);
        const timer = window.setInterval(() => {
            seconds += 1;
        }, 1000);
        return () => {
            windowProxy.removeEventListener('kwChanged', onKeywordChanged);
            window.clearInterval(timer);
        };
    });
</script>

<div class="block">
    <div class="subtitle is-2 header-framework-test-svelte">Window Event, Value is {search || 'empty'}</div>
    <p class="ft-kicker">Lifecycle hooks and conditional rendering</p>
    {#if search}
        <p class="ft-status">Keyword: {search}</p>
    {:else}
        <p class="ft-status">Waiting for the page keyword.</p>
    {/if}
    <p class="ft-muted">Listening for {seconds}s. onMount starts the listener and timer, and its return value stops both.</p>
    <p class="ft-kicker">Source</p>
    <pre class="ft-code"><code class="hljs">{@html sampleHtml}</code></pre>

</div>
