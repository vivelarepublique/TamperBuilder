import source from './lit-window-event.ts?raw'
import { unsafeHTML } from 'lit/directives/unsafe-html.js'
import { highlightSample } from '../../common/components/codeSample'
const sampleHtml = highlightSample(source, 'typescript')
import { html } from 'lit';
import { customElement, state } from 'lit/decorators.js';

import { BaseComponent } from '../extends/baseComponents';

import { windowProxy } from '../../common/utils/tamperMonkeyFunction';

@customElement('lit-window-event')
export class LitWindowEvent extends BaseComponent {
    @state()
    search = windowProxy.scriptTemplate?.search || '';

    @state()
    seconds = 0;

    private timer = 0;

    private onKeywordChanged = () => {
        this.search = windowProxy.scriptTemplate?.search || '';
    };

    override connectedCallback() {
        super.connectedCallback();
        windowProxy.addEventListener('kwChanged', this.onKeywordChanged);
        this.timer = window.setInterval(() => {
            this.seconds += 1;
        }, 1000);
    }

    override disconnectedCallback() {
        windowProxy.removeEventListener('kwChanged', this.onKeywordChanged);
        window.clearInterval(this.timer);
        super.disconnectedCallback();
    }

    render() {
        return html` <div class="block">
            <div class="subtitle is-2 header-framework-test-lit">Window Event, Value is ${this.search || 'empty'}</div>
            <p class="ft-kicker">Lifecycle callbacks and conditional rendering</p>
            ${this.search ? html`<p class="ft-status">Keyword: ${this.search}</p>` : html`<p class="ft-status">Waiting for the page keyword.</p>`}
            <p class="ft-muted">Listening for ${this.seconds}s. connectedCallback starts the listener and timer. disconnectedCallback releases both.</p>
            <p class="ft-kicker">Source</p>
            <pre class="ft-code"><code class="hljs">${unsafeHTML(sampleHtml)}</code></pre>
        </div>`;
    }
}

declare global {
    interface HTMLElementTagNameMap {
        'lit-window-event': LitWindowEvent;
    }
}
