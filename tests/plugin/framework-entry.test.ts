// @vitest-environment jsdom

import { describe, expect, it } from 'vitest';
import type { FrameworkConfiguration } from '../../config/getParameters';
import { createFrameworkEntryCode, isDevFrameworkEntry, validateFrameworkModuleGraph } from '../../plugin/vite-plugin-framework-entry';

const vueOnly: FrameworkConfiguration[] = [
    {
        framework: 'vue',
        nickname: 'vue',
        componentsFilesPaths: 'src/vue/components',
    },
];
const svelteOnly: FrameworkConfiguration[] = [
    {
        framework: 'svelte',
        nickname: 'svelte',
        componentsFilesPaths: 'src/svelte/components',
    },
];

describe('framework virtual entry', () => {
    it('generates static imports and adapters only for selected frameworks', () => {
        const code = createFrameworkEntryCode(vueOnly);

        expect(code).toContain("from \"/src/vue\"");
        expect(code).toContain('() => { void mountFramework0(frameworkTargets[0]); }');
        expect(code).not.toMatch(/\/src\/(react|preact|lit|svelte|solid)/);
    });

    it('mounts Lit as a custom element instead of a div target', () => {
        const code = createFrameworkEntryCode([
            {
                framework: 'lit',
                nickname: 'demo',
                componentsFilesPaths: 'src/lit/components',
            },
        ]);

        expect(code).toContain('createAppElement("lit")');
        expect(code).toContain('() => { void mountFramework0(); }');
        expect(code).not.toContain('frameworkTargets');
        expect(code).toContain('from "/src/lit"');
    });

    it('reports unselected application and runtime modules', () => {
        const forbidden = validateFrameworkModuleGraph(vueOnly, [
            '/project/src/vue/index.ts',
            '/project/node_modules/vue/dist/vue.runtime.esm-bundler.js',
            '/project/src/react/index.tsx',
            '/project/node_modules/react/index.js',
        ]);

        expect(forbidden).toEqual(['/project/node_modules/react/index.js', '/project/src/react/index.tsx']);
    });

    it('accepts isolated Vue and Svelte graphs', () => {
        expect(validateFrameworkModuleGraph(vueOnly, ['/project/src/vue/index.ts', '/project/node_modules/@vue/runtime-dom/dist/runtime-dom.esm-bundler.js'])).toEqual([]);
        expect(validateFrameworkModuleGraph(svelteOnly, ['/project/src/svelte/index.ts', '/project/node_modules/svelte/src/index-client.js'])).toEqual([]);
    });

    it('serves the generated entry when the dev page requests src/index.ts', () => {
        expect(isDevFrameworkEntry('/src/index.ts')).toBe(true);
        expect(isDevFrameworkEntry('src/index.ts')).toBe(true);
        expect(isDevFrameworkEntry('/workspace/src/index.ts?t=1')).toBe(true);
        expect(isDevFrameworkEntry('/src/vue/index.ts')).toBe(false);
    });

    it('reports non-Svelte modules in a Svelte-only graph', () => {
        expect(validateFrameworkModuleGraph(svelteOnly, ['/project/src/svelte/index.ts', '/project/src/vue/index.ts'])).toEqual(['/project/src/vue/index.ts']);
    });
});
