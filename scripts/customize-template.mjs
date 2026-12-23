import { spawnSync } from 'node:child_process';
import { realpathSync } from 'node:fs';
import { readFile, realpath, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createInterface } from 'node:readline/promises';
import {
    FRAMEWORK_CATALOG,
    SHARED_TOOLING_DEPENDENCY_OWNERS,
    getFrameworkRecord,
} from './framework-catalog.mjs';

const selectionAliases = new Map(
    FRAMEWORK_CATALOG.flatMap((framework, index) => [
        [String(index + 1), framework.id],
        [framework.id, framework.id],
        [framework.sourceName, framework.id],
    ]),
);
selectionAliases.set('solid', 'solid-js');

export function parseFrameworkSelection(value) {
    const tokens = value.trim().toLowerCase().split(/[\s,]+/u).filter(Boolean);
    if (tokens.length === 0) throw new Error('Select at least one framework.');

    const selectedIds = [];
    for (const token of tokens) {
        const id = selectionAliases.get(token);
        if (id === undefined) throw new Error(`Unknown framework selection: ${token}`);
        if (!selectedIds.includes(id)) selectedIds.push(id);
    }
    return selectedIds;
}

export function getDeletionPaths(selectedIds) {
    const selected = new Set(selectedIds);
    return FRAMEWORK_CATALOG
        .filter(framework => !selected.has(framework.id))
        .flatMap(framework => [
            `src/${framework.sourceName}`,
            framework.logo,
            ...framework.declarations,
            framework.tsconfig,
            framework.testAdapter,
            ...(framework.testFixtures ?? []),
        ]);
}

function isWithinRoot(canonicalRoot, candidatePath) {
    const relative = path.relative(canonicalRoot, candidatePath);
    return relative === '' || (relative !== '..' && !relative.startsWith(`..${path.sep}`) && !path.isAbsolute(relative));
}

async function resolveWithinRoot(canonicalRoot, relativePath, fileSystem) {
    if (path.isAbsolute(relativePath)) throw new Error(`Template path must be relative: ${relativePath}`);
    const absolutePath = path.resolve(canonicalRoot, relativePath);
    if (!isWithinRoot(canonicalRoot, absolutePath) || absolutePath === canonicalRoot) {
        throw new Error(`Template path escapes the project root: ${relativePath}`);
    }

    let existingAncestor = absolutePath;
    while (true) {
        try {
            const canonicalAncestor = await fileSystem.realpath(existingAncestor);
            if (!isWithinRoot(canonicalRoot, canonicalAncestor)) {
                throw new Error(`Template path escapes the project root through a symbolic link: ${relativePath}`);
            }
            return absolutePath;
        } catch (error) {
            if (error instanceof Error && 'code' in error && (error.code === 'ENOENT' || error.code === 'ENOTDIR')) {
                const parent = path.dirname(existingAncestor);
                if (parent === existingAncestor) throw error;
                existingAncestor = parent;
                continue;
            }
            throw error;
        }
    }
}

function formatStringArray(values) {
    return `[${values.map(value => `'${value}'`).join(', ')}]`;
}

function buildGlobalConfiguration(frameworks) {
    return `${frameworks.map(framework => [
        `- framework: ${framework.id}`,
        `  nickname: ${framework.sourceName}`,
        `  componentsFilesPaths: src/${framework.sourceName}/components`,
    ].join('\n')).join('\n')}\n`;
}

function buildEntry(frameworks) {
    const names = frameworks.map(framework => framework.sourceName);
    return `import './assets/css/global.css';

import './assets/css/index.less';
import './assets/css/index.sass';
import './assets/css/index.stylus';

${frameworks.map(framework => `import { ${framework.entryFactory} } from './${framework.sourceName}';`).join('\n')}

import { beforeMountEvent, afterMountEvent } from './lifecycle/mountEvent';
import { createDivAppElement, getMultiDivAppElement } from './common/utils/elementAdvanced';
import { startMain } from './main';

createDivAppElement(${formatStringArray(names)});
const [${names.join(', ')}] = getMultiDivAppElement(${formatStringArray(names)});

void startMain(
    {
        beforeMount: beforeMountEvent,
        mounts: [
${frameworks.map(framework => `            () => void ${framework.entryFactory}(${framework.sourceName}),`).join('\n')}
        ],
        afterMount: afterMountEvent,
    },
    error => console.error('TamperBuilder failed to initialize.', error),
);
`;
}

function buildTsconfig(frameworks) {
    return `${JSON.stringify({
        files: [],
        references: [
            ...frameworks.map(framework => ({ path: `./${framework.tsconfig}` })),
            { path: './tsconfig.app.json' },
            { path: './tsconfig.node.json' },
        ],
    }, null, 4)}\n`;
}

function buildVitePlugins(frameworks) {
    const pluginFrameworks = frameworks.filter(framework => framework.vite !== null);
    const imports = pluginFrameworks.map(framework => framework.vite.import).join('\n');
    const factories = pluginFrameworks.map(framework => {
        if (framework.id === 'preact') {
            return `    preact: test => preact(test
        ? { include: ['src/preact/**/*.{tsx,ts,jsx,js}'], reactAliasesEnabled: false, babel: {} }
        : { include: ['src/preact/**/*.{tsx,ts,jsx,js}'] }),`;
        }
        return `    ${framework.id.includes('-') ? `'${framework.id}'` : framework.id}: () => ${framework.vite.plugin},`;
    }).join('\n');

    return `// Generated from scripts/framework-catalog.mjs for config/global-configuration.yaml.
${imports}${imports ? '\n' : ''}import type { PluginOption } from 'vite';
import type { FrameworkConfiguration, SupportedFramework } from './getParameters.ts';

const selectedPluginFactories: Partial<Record<SupportedFramework, (test: boolean) => PluginOption>> = {
${factories}
};

export function createSelectedFrameworkPlugins(frameworks?: readonly FrameworkConfiguration[], test = false): PluginOption[] {
    const selected = frameworks?.map(configuration => configuration.framework) ?? ${formatStringArray(frameworks.map(framework => framework.id))};
    return selected.flatMap(framework => {
        const createPlugin = selectedPluginFactories[framework];
        return createPlugin === undefined ? [] : [createPlugin(test)];
    });
}
`;
}

function buildEslintConfig(frameworks) {
    const selectedIds = new Set(frameworks.map(framework => framework.id));
    const hasReactLint = selectedIds.has('react') || selectedIds.has('preact');
    const hasComponentParser = selectedIds.has('vue') || selectedIds.has('svelte');
    const imports = [];
    if (selectedIds.has('lit')) imports.push("import lit from 'eslint-plugin-lit';");
    if (hasReactLint) imports.push("import react from 'eslint-plugin-react';", "import reactHooks from 'eslint-plugin-react-hooks';");
    if (selectedIds.has('solid-js')) imports.push("import solid from 'eslint-plugin-solid';");
    if (selectedIds.has('svelte')) imports.push("import svelte from 'eslint-plugin-svelte';");
    if (selectedIds.has('vue')) imports.push("import vue from 'eslint-plugin-vue';", "import vueParser from 'vue-eslint-parser';");
    if (hasComponentParser) imports.push("import globals from 'globals';", "import tseslint from 'typescript-eslint';");

    const sourceFiles = ['src/**/*.ts'];
    if (frameworks.some(framework => ['react', 'preact', 'solid-js'].includes(framework.id))) sourceFiles.push('src/**/*.tsx');
    if (selectedIds.has('vue')) sourceFiles.push('src/**/*.vue');
    if (selectedIds.has('svelte')) sourceFiles.push('src/**/*.svelte');
    const beforeNode = frameworks.filter(framework => !['vue', 'svelte'].includes(framework.id)).map(framework => `./${framework.tsconfig}`);
    const afterNode = frameworks.filter(framework => ['vue', 'svelte'].includes(framework.id)).map(framework => `./${framework.tsconfig}`);
    const configs = [];

    if (selectedIds.has('vue')) {
        configs.push(`    ...scope(vue.configs['flat/recommended'], ['**/*.vue']),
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
    },`);
    }
    if (selectedIds.has('svelte')) {
        configs.push(`    ...scope(svelte.configs['flat/recommended'], ['**/*.svelte']),
    {
        files: ['**/*.svelte'],
        languageOptions: {
            parserOptions: { parser: tseslint.parser, extraFileExtensions: ['.svelte'] },
            globals: globals.browser,
        },
    },`);
    }
    if (hasReactLint) {
        const sourceNames = frameworks.filter(framework => ['react', 'preact'].includes(framework.id)).map(framework => framework.sourceName);
        const sourcePattern = sourceNames.length === 1 ? sourceNames[0] : `{${sourceNames.join(',')}}`;
        configs.push(`    {
        ...react.configs.flat.recommended,
        files: ['src/${sourcePattern}/**/*.{ts,tsx}'],
        settings: { react: { version: 'detect' } },
    },
    { ...react.configs.flat['jsx-runtime'], files: ['src/${sourcePattern}/**/*.{ts,tsx}'] },
    { ...reactHooks.configs.flat.recommended, files: ['src/${sourcePattern}/**/*.{ts,tsx}'] },
    {
        files: ['src/${sourcePattern}/**/*.{ts,tsx}'],
        rules: {
            'react/prop-types': 'off',
            'react/jsx-no-target-blank': ['error', { allowReferrer: true }],
        },
    },`);
    }
    if (selectedIds.has('preact')) {
        configs.push(`    {
        files: ['src/preact/**/*.{ts,tsx}'],
        rules: { 'react/no-unknown-property': ['error', { ignore: ['class'] }] },
    },`);
    }
    if (selectedIds.has('lit')) {
        configs.push(`    {
        ...lit.configs['flat/recommended'],
        files: ['src/lit/**/*.ts'],
        rules: {
            ...lit.configs['flat/recommended'].rules,
            '@typescript-eslint/unbound-method': 'off',
        },
    },`);
    }
    if (selectedIds.has('solid-js')) configs.push("    { ...solid.configs['flat/typescript'], files: ['src/solid/**/*.{ts,tsx}'] },");
    if (selectedIds.has('vue')) configs.push("    { files: ['src/vue/components/Composition*.vue'], rules: { 'vue/no-v-html': 'error' } },");
    if (selectedIds.has('svelte')) configs.push("    { files: ['src/svelte/components/Composition*.svelte'], rules: { 'svelte/no-at-html-tags': 'error' } },");

    const scopeFunction = hasComponentParser ? `
function scope(configs, files) {
    return configs.map(config => ({ ...config, files }));
}
` : '';
    return `// Generated from scripts/framework-catalog.mjs for config/global-configuration.yaml.
${imports.join('\n')}
${scopeFunction}
export const frameworkBrowserSourceFiles = ${formatStringArray(sourceFiles)};
export const frameworkCompositionSourceFiles = ${formatStringArray(frameworks.flatMap(framework => framework.compositionPaths))};
export const frameworkTypeProjectsBeforeNode = ${formatStringArray(beforeNode)};
export const frameworkTypeProjectsAfterNode = ${formatStringArray(afterNode)};

export const frameworkEslintConfigs = [
${configs.join('\n')}
];
`;
}

function buildSelectedTests(frameworks) {
    const imports = [...frameworks]
        .sort((left, right) => left.sourceName.localeCompare(right.sourceName))
        .map(framework => `import { create${framework.displayName}Harness, ${framework.sourceName}CompositionCase } from './harness/${framework.sourceName}';`)
        .join('\n');
    return `// Generated from scripts/framework-catalog.mjs for config/global-configuration.yaml.
${imports}

export { frameworkIdentities, selectedFrameworks } from './selected-metadata';

export const harnessFactories = [${frameworks.map(framework => `create${framework.displayName}Harness`).join(', ')}];
export const compositionCases = [${frameworks.map(framework => `${framework.sourceName}CompositionCase`).join(', ')}];
`;
}

function buildSelectedMetadata(frameworks) {
    const records = frameworks.map(framework => `    { id: '${framework.id}', sourceName: '${framework.sourceName}', displayName: '${framework.displayName}', launcherColor: '${framework.launcherColor}', lintPath: '${framework.eslint.lintPath}', lintRule: '${framework.eslint.rule}', compositionPaths: ${formatStringArray(framework.compositionPaths)} },`).join('\n');
    return `// Generated from scripts/framework-catalog.mjs for config/global-configuration.yaml.
export const selectedFrameworks = [
${records}
] as const;

export const frameworkIdentities = selectedFrameworks.map(framework => framework.sourceName);
`;
}

function prunePackage(packageJson, selectedIds) {
    const selected = new Set(selectedIds);
    const dependencyOwners = new Map();
    for (const framework of FRAMEWORK_CATALOG) {
        for (const dependency of [...framework.dependencies.runtime, ...framework.dependencies.tooling]) {
            const owners = dependencyOwners.get(dependency) ?? [];
            owners.push(framework.id);
            dependencyOwners.set(dependency, owners);
        }
    }
    for (const [dependency, owners] of Object.entries(SHARED_TOOLING_DEPENDENCY_OWNERS)) {
        dependencyOwners.set(dependency, owners);
    }

    for (const dependencies of [packageJson.dependencies, packageJson.devDependencies]) {
        if (dependencies === undefined) continue;
        for (const [dependency, owners] of dependencyOwners) {
            if (!owners.some(owner => selected.has(owner))) delete dependencies[dependency];
        }
    }

    const checkScript = packageJson.scripts?.check;
    if (typeof checkScript === 'string') {
        packageJson.scripts.check = checkScript
            .split(' && ')
            .filter(command => command !== 'npm run verify:template')
            .join(' && ');
    }
    return packageJson;
}

function defaultInstall(rootDirectory) {
    const args = ['install', '--ignore-scripts', '--no-audit', '--no-fund'];
    const result = spawnSync('npm', args, {
        cwd: rootDirectory,
        encoding: 'utf8',
        shell: process.platform === 'win32',
        stdio: 'inherit',
    });
    if (result.error !== undefined) throw result.error;
    if (result.status !== 0) throw new Error(`npm ${args.join(' ')} exited with status ${result.status ?? 'unknown'}.`);
}

export async function customizeTemplate({ rootDirectory, selectedIds, fileSystem = { readFile, realpath, rm, writeFile }, runInstall = defaultInstall }) {
    const frameworks = selectedIds.map(id => {
        const framework = getFrameworkRecord(id);
        if (framework === undefined) throw new Error(`Unknown framework: ${id}`);
        return framework;
    });
    if (frameworks.length === 0) throw new Error('Select at least one framework.');
    if (new Set(frameworks).size !== frameworks.length) throw new Error('Framework selections must be unique.');

    const canonicalRoot = await fileSystem.realpath(path.resolve(rootDirectory));
    const packagePath = await resolveWithinRoot(canonicalRoot, 'package.json', fileSystem);
    const packageJson = prunePackage(JSON.parse(await fileSystem.readFile(packagePath, 'utf8')), selectedIds);
    const generatedFiles = new Map([
        ['config/global-configuration.yaml', buildGlobalConfiguration(frameworks)],
        ['src/index.ts', buildEntry(frameworks)],
        ['tsconfig.json', buildTsconfig(frameworks)],
        ['config/framework-vite-plugins.ts', buildVitePlugins(frameworks)],
        ['config/framework-eslint-config.js', buildEslintConfig(frameworks)],
        ['tests/framework/selected.ts', buildSelectedTests(frameworks)],
        ['tests/framework/selected-metadata.ts', buildSelectedMetadata(frameworks)],
        ['package.json', `${JSON.stringify(packageJson, null, 4)}\n`],
    ]);

    for (const relativePath of getDeletionPaths(selectedIds)) {
        const deletionPath = await resolveWithinRoot(canonicalRoot, relativePath, fileSystem);
        await fileSystem.rm(deletionPath, { force: true, recursive: true });
    }
    for (const [relativePath, contents] of generatedFiles) {
        const generatedPath = await resolveWithinRoot(canonicalRoot, relativePath, fileSystem);
        await fileSystem.writeFile(generatedPath, contents, 'utf8');
    }
    await runInstall(canonicalRoot, ['install', '--ignore-scripts', '--no-audit', '--no-fund']);
}

function parseArguments(args) {
    let frameworks;
    let yes = false;
    for (let index = 0; index < args.length; index += 1) {
        const argument = args[index];
        if (argument === '--yes') {
            yes = true;
        } else if (argument === '--frameworks') {
            if (frameworks !== undefined) throw new Error('--frameworks may only be provided once.');
            frameworks = args[index + 1];
            if (frameworks === undefined) throw new Error('--frameworks requires a comma-separated value.');
            index += 1;
        } else {
            throw new Error(`Unknown option: ${argument}`);
        }
    }
    return { frameworks, yes };
}

async function main() {
    const options = parseArguments(process.argv.slice(2));
    const readline = createInterface({ input: process.stdin, output: process.stdout });
    try {
        let selection = options.frameworks;
        if (selection === undefined) {
            console.log('Available frameworks:');
            FRAMEWORK_CATALOG.forEach((framework, index) => console.log(`  ${index + 1}. ${framework.displayName}`));
            selection = await readline.question('Select one or more frameworks by number or name (comma-separated): ');
        }
        const selectedIds = parseFrameworkSelection(selection);
        const selectedNames = selectedIds.map(id => getFrameworkRecord(id).displayName);
        const deletionPaths = getDeletionPaths(selectedIds);
        console.log(`Keeping: ${selectedNames.join(', ')}`);
        console.log('The following framework-specific paths will be deleted:');
        deletionPaths.forEach(relativePath => console.log(`  - ${relativePath}`));

        let confirmed = options.yes;
        if (!confirmed) {
            const answer = (await readline.question('Continue? [y/N] ')).trim().toLowerCase();
            confirmed = answer === 'y' || answer === 'yes';
        }
        if (!confirmed) {
            console.log('Customization cancelled. No files were changed.');
            return;
        }

        await customizeTemplate({ rootDirectory: path.resolve(import.meta.dirname, '..'), selectedIds });
        console.log(`Template customized for: ${selectedNames.join(', ')}`);
    } finally {
        readline.close();
    }
}

if (process.argv[1] !== undefined && realpathSync(process.argv[1]) === realpathSync(fileURLToPath(import.meta.url))) {
    main().catch(error => {
        console.error(error instanceof Error ? error.message : error);
        process.exitCode = 1;
    });
}
