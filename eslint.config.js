import js from '@eslint/js';
import globals from 'globals';
import tseslint from 'typescript-eslint';

const typescriptFiles = ['**/*.ts', '**/*.tsx'];
const nodeFiles = ['config/**/*.ts', 'plugin/**/*.ts', 'utils/**/*.ts', 'tests/**/*.ts', 'scripts/**/*.{js,mjs}', '*.config.{js,ts}', 'vite.config.ts'];
const typeProjects = ['./tsconfig.app.json', './tsconfig.node.json', './tsconfig.eslint.json'];

function scope(configs, files) {
    return configs.map(config => ({ ...config, files }));
}

export default [
    {
        ignores: [
            '**/node_modules/**',
            '**/release/**',
            '**/cache/**',
            '**/dist/**',
            '**/bundle/**',
            '**/.agents/**',
            '**/temp/**',
            '**/build/**',
            '**/*.tsbuildinfo',
            'tests/plugin/__snapshots__/**',
            'src/vue/**',
            'src/react/**',
            'src/preact/**',
            'src/lit/**',
            'src/svelte/**',
            'src/solid/**',
        ],
    },
    {
        ...js.configs.recommended,
        files: ['**/*.js', '**/*.mjs'],
        languageOptions: {
            ...js.configs.recommended.languageOptions,
            globals: globals.node,
        },
    },
    ...scope(tseslint.configs.recommendedTypeChecked, typescriptFiles).map(config => ({
        ...config,
        languageOptions: {
            ...config.languageOptions,
            parserOptions: {
                ...config.languageOptions?.parserOptions,
                project: typeProjects,
                tsconfigRootDir: import.meta.dirname,
            },
        },
    })),
    {
        files: ['src/**/*.ts'],
        languageOptions: { globals: globals.browser },
    },
    {
        files: nodeFiles,
        languageOptions: { globals: globals.node },
    },
    {
        files: ['tests/**/*.ts'],
        languageOptions: { globals: { ...globals.node, ...globals.browser, ...globals.vitest } },
    },
    {
        files: ['src/common/utils/tamperMonkeyFunction.ts'],
        languageOptions: {
            globals: {
                GM_xmlhttpRequest: 'readonly',
                unsafeWindow: 'readonly',
            },
        },
        rules: {
            '@typescript-eslint/triple-slash-reference': 'off',
        },
    },
    {
        files: ['src/declaration/**/*.d.ts'],
        rules: {
            '@typescript-eslint/no-explicit-any': 'off',
            'no-var': 'off',
        },
    },
];
