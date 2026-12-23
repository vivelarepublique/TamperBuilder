import source from './WindowEvent.tsx?raw'
import { highlightSample } from '../../common/components/codeSample'
const sampleHtml = highlightSample(source, 'typescript')
import { useEffect, useState } from 'react';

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
        <div className='block'>
            <div className='subtitle is-2 header-framework-test-react'>Window Event, Value is {search || 'empty'}</div>
            <p className='ft-kicker'>Effects and conditional rendering</p>
            {search ? <p className='ft-status'>Keyword: {search}</p> : <p className='ft-status'>Waiting for the page keyword.</p>}
            <p className='ft-muted'>Listening for {seconds}s. The effect subscribes on mount and releases both the listener and the timer on cleanup.</p>
            <p className='ft-kicker'>Source</p>
            <pre className='ft-code'><code className='hljs' dangerouslySetInnerHTML={{ __html: sampleHtml }} /></pre>
        </div>
    );
}
