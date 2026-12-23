import source from './WindowEvent.tsx?raw'
import { highlightSample } from '../../common/components/codeSample'
const sampleHtml = highlightSample(source, 'typescript')
import { useEffect, useState } from 'preact/hooks';

import { windowProxy } from '../../common/utils/tamperMonkeyFunction';

export default function WindowEvent() {
    const [search, setSearch] = useState(windowProxy.scriptTemplate?.search || '');
    const [seconds, setSeconds] = useState(0);

    useEffect(() => {
        const onKeywordChanged = () => setSearch(windowProxy.scriptTemplate?.search || '');
        windowProxy.addEventListener('kwChanged', onKeywordChanged);
        const timer = window.setInterval(() => setSeconds(current => current + 1), 1000);
        return () => {
            windowProxy.removeEventListener('kwChanged', onKeywordChanged);
            window.clearInterval(timer);
        };
    }, []);

    return (
        <div class='block'>
            <div class='subtitle is-2 header-framework-test-preact'>Window Event, Value is {search || 'empty'}</div>
            <p class='ft-kicker'>Effects and conditional rendering</p>
            {search ? <p class='ft-status'>Keyword: {search}</p> : <p class='ft-status'>Waiting for the page keyword.</p>}
            <p class='ft-muted'>Listening for {seconds}s. The effect subscribes on mount and releases both the listener and the timer on cleanup.</p>
            <p class='ft-kicker'>Source</p>
            <pre class='ft-code'><code class='hljs' dangerouslySetInnerHTML={{ __html: sampleHtml }} /></pre>
        </div>
    );
}
