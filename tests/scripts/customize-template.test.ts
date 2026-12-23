import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { afterEach, describe, expect, it } from 'vitest';
import { FRAMEWORK_CATALOG } from '../../scripts/framework-catalog.mjs';
import {
    customizeTemplate,
    getDeletionPaths,
    parseFrameworkSelection,
} from '../../scripts/customize-template.mjs';

const projectRoot = path.resolve(import.meta.dirname, '../..');
const currentPackage = JSON.parse(readFileSync(path.join(projectRoot, 'package.json'), 'utf8')) as {
    dependencies?: Record<string, string>;
    devDependencies?: Record<string, string>;
};
const currentDirectDependencies = { ...currentPackage.dependencies, ...currentPackage.devDependencies };
const temporaryDirectories: string[] = [];

function hasFrameworkDependencies(selectedIds: readonly string[]) {
    return FRAMEWORK_CATALOG
        .filter(framework => selectedIds.includes(framework.id))
        .flatMap(framework => [...framework.dependencies.runtime, ...framework.dependencies.tooling])
        .every(dependency => dependency in currentDirectDependencies);
}

function temporaryDirectory(name: string) {
    const directory = mkdtempSync(path.join(tmpdir(), `tamper-builder-${name}-`));
    temporaryDirectories.push(directory);
    return directory;
}

function writeFixtureFile(rootDirectory: string, relativePath: string, contents = `${relativePath}\n`) {
    const absolutePath = path.join(rootDirectory, relativePath);
    mkdirSync(path.dirname(absolutePath), { recursive: true });
    writeFileSync(absolutePath, contents);
}

function createCustomizationFixture() {
    const rootDirectory = temporaryDirectory('customize');
    const packageJson = JSON.parse(readFileSync(path.join(projectRoot, 'package.json'), 'utf8')) as Record<string, unknown>;
    writeFixtureFile(rootDirectory, 'package.json', `${JSON.stringify(packageJson, null, 4)}\n`);
    for (const generatedPath of [
        'config/global-configuration.yaml',
        'config/framework-vite-plugins.ts',
        'config/framework-eslint-config.js',
        'src/index.ts',
        'tsconfig.json',
        'tests/framework/selected.ts',
        'tests/framework/selected-metadata.ts',
    ]) writeFixtureFile(rootDirectory, generatedPath, 'original generated content\n');

    for (const framework of FRAMEWORK_CATALOG) {
        writeFixtureFile(rootDirectory, `src/${framework.sourceName}/fixture.txt`);
        writeFixtureFile(rootDirectory, framework.logo);
        writeFixtureFile(rootDirectory, framework.tsconfig);
        writeFixtureFile(rootDirectory, framework.testAdapter);
        for (const declaration of framework.declarations) writeFixtureFile(rootDirectory, declaration);
        for (const fixture of framework.testFixtures ?? []) writeFixtureFile(rootDirectory, fixture);
    }
    writeFixtureFile(rootDirectory, 'src/common/shared.ts', 'shared common\n');
    writeFixtureFile(rootDirectory, 'src/lifecycle/shared.ts', 'shared lifecycle\n');
    writeFixtureFile(rootDirectory, 'src/main.ts', 'shared main\n');
    writeFixtureFile(rootDirectory, 'src/declaration/tampermonkey.d.ts', 'shared declaration\n');
    return rootDirectory;
}

function directDependencies(rootDirectory: string) {
    const packageJson = JSON.parse(readFileSync(path.join(rootDirectory, 'package.json'), 'utf8')) as {
        dependencies: Record<string, string>;
        devDependencies: Record<string, string>;
    };
    return { ...packageJson.dependencies, ...packageJson.devDependencies };
}

function expectFrameworkBoundaries(rootDirectory: string, selectedIds: readonly string[]) {
    for (const framework of FRAMEWORK_CATALOG) {
        const selected = selectedIds.includes(framework.id);
        expect(existsSync(path.join(rootDirectory, `src/${framework.sourceName}`)), framework.id).toBe(selected);
        expect(existsSync(path.join(rootDirectory, framework.logo)), framework.logo).toBe(selected);
        expect(existsSync(path.join(rootDirectory, framework.tsconfig)), framework.tsconfig).toBe(selected);
        expect(existsSync(path.join(rootDirectory, framework.testAdapter)), framework.testAdapter).toBe(selected);
        for (const declaration of framework.declarations) {
            expect(existsSync(path.join(rootDirectory, declaration)), declaration).toBe(selected);
        }
        for (const fixture of framework.testFixtures ?? []) {
            expect(existsSync(path.join(rootDirectory, fixture)), fixture).toBe(selected);
        }
    }
    expect(readFileSync(path.join(rootDirectory, 'src/common/shared.ts'), 'utf8')).toBe('shared common\n');
    expect(readFileSync(path.join(rootDirectory, 'src/lifecycle/shared.ts'), 'utf8')).toBe('shared lifecycle\n');
    expect(readFileSync(path.join(rootDirectory, 'src/main.ts'), 'utf8')).toBe('shared main\n');
    expect(readFileSync(path.join(rootDirectory, 'src/declaration/tampermonkey.d.ts'), 'utf8')).toBe('shared declaration\n');
}

afterEach(() => {
    for (const directory of temporaryDirectories.splice(0)) rmSync(directory, { force: true, recursive: true });
});

describe('framework selection parsing', () => {
    it('accepts numbers, names, and both Solid aliases', () => {
        expect(parseFrameworkSelection('1, react 4')).toEqual(['vue', 'react', 'lit']);
        expect(parseFrameworkSelection('solid')).toEqual(['solid-js']);
        expect(parseFrameworkSelection('solid-js')).toEqual(['solid-js']);
        expect(parseFrameworkSelection('6')).toEqual(['solid-js']);
    });

    it('rejects empty and unknown selections before mutation', () => {
        expect(() => parseFrameworkSelection('  , ')).toThrow('Select at least one framework.');
        expect(() => parseFrameworkSelection('angular')).toThrow('Unknown framework selection: angular');

        const rootDirectory = temporaryDirectory('invalid');
        mkdirSync(path.join(rootDirectory, 'scripts'));
        copyFileSync(path.join(projectRoot, 'scripts/customize-template.mjs'), path.join(rootDirectory, 'scripts/customize-template.mjs'));
        copyFileSync(path.join(projectRoot, 'scripts/framework-catalog.mjs'), path.join(rootDirectory, 'scripts/framework-catalog.mjs'));
        writeFixtureFile(rootDirectory, 'unchanged.txt', 'unchanged\n');
        const result = spawnSync(process.execPath, [path.join(rootDirectory, 'scripts/customize-template.mjs'), '--frameworks', 'angular', '--yes'], {
            cwd: rootDirectory,
            encoding: 'utf8',
        });
        expect(result.status).toBe(1);
        expect(readFileSync(path.join(rootDirectory, 'unchanged.txt'), 'utf8')).toBe('unchanged\n');
    });

    it('cancels interactively without changing files', () => {
        const rootDirectory = temporaryDirectory('cancel');
        mkdirSync(path.join(rootDirectory, 'scripts'));
        copyFileSync(path.join(projectRoot, 'scripts/customize-template.mjs'), path.join(rootDirectory, 'scripts/customize-template.mjs'));
        copyFileSync(path.join(projectRoot, 'scripts/framework-catalog.mjs'), path.join(rootDirectory, 'scripts/framework-catalog.mjs'));
        writeFixtureFile(rootDirectory, 'unchanged.txt', 'unchanged\n');
        const result = spawnSync(process.execPath, [path.join(rootDirectory, 'scripts/customize-template.mjs'), '--frameworks', 'lit'], {
            cwd: rootDirectory,
            encoding: 'utf8',
            input: 'n\n',
        });
        expect(result.status, result.stderr).toBe(0);
        expect(result.stdout).toContain('Keeping: Lit');
        expect(result.stdout).toContain('Customization cancelled. No files were changed.');
        expect(readFileSync(path.join(rootDirectory, 'unchanged.txt'), 'utf8')).toBe('unchanged\n');
    });
});

describe('template customization', () => {
    it.runIf(hasFrameworkDependencies(['lit']))('prunes exactly to Lit and invokes npm synchronization', async () => {
        const rootDirectory = createCustomizationFixture();
        const installCalls: Array<{ rootDirectory: string; args: string[] }> = [];
        await customizeTemplate({
            rootDirectory,
            selectedIds: ['lit'],
            runInstall: (installRoot: string, args: string[]) => { installCalls.push({ rootDirectory: installRoot, args }); },
        });

        expectFrameworkBoundaries(rootDirectory, ['lit']);
        expect(getDeletionPaths(['lit'])).toEqual([
            'src/vue', 'src/assets/svg/vue.svg', 'src/declaration/vue.d.ts', 'src/vue/env.d.ts', 'tsconfig.vue.json', 'tests/framework/harness/vue.ts',
            'src/react', 'src/assets/svg/react.svg', 'src/react/env.d.ts', 'tsconfig.react.json', 'tests/framework/harness/react.ts',
            'src/preact', 'src/assets/svg/preact.svg', 'src/preact/env.d.ts', 'tsconfig.preact.json', 'tests/framework/harness/preact.ts',
            'src/svelte', 'src/assets/svg/svelte.svg', 'src/svelte/env.d.ts', 'tsconfig.svelte.json', 'tests/framework/harness/svelte.ts', 'tests/framework/fixtures/SvelteCompositionCardFixture.svelte',
            'src/solid', 'src/assets/svg/solid.svg', 'src/solid/env.d.ts', 'tsconfig.solid.json', 'tests/framework/harness/solid.ts',
        ]);
        expect(installCalls).toEqual([{ rootDirectory: realpathSync(rootDirectory), args: ['install', '--ignore-scripts', '--no-audit', '--no-fund'] }]);
        const dependencies = directDependencies(rootDirectory);
        expect(dependencies).toMatchObject({ '@lit/context': '1.1.6', lit: '3.3.3', 'eslint-plugin-lit': '2.4.0' });
        expect(dependencies).not.toHaveProperty('vue');
        expect(dependencies).not.toHaveProperty('react');
        expect(dependencies).not.toHaveProperty('eslint-plugin-react');
        expect(readFileSync(path.join(rootDirectory, 'src/index.ts'), 'utf8')).toContain('createLit(lit)');
        expect(readFileSync(path.join(rootDirectory, 'tests/framework/selected.ts'), 'utf8')).not.toContain('harness/react');
        const customizedPackage = JSON.parse(readFileSync(path.join(rootDirectory, 'package.json'), 'utf8')) as { scripts: { check: string } };
        expect(customizedPackage.scripts.check).not.toContain('npm run verify:template');
        expect(customizedPackage.scripts.check).toContain('npm run lint && npm run typecheck && npm test');
        expect(customizedPackage.scripts.check).toContain('npm run verify:builds');
    });

    it.runIf(hasFrameworkDependencies(['vue', 'react', 'svelte']))('retains Vue, React, and Svelte with shared React lint tooling', async () => {
        const rootDirectory = createCustomizationFixture();
        const installCalls: string[][] = [];
        await customizeTemplate({
            rootDirectory,
            selectedIds: ['vue', 'react', 'svelte'],
            runInstall: (_installRoot: string, args: string[]) => { installCalls.push(args); },
        });

        expectFrameworkBoundaries(rootDirectory, ['vue', 'react', 'svelte']);
        const dependencies = directDependencies(rootDirectory);
        for (const dependency of [
            'vue', 'pinia', '@vitejs/plugin-vue', 'vue-tsc',
            'react', 'react-dom', 'zustand', '@vitejs/plugin-react',
            'svelte', '@sveltejs/vite-plugin-svelte', 'svelte-check',
            'eslint-plugin-react', 'eslint-plugin-react-hooks',
        ]) expect(dependencies, dependency).toHaveProperty(dependency);
        for (const dependency of ['preact', '@preact/signals', 'lit', '@lit/context', 'solid-js', '@preact/preset-vite', 'eslint-plugin-lit', 'vite-plugin-solid']) {
            expect(dependencies, dependency).not.toHaveProperty(dependency);
        }
        expect(installCalls).toEqual([['install', '--ignore-scripts', '--no-audit', '--no-fund']]);
        expect(readFileSync(path.join(rootDirectory, 'config/global-configuration.yaml'), 'utf8')).toContain('- framework: svelte');
        expect(readFileSync(path.join(rootDirectory, 'config/framework-vite-plugins.ts'), 'utf8')).not.toContain("from '@preact/preset-vite'");
        expect(readFileSync(path.join(rootDirectory, 'tests/framework/selected.ts'), 'utf8')).toContain('createSvelteHarness');
    });

    it('rejects symbolic-link ancestors before deleting or generating files outside the project root', async () => {
        const deletionRoot = temporaryDirectory('symlink-delete');
        const externalSource = temporaryDirectory('external-source');
        writeFixtureFile(deletionRoot, 'package.json', readFileSync(path.join(projectRoot, 'package.json'), 'utf8'));
        writeFixtureFile(externalSource, 'vue/fixture.txt', 'outside vue\n');
        writeFixtureFile(externalSource, 'index.ts', 'outside index\n');
        symlinkSync(externalSource, path.join(deletionRoot, 'src'), 'dir');

        await expect(customizeTemplate({
            rootDirectory: deletionRoot,
            selectedIds: ['lit'],
            runInstall: () => undefined,
        })).rejects.toThrow('escapes the project root through a symbolic link: src/vue');
        expect(readFileSync(path.join(externalSource, 'vue/fixture.txt'), 'utf8')).toBe('outside vue\n');
        expect(readFileSync(path.join(externalSource, 'index.ts'), 'utf8')).toBe('outside index\n');

        const generationRoot = temporaryDirectory('symlink-write');
        const externalConfig = temporaryDirectory('external-config');
        writeFixtureFile(generationRoot, 'package.json', readFileSync(path.join(projectRoot, 'package.json'), 'utf8'));
        writeFixtureFile(externalConfig, 'global-configuration.yaml', 'outside config\n');
        symlinkSync(externalConfig, path.join(generationRoot, 'config'), 'dir');

        await expect(customizeTemplate({
            rootDirectory: generationRoot,
            selectedIds: FRAMEWORK_CATALOG.map(framework => framework.id),
            runInstall: () => undefined,
        })).rejects.toThrow('escapes the project root through a symbolic link: config/global-configuration.yaml');
        expect(readFileSync(path.join(externalConfig, 'global-configuration.yaml'), 'utf8')).toBe('outside config\n');

        const danglingGenerationRoot = temporaryDirectory('dangling-symlink-write');
        const externalTargetRoot = temporaryDirectory('missing-external-target');
        const externalTarget = path.join(externalTargetRoot, 'generated.yaml');
        writeFixtureFile(danglingGenerationRoot, 'package.json', readFileSync(path.join(projectRoot, 'package.json'), 'utf8'));
        mkdirSync(path.join(danglingGenerationRoot, 'config'), { recursive: true });
        symlinkSync(externalTarget, path.join(danglingGenerationRoot, 'config/global-configuration.yaml'), 'file');

        await expect(customizeTemplate({
            rootDirectory: danglingGenerationRoot,
            selectedIds: FRAMEWORK_CATALOG.map(framework => framework.id),
            runInstall: () => undefined,
        })).rejects.toThrow('escapes the project root through a symbolic link: config/global-configuration.yaml');
        expect(existsSync(externalTarget)).toBe(false);
    });
});
