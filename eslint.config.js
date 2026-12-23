import js from '@eslint/js';
import globals from 'globals';
import tseslint from 'typescript-eslint';
import {
    frameworkBrowserSourceFiles,
    frameworkCompositionSourceFiles,
    frameworkEslintConfigs,
    frameworkTypeProjectsAfterNode,
    frameworkTypeProjectsBeforeNode,
} from './config/framework-eslint-config.js';

const typescriptFiles = ['**/*.ts', '**/*.tsx'];
const nodeFiles = ['config/**/*.ts', 'plugin/**/*.ts', 'utils/**/*.ts', 'tests/**/*.ts', 'scripts/**/*.{js,mjs}', '*.config.{js,ts}', 'vite.config.ts'];
const typeProjects = [
    './tsconfig.app.json',
    ...frameworkTypeProjectsBeforeNode,
    './tsconfig.node.json',
    ...frameworkTypeProjectsAfterNode,
    './tsconfig.eslint.json',
];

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
        files: ['scripts/native-config-warning.mjs'],
        rules: {
            // Matching terminal escape sequences necessarily includes the ESC control character.
            'no-control-regex': 'off',
        },
    },
    {
        files: ['src/index.ts'],
        rules: {
            // This compatibility entry composes adapters checked by separate framework TSConfigs.
            '@typescript-eslint/no-unsafe-call': 'off',
            '@typescript-eslint/no-unsafe-return': 'off',
        },
    },
    {
        files: frameworkBrowserSourceFiles,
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
            // Keep the ambient declaration reference out of the runtime bundle.
            '@typescript-eslint/triple-slash-reference': 'off',
        },
    },
    {
        files: ['src/declaration/**/*.d.ts'],
        rules: {
            // Ambient declarations mirror external userscript APIs whose payloads are not type-safe.
            '@typescript-eslint/no-explicit-any': 'off',
            // Ambient globals require `var` declarations so they merge with the global scope.
            'no-var': 'off',
        },
    },
    ...frameworkEslintConfigs,
    {
        files: frameworkCompositionSourceFiles,
        rules: {
            'no-restricted-syntax': [
                'error',
                {
                    selector: "MemberExpression[property.name=/^(innerHTML|outerHTML|insertAdjacentHTML|createContextualFragment|setHTML|setHTMLUnsafe|parseHTMLUnsafe)$/]",
                    message: 'Composition components must render typed framework content, not raw markup APIs.',
                },
                {
                    selector: "JSXAttribute[name.name=/^(innerHTML|dangerouslySetInnerHTML)$/]",
                    message: 'Composition components must render typed framework content, not raw markup attributes.',
                },
                {
                    selector: "NewExpression[callee.name='DOMParser']",
                    message: 'Composition components must not parse raw markup.',
                },
                {
                    selector: 'ImportDeclaration[source.value=/unsafe-html/], ImportDeclaration[source.value=/unsafe-static/]',
                    message: 'Composition components must not import raw markup directives.',
                },
                {
                    selector: "CallExpression[callee.name=/^(unsafeHTML|unsafeStatic)$/]",
                    message: 'Composition components must not invoke raw markup directives.',
                },
            ],
        },
    },
];
