export const FRAMEWORK_CATALOG = [
    {
        id: 'vue',
        sourceName: 'vue',
        displayName: 'Vue',
        tsconfig: 'tsconfig.vue.json',
        logo: 'src/assets/svg/vue.svg',
        declarations: ['src/declaration/vue.d.ts', 'src/vue/env.d.ts'],
        dependencies: {
            runtime: ['pinia', 'vue'],
            tooling: ['@vitejs/plugin-vue', 'eslint-plugin-vue', 'vue-eslint-parser', 'vue-tsc'],
        },
        vite: { import: "import vue from '@vitejs/plugin-vue';", plugin: 'vue()' },
        eslint: { imports: ['eslint-plugin-vue', 'vue-eslint-parser'], lintPath: 'src/vue/App.vue', rule: 'vue/attribute-hyphenation' },
        testAdapter: 'tests/framework/harness/vue.ts',
        modulePatterns: ['/src/vue/', '/node_modules/vue/', '/node_modules/@vue/', '/node_modules/pinia/'],
    },
    {
        id: 'react',
        sourceName: 'react',
        displayName: 'React',
        tsconfig: 'tsconfig.react.json',
        logo: 'src/assets/svg/react.svg',
        declarations: ['src/react/env.d.ts'],
        dependencies: {
            runtime: ['react', 'react-dom', 'zustand'],
            tooling: ['@types/react', '@types/react-dom', '@vitejs/plugin-react', 'eslint-plugin-react', 'eslint-plugin-react-hooks'],
        },
        vite: { import: "import react from '@vitejs/plugin-react';", plugin: "react({ include: ['src/react/**/*.{tsx,ts,jsx,js}'] })" },
        eslint: { imports: ['eslint-plugin-react', 'eslint-plugin-react-hooks'], lintPath: 'src/react/App.tsx', rule: 'react/jsx-key' },
        testAdapter: 'tests/framework/harness/react.ts',
        modulePatterns: ['/src/react/', '/node_modules/react/', '/node_modules/react-dom/', '/node_modules/zustand/'],
    },
    {
        id: 'preact',
        sourceName: 'preact',
        displayName: 'Preact',
        tsconfig: 'tsconfig.preact.json',
        logo: 'src/assets/svg/preact.svg',
        declarations: ['src/preact/env.d.ts'],
        dependencies: {
            runtime: ['@preact/signals', 'preact'],
            tooling: ['@preact/preset-vite', 'eslint-plugin-react', 'eslint-plugin-react-hooks'],
        },
        vite: { import: "import preact from '@preact/preset-vite';", plugin: "preact({ include: ['src/preact/**/*.{tsx,ts,jsx,js}'] })" },
        eslint: { imports: ['eslint-plugin-react', 'eslint-plugin-react-hooks'], lintPath: 'src/preact/App.tsx', rule: 'react/no-unknown-property' },
        testAdapter: 'tests/framework/harness/preact.ts',
        modulePatterns: ['/src/preact/', '/node_modules/preact/', '/node_modules/@preact/'],
    },
    {
        id: 'lit',
        sourceName: 'lit',
        displayName: 'Lit',
        tsconfig: 'tsconfig.lit.json',
        logo: 'src/assets/svg/lit.svg',
        declarations: ['src/lit/env.d.ts'],
        dependencies: {
            runtime: ['@lit/context', 'lit'],
            tooling: ['eslint-plugin-lit'],
        },
        vite: null,
        eslint: { imports: ['eslint-plugin-lit'], lintPath: 'src/lit/index.ts', rule: 'lit/no-invalid-html' },
        testAdapter: 'tests/framework/harness/lit.ts',
        modulePatterns: ['/src/lit/', '/node_modules/lit/', '/node_modules/@lit/', '/node_modules/lit-element/', '/node_modules/lit-html/'],
    },
    {
        id: 'svelte',
        sourceName: 'svelte',
        displayName: 'Svelte',
        tsconfig: 'tsconfig.svelte.json',
        logo: 'src/assets/svg/svelte.svg',
        declarations: ['src/svelte/env.d.ts'],
        dependencies: {
            runtime: [],
            tooling: ['@sveltejs/vite-plugin-svelte', 'eslint-plugin-svelte', 'svelte', 'svelte-check'],
        },
        vite: { import: "import { svelte, vitePreprocess } from '@sveltejs/vite-plugin-svelte';", plugin: 'svelte({ preprocess: vitePreprocess() })' },
        eslint: { imports: ['eslint-plugin-svelte'], lintPath: 'src/svelte/App.svelte', rule: 'svelte/no-at-html-tags' },
        testAdapter: 'tests/framework/harness/svelte.ts',
        modulePatterns: ['/src/svelte/', '/node_modules/svelte/'],
    },
    {
        id: 'solid-js',
        sourceName: 'solid',
        displayName: 'Solid',
        tsconfig: 'tsconfig.solid.json',
        logo: 'src/assets/svg/solid.svg',
        declarations: ['src/solid/env.d.ts'],
        dependencies: {
            runtime: ['solid-js'],
            tooling: ['eslint-plugin-solid', 'vite-plugin-solid'],
        },
        vite: { import: "import solid from 'vite-plugin-solid';", plugin: "solid({ include: ['src/solid/**/*.{tsx,ts,jsx,js}'] })" },
        eslint: { imports: ['eslint-plugin-solid'], lintPath: 'src/solid/index.tsx', rule: 'solid/no-react-deps' },
        testAdapter: 'tests/framework/harness/solid.ts',
        modulePatterns: ['/src/solid/', '/node_modules/solid-js/'],
    },
];

export const SHARED_TOOLING_DEPENDENCY_OWNERS = {
    'eslint-plugin-react': ['react', 'preact'],
    'eslint-plugin-react-hooks': ['react', 'preact'],
};

export function getFrameworkRecord(id) {
    return FRAMEWORK_CATALOG.find(framework => framework.id === id);
}
