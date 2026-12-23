import hljs from 'highlight.js/lib/core';
import typescript from 'highlight.js/lib/languages/typescript';
import xml from 'highlight.js/lib/languages/xml';
import 'highlight.js/styles/monokai.css';
import './codeSample.css';

hljs.registerLanguage('typescript', typescript);
hljs.registerLanguage('xml', xml);

export type SampleLanguage = 'typescript' | 'xml';

const viewerLine = /(\?raw\b|highlightSample|sampleHtml|ft-code|>Source<|unsafeHTML)/;

export function visibleSource(raw: string): string {
    return raw
        .split('\n')
        .filter(line => !viewerLine.test(line))
        .join('\n')
        .replace(/\n{3,}/g, '\n\n')
        .trim();
}

export function highlightSample(raw: string, language: SampleLanguage): string {
    return hljs.highlight(visibleSource(raw), { language }).value;
}
