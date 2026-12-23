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
            tooling: ['@vitejs/plugin-vue', 'vue-tsc'],
        },
        vite: { import: "import vue from '@vitejs/plugin-vue';", plugin: 'vue()' },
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
            tooling: ['@types/react', '@types/react-dom', '@vitejs/plugin-react'],
        },
        vite: { import: "import react from '@vitejs/plugin-react';", plugin: "react({ include: ['src/react/**/*.{tsx,ts,jsx,js}'] })" },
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
            tooling: ['@preact/preset-vite'],
        },
        vite: { import: "import preact from '@preact/preset-vite';", plugin: "preact({ include: ['src/preact/**/*.{tsx,ts,jsx,js}'] })" },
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
            tooling: [],
        },
        vite: null,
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
            tooling: ['@sveltejs/vite-plugin-svelte', 'svelte', 'svelte-check'],
        },
        vite: { import: "import { svelte, vitePreprocess } from '@sveltejs/vite-plugin-svelte';", plugin: 'svelte({ preprocess: vitePreprocess() })' },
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
            tooling: ['vite-plugin-solid'],
        },
        vite: { import: "import solid from 'vite-plugin-solid';", plugin: "solid({ include: ['src/solid/**/*.{tsx,ts,jsx,js}'] })" },
    },
];

export function getFrameworkRecord(id) {
    return FRAMEWORK_CATALOG.find(framework => framework.id === id);
}
