import { describe, expect, it } from 'vitest';
import { visibleSource } from '../../src/common/components/codeSample';

describe('visible component source', () => {
    it('hides the viewer wiring and keeps the component code', () => {
        const raw = `<template>\n    <p v-if="count === 0">Zero</p>\n    <p class="ft-kicker">Source</p>\n    <pre class="ft-code"><code class="hljs" v-html="sampleHtml"></code></pre>\n</template>\n<script setup lang="ts">\n    import source from './Counter.vue?raw'\n    import { highlightSample } from '../../common/components/codeSample'\n    const sampleHtml = highlightSample(source, 'xml')\n    const amount = ref(0)\n</script>\n`;
        const source = visibleSource(raw);
        expect(source).toContain('<p v-if="count === 0">Zero</p>');
        expect(source).toContain('const amount = ref(0)');
        expect(source).not.toContain('?raw');
        expect(source).not.toContain('sampleHtml');
        expect(source).not.toContain('ft-code');
    });
});
