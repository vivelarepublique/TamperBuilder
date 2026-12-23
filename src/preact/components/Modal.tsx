import source from './Modal.tsx?raw'
import { highlightSample } from '../../common/components/codeSample'
const sampleHtml = highlightSample(source, 'typescript')
import type { JSX } from 'preact';
import { useState, useCallback } from 'preact/hooks';

import VectorImage from './VectorImage';
import Counter from './Counter';
import Notes from './Notes';
import WindowEvent from './WindowEvent';
import Benchmark from './Benchmark';

import { close } from '../signal/showSignal';

const componentsMap: Record<string, () => JSX.Element> = {
    VectorImage,
    Counter,
    Notes,
    WindowEvent,
    Benchmark,
};

interface Props {
    msg: string;
}

export default function Modal(props: Props) {
    const [currentView, setCurrentView] = useState('VectorImage');
    const ComponentToRender = componentsMap[currentView];
    const { msg } = props;

    const _close = useCallback((event: Event) => {
        event.stopPropagation();
        if (event.target === event.currentTarget) {
            close();
        }
    }, []);

    return (
        <div class='framework-test-modal-mask' onClick={_close}>
            <div class='framework-test-modal-container'>
                <span>
                    <button class='framework-test-modal-close-button' onClick={close}>
                        &times;
                    </button>
                </span>

                <div class='block'>
                    <div class='title is-1 header-framework-test-preact'>{msg}</div>

                    <div class='tabs is-centered is-toggle is-toggle-rounded'>
                        <ul>
                            <li>
                                <button class={currentView === 'VectorImage' ? 'button button-framework-test-preact' : 'button'} onClick={() => setCurrentView('VectorImage')}>
                                    Vector Image
                                </button>
                            </li>
                            <li>
                                <button class={currentView === 'Counter' ? 'button button-framework-test-preact' : 'button'} onClick={() => setCurrentView('Counter')}>
                                    Counter
                                </button>
                            </li>
                            <li>
                                <button class={currentView === 'Notes' ? 'button button-framework-test-preact' : 'button'} onClick={() => setCurrentView('Notes')}>
                                    Notes
                                </button>
                            </li>
                            <li>
                                <button class={currentView === 'WindowEvent' ? 'button button-framework-test-preact' : 'button'} onClick={() => setCurrentView('WindowEvent')}>
                                    Window Event
                                </button>
                            </li>
                            <li>
                                <button class={currentView === 'Benchmark' ? 'button button-framework-test-preact' : 'button'} onClick={() => setCurrentView('Benchmark')}>
                                    Benchmark
                                </button>
                            </li>
                        </ul>
                    </div>
                    <ComponentToRender />
                    <p class='ft-kicker'>Source</p>
                    <pre class='ft-code'><code class='hljs' dangerouslySetInnerHTML={{ __html: sampleHtml }} /></pre>
                </div>
            </div>
        </div>
    );
}
