// Generated from scripts/framework-catalog.mjs for config/global-configuration.yaml.
import lit from 'eslint-plugin-lit';
import react from 'eslint-plugin-react';
import reactHooks from 'eslint-plugin-react-hooks';
import solid from 'eslint-plugin-solid';
import svelte from 'eslint-plugin-svelte';
import vue from 'eslint-plugin-vue';
import vueParser from 'vue-eslint-parser';
import globals from 'globals';
import tseslint from 'typescript-eslint';

function scope(configs, files) {
    return configs.map(config => ({ ...config, files }));
}

export const frameworkBrowserSourceFiles = ['src/**/*.{ts,tsx}', 'src/**/*.vue', 'src/**/*.svelte'];
export const frameworkCompositionSourceFiles = [
    'src/{react,preact,solid}/components/Composition*.tsx',
    'src/lit/components/lit-composition-*.ts',
    'src/vue/components/Composition*.vue',
    'src/svelte/components/Composition*.svelte',
];
export const frameworkTypeProjectsBeforeNode = [
    './tsconfig.react.json',
    './tsconfig.preact.json',
    './tsconfig.lit.json',
    './tsconfig.solid.json',
];
export const frameworkTypeProjectsAfterNode = [
    './tsconfig.vue.json',
    './tsconfig.svelte.json',
];

export const frameworkEslintConfigs = [
    ...scope(vue.configs['flat/recommended'], ['**/*.vue']),
    {
        files: ['**/*.vue'],
        languageOptions: {
            parser: vueParser,
            parserOptions: { parser: tseslint.parser, extraFileExtensions: ['.vue'] },
            globals: globals.browser,
        },
        rules: {
            'vue/attributes-order': 'off',
            'vue/html-indent': 'off',
            'vue/max-attributes-per-line': 'off',
            'vue/singleline-html-element-content-newline': 'off',
        },
    },
    {
        files: ['src/vue/components/Modal.vue'],
        rules: { 'vue/multi-word-component-names': 'off' },
    },
    ...scope(svelte.configs['flat/recommended'], ['**/*.svelte']),
    {
        files: ['**/*.svelte'],
        languageOptions: {
            parserOptions: { parser: tseslint.parser, extraFileExtensions: ['.svelte'] },
            globals: globals.browser,
        },
    },
    {
        ...react.configs.flat.recommended,
        files: ['src/{react,preact}/**/*.{ts,tsx}'],
        settings: { react: { version: 'detect' } },
    },
    { ...react.configs.flat['jsx-runtime'], files: ['src/{react,preact}/**/*.{ts,tsx}'] },
    { ...reactHooks.configs.flat.recommended, files: ['src/{react,preact}/**/*.{ts,tsx}'] },
    {
        files: ['src/{react,preact}/**/*.{ts,tsx}'],
        rules: {
            'react/prop-types': 'off',
            'react/jsx-no-target-blank': ['error', { allowReferrer: true }],
        },
    },
    {
        files: ['src/preact/**/*.{ts,tsx}'],
        rules: { 'react/no-unknown-property': ['error', { ignore: ['class'] }] },
    },
    {
        ...lit.configs['flat/recommended'],
        files: ['src/lit/**/*.ts'],
        rules: {
            ...lit.configs['flat/recommended'].rules,
            '@typescript-eslint/unbound-method': 'off',
        },
    },
    { ...solid.configs['flat/typescript'], files: ['src/solid/**/*.{ts,tsx}'] },
    { files: ['src/vue/components/Composition*.vue'], rules: { 'vue/no-v-html': 'error' } },
    { files: ['src/svelte/components/Composition*.svelte'], rules: { 'svelte/no-at-html-tags': 'error' } },
];
