import source from './WindowEvent.tsx?raw'
import { highlightSample } from '../../common/components/codeSample'
const sampleHtml = highlightSample(source, 'typescript')
import { createSignal, onCleanup, onMount, Show } from 'solid-js';

import { windowProxy } from '../../common/utils/tamperMonkeyFunction';

export default function WindowEvent() {
    const [search, setSearch] = createSignal(windowProxy.scriptTemplate?.search || '');
    const [seconds, setSeconds] = createSignal(0);

    onMount(() => {
        const onKeywordChanged = () => setSearch(windowProxy.scriptTemplate?.search || '');
        windowProxy.addEventListener('kwChanged', onKeywordChanged);
        const timer = window.setInterval(() => setSeconds(current => current + 1), 1000);
        onCleanup(() => {
            windowProxy.removeEventListener('kwChanged', onKeywordChanged);
            window.clearInterval(timer);
        });
    });

    return (
        <div class='block'>
            <div class='subtitle is-2 header-framework-test-solid'>Window Event, Value is {search() || 'empty'}</div>
            <p class='ft-kicker'>Owner cleanup and conditional rendering</p>
            <Show when={search()} fallback={<p class='ft-status'>Waiting for the page keyword.</p>}>
                <p class='ft-status'>Keyword: {search()}</p>
            </Show>
            <p class='ft-muted'>Listening for {seconds()}s. onMount starts the listener and timer. onCleanup releases both.</p>
            <p class='ft-kicker'>Source</p>
            <pre class='ft-code'><code class='hljs' innerHTML={sampleHtml} /></pre>
        </div>
    );
}
