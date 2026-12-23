// Generated from scripts/framework-catalog.mjs for config/global-configuration.yaml.
import preact from '@preact/preset-vite';
import { svelte, vitePreprocess } from '@sveltejs/vite-plugin-svelte';
import react from '@vitejs/plugin-react';
import vue from '@vitejs/plugin-vue';
import solid from 'vite-plugin-solid';
import type { PluginOption } from 'vite';
import type { FrameworkConfiguration, SupportedFramework } from './getParameters.ts';

const selectedPluginFactories: Partial<Record<SupportedFramework, (test: boolean) => PluginOption>> = {
    vue: () => vue(),
    react: () => react({ include: ['src/react/**/*.{tsx,ts,jsx,js}'] }),
    preact: test => preact(test
        ? { include: ['src/preact/**/*.{tsx,ts,jsx,js}'], reactAliasesEnabled: false, babel: {} }
        : { include: ['src/preact/**/*.{tsx,ts,jsx,js}'] }),
    svelte: () => svelte({ preprocess: vitePreprocess() }),
    'solid-js': () => solid({ include: ['src/solid/**/*.{tsx,ts,jsx,js}'] }),
};

export function createSelectedFrameworkPlugins(frameworks?: readonly FrameworkConfiguration[], test = false): PluginOption[] {
    const selected = frameworks?.map(configuration => configuration.framework) ?? ['vue', 'react', 'preact', 'lit', 'svelte', 'solid-js'];
    return selected.flatMap(framework => {
        const createPlugin = selectedPluginFactories[framework];
        return createPlugin === undefined ? [] : [createPlugin(test)];
    });
}
