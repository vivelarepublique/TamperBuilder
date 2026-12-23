import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { ESLint } from 'eslint';
import { describe, expect, it } from 'vitest';
import { selectedFrameworks } from '../framework/selected-metadata';

const projectRoot = fileURLToPath(new URL('../..', import.meta.url));
const eslint = new ESLint({ cwd: projectRoot });

const lintedPaths = [
    ...selectedFrameworks.map(framework => framework.lintPath),
    'plugin/vite-plugin-link-css-tree-shaking/index.ts',
    'config/getParameters.ts',
    'tests/config/get-parameters.test.ts',
    'scripts/verify-builds.mjs',
    'vite.config.ts',
    'vitest.config.ts',
    'eslint.config.js',
];
const compositionPaths = selectedFrameworks.flatMap(framework => framework.compositionPaths);
const frameworkRules = selectedFrameworks.map(framework => [framework.lintPath, framework.lintRule] as const);
const selectedIds = new Set(selectedFrameworks.map(framework => framework.id));
const genericCompositionPath = compositionPaths.find(filePath => /\.[cm]?[jt]sx?$/u.test(filePath));
const jsxCompositionPath = selectedFrameworks
    .find(framework => ['react', 'preact', 'solid-js'].includes(framework.id))
    ?.compositionPaths.find(filePath => filePath.endsWith('.tsx'));

const forbiddenCompositionSources: Array<readonly [string, string, string, string]> = [];
if (genericCompositionPath !== undefined) {
    forbiddenCompositionSources.push(
        ['innerHTML', "const target = document.body; target.innerHTML = '<b>unsafe</b>';", genericCompositionPath, 'no-restricted-syntax'],
        ['outerHTML', "const target = document.body; target.outerHTML = '<b>unsafe</b>';", genericCompositionPath, 'no-restricted-syntax'],
        ['insertAdjacentHTML', "document.body.insertAdjacentHTML('beforeend', '<b>unsafe</b>');", genericCompositionPath, 'no-restricted-syntax'],
        ['DOMParser', "new DOMParser().parseFromString('<b>unsafe</b>', 'text/html');", genericCompositionPath, 'no-restricted-syntax'],
        ['createContextualFragment', "document.createRange().createContextualFragment('<b>unsafe</b>');", genericCompositionPath, 'no-restricted-syntax'],
        ['setHTMLUnsafe', "document.body.setHTMLUnsafe('<b>unsafe</b>');", genericCompositionPath, 'no-restricted-syntax'],
    );
}
if (jsxCompositionPath !== undefined) {
    forbiddenCompositionSources.push([
        'dangerouslySetInnerHTML',
        "export const Example = () => <div dangerouslySetInnerHTML={{ __html: '<b>unsafe</b>' }} />;",
        jsxCompositionPath,
        'no-restricted-syntax',
    ]);
}
if (selectedIds.has('lit')) {
    forbiddenCompositionSources.push(
        ['unsafeHTML', "import { unsafeHTML } from 'lit/directives/unsafe-html.js'; unsafeHTML('<b>unsafe</b>');", 'src/lit/components/lit-composition-lab.ts', 'no-restricted-syntax'],
        ['unsafeStatic', "import { unsafeStatic } from 'lit/static-html.js'; unsafeStatic('<b>unsafe</b>');", 'src/lit/components/lit-composition-lab.ts', 'no-restricted-syntax'],
    );
}
if (selectedIds.has('vue')) {
    forbiddenCompositionSources.push([
        'Vue v-html',
        '<script setup lang="ts">const markup = \'<b>unsafe</b>\';</script><template><div v-html="markup" /></template>',
        'src/vue/components/CompositionLab.vue',
        'vue/no-v-html',
    ]);
}
if (selectedIds.has('svelte')) {
    forbiddenCompositionSources.push([
        'Svelte @html',
        '<script lang="ts">const markup = \'<b>unsafe</b>\';</script><div>{@html markup}</div>',
        'src/svelte/components/CompositionLab.svelte',
        'svelte/no-at-html-tags',
    ]);
}

const ignoredPaths = [
    'node_modules/example/index.js',
    'release/tamper-builder.user.js',
    'cache/remote.css',
    'dist/index.js',
    'bundle/index.js',
    '.agents/tasks/context.json',
    'temp/generated.ts',
    'build/generated.js',
    'fixture.tsbuildinfo',
    'tests/plugin/__snapshots__/generated.snap',
];

describe('ESLint repository coverage', () => {
    it.each(lintedPaths)('lints %s', async filePath => {
        const absolutePath = path.join(projectRoot, filePath);
        await expect(eslint.isPathIgnored(absolutePath)).resolves.toBe(false);
        await expect(eslint.calculateConfigForFile(absolutePath)).resolves.toBeDefined();
    });

    it.each(ignoredPaths)('ignores %s', async filePath => {
        await expect(eslint.isPathIgnored(path.join(projectRoot, filePath))).resolves.toBe(true);
    });

    it.each(frameworkRules)('enables %s rule %s', async (filePath, ruleName) => {
        const config = (await eslint.calculateConfigForFile(path.join(projectRoot, filePath))) as { rules?: Record<string, [number, ...unknown[]]> } | undefined;
        expect(config?.rules?.[ruleName]?.[0]).toBeGreaterThan(0);
    });

    it.each(compositionPaths)('accepts typed Composition source %s', async filePath => {
        const [result] = await eslint.lintFiles(path.join(projectRoot, filePath));
        expect(result?.messages).toEqual([]);
    });

    it.each(forbiddenCompositionSources)('rejects %s in Composition source', async (_name, source, filePath, ruleName) => {
        const [result] = await eslint.lintText(source, { filePath: path.join(projectRoot, filePath) });
        expect(result?.messages.some(message => message.ruleId === ruleName)).toBe(true);
    });
});
