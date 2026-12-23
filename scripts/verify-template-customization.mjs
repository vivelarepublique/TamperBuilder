import { spawnSync } from 'node:child_process';
import { cpSync, existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { FRAMEWORK_CATALOG, SHARED_TOOLING_DEPENDENCY_OWNERS } from './framework-catalog.mjs';
import { getDeletionPaths } from './customize-template.mjs';

const projectRoot = path.resolve(import.meta.dirname, '..');
const temporaryRoot = mkdtempSync(path.join(tmpdir(), 'tamper-builder-template-'));
const excludedTopLevelPaths = new Set(['.git', '.agents', 'node_modules', 'release', 'cache']);
const localCssRelativePath = 'tests/fixtures/css/safe.min.css';

function run(rootDirectory, command, args, environment = {}) {
    const result = spawnSync(command, args, {
        cwd: rootDirectory,
        encoding: 'utf8',
        env: { ...process.env, ...environment },
        shell: process.platform === 'win32',
        stdio: 'inherit',
    });
    if (result.error !== undefined) throw result.error;
    if (result.status !== 0) throw new Error(`${command} ${args.join(' ')} exited with status ${result.status ?? 'unknown'}.`);
}

function capture(rootDirectory, command, args) {
    const result = spawnSync(command, args, { cwd: rootDirectory, encoding: 'utf8', shell: process.platform === 'win32' });
    if (result.error !== undefined) throw result.error;
    if (result.status !== 0) throw new Error(`${command} ${args.join(' ')} failed:\n${result.stderr}`);
    return result.stdout;
}

function copyCheckout(destination) {
    cpSync(projectRoot, destination, {
        recursive: true,
        filter(source) {
            const relativePath = path.relative(projectRoot, source);
            if (relativePath === '') return true;
            return !excludedTopLevelPaths.has(relativePath.split(path.sep)[0]);
        },
    });
}

function assert(condition, message) {
    if (!condition) throw new Error(message);
}

function assertCustomizedBoundaries(rootDirectory, selectedIds) {
    const selected = new Set(selectedIds);
    for (const framework of FRAMEWORK_CATALOG) {
        const frameworkPaths = [
            `src/${framework.sourceName}`,
            framework.logo,
            framework.tsconfig,
            framework.testAdapter,
            ...framework.declarations,
            ...(framework.testFixtures ?? []),
        ];
        for (const relativePath of frameworkPaths) {
            assert(existsSync(path.join(rootDirectory, relativePath)) === selected.has(framework.id),
                `${relativePath} has the wrong retained/deleted state.`);
        }
    }
    for (const sharedPath of ['src/common', 'src/lifecycle', 'src/main.ts', 'src/declaration/tampermonkey.d.ts', 'plugin']) {
        assert(existsSync(path.join(rootDirectory, sharedPath)), `Shared path was removed: ${sharedPath}`);
    }

    const packageJson = JSON.parse(readFileSync(path.join(rootDirectory, 'package.json'), 'utf8'));
    assert(!packageJson.scripts?.check?.includes('npm run verify:template'),
        'Customized check script still invokes the full-template maintainer gate.');
    assert(packageJson.scripts?.check?.includes('npm run verify:builds'),
        'Customized check script no longer verifies project builds.');
    const packageLock = JSON.parse(readFileSync(path.join(rootDirectory, 'package-lock.json'), 'utf8'));
    const rootLockPackage = packageLock.packages?.[''];
    assert(rootLockPackage !== undefined, 'package-lock.json has no root package record.');
    for (const section of ['dependencies', 'devDependencies']) {
        assert(JSON.stringify(packageJson[section] ?? {}) === JSON.stringify(rootLockPackage[section] ?? {}),
            `package.json and package-lock.json disagree in ${section}.`);
    }

    const ownersByDependency = new Map();
    for (const framework of FRAMEWORK_CATALOG) {
        for (const dependency of [...framework.dependencies.runtime, ...framework.dependencies.tooling]) {
            const owners = ownersByDependency.get(dependency) ?? [];
            owners.push(framework.id);
            ownersByDependency.set(dependency, owners);
        }
    }
    for (const [dependency, owners] of Object.entries(SHARED_TOOLING_DEPENDENCY_OWNERS)) ownersByDependency.set(dependency, owners);
    const directDependencies = { ...packageJson.dependencies, ...packageJson.devDependencies };
    for (const [dependency, owners] of ownersByDependency) {
        const expected = owners.some(owner => selected.has(owner));
        assert((dependency in directDependencies) === expected, `${dependency} has the wrong direct dependency ownership.`);
    }

    const configuredIds = [...readFileSync(path.join(rootDirectory, 'config/global-configuration.yaml'), 'utf8').matchAll(/^- framework: (.+)$/gmu)]
        .map(match => match[1]);
    assert(JSON.stringify(configuredIds) === JSON.stringify(selectedIds), 'Generated framework configuration has the wrong selection.');
    for (const deletedPath of getDeletionPaths(selectedIds)) {
        assert(!existsSync(path.join(rootDirectory, deletedPath)), `Expected deleted path still exists: ${deletedPath}`);
    }
}

function verifyScenario(name, selectedIds) {
    const fixtureRoot = path.join(temporaryRoot, name);
    copyCheckout(fixtureRoot);
    console.log(`\n=== Verifying ${name}: ${selectedIds.join(', ')} ===`);
    run(fixtureRoot, 'npm', ['run', 'customize', '--', '--frameworks', selectedIds.join(','), '--yes']);
    assertCustomizedBoundaries(fixtureRoot, selectedIds);
    run(fixtureRoot, 'npm', ['ci', '--ignore-scripts', '--no-audit', '--no-fund']);
    const environment = { TAMPER_BUILDER_CSS_ENTRY: path.join(fixtureRoot, localCssRelativePath) };
    run(fixtureRoot, 'npm', ['run', 'check'], environment);
    console.log(`Verified ${name} customization.`);
}

const initialStatus = capture(projectRoot, 'git', ['status', '--short']);
try {
    verifyScenario('lit-only', ['lit']);
    verifyScenario('vue-react-svelte', ['vue', 'react', 'svelte']);
    const finalStatus = capture(projectRoot, 'git', ['status', '--short']);
    assert(finalStatus === initialStatus, 'Template verification modified the source checkout.');
    console.log('Template customization verification passed without modifying the source checkout.');
} finally {
    rmSync(temporaryRoot, { force: true, recursive: true });
}
