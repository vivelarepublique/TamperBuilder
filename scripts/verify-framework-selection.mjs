import { spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import YAML from 'yaml';
import { FRAMEWORK_CATALOG, getFrameworkRecord } from './framework-catalog.mjs';

const projectRoot = path.resolve(import.meta.dirname, '..');
const outputDirectory = path.join(projectRoot, 'release');
const localCssEntry = path.join(projectRoot, 'tests/fixtures/css/safe.min.css');
const temporaryDirectory = mkdtempSync(path.join(tmpdir(), 'tamper-builder-frameworks-'));
const outputBudget = 2 * 1024 * 1024;
const configurationPath = path.join(projectRoot, 'config/global-configuration.yaml');
const configuredFrameworks = YAML.parse(readFileSync(configurationPath, 'utf8'));
if (!Array.isArray(configuredFrameworks) || configuredFrameworks.length === 0) throw new Error('Default framework configuration must not be empty.');

const selectedRecords = configuredFrameworks.map(configuration => {
    const record = getFrameworkRecord(configuration.framework);
    if (record === undefined) throw new Error(`Framework catalog has no ${String(configuration.framework)} record.`);
    if (!existsSync(path.join(projectRoot, 'src', record.sourceName))) throw new Error(`Selected framework source is missing: src/${record.sourceName}`);
    return record;
});

function run(command, args, environment = {}) {
    const result = spawnSync(command, args, {
        cwd: projectRoot,
        encoding: 'utf8',
        env: { ...process.env, ...environment },
        shell: process.platform === 'win32',
    });
    if (result.status !== 0) throw new Error(`${command} ${args.join(' ')} failed:\n${result.stdout}\n${result.stderr}`);
}

function findUserscript() {
    const files = readdirSync(outputDirectory).filter(file => file.endsWith('.user.js'));
    if (files.length !== 1) throw new Error(`Expected one userscript, found ${files.length}`);
    return path.join(outputDirectory, files[0]);
}

function buildAndInspect(name, environment = {}) {
    const reportPath = path.join(temporaryDirectory, `${name}-modules.json`);
    run('npm', ['run', 'build'], { ...environment, TAMPER_BUILDER_CSS_ENTRY: localCssEntry, TAMPER_BUILDER_MODULE_REPORT: reportPath });
    run(process.execPath, [path.join(projectRoot, 'scripts/verify-build-output.mjs')]);
    const outputPath = findUserscript();
    const size = statSync(outputPath).size;
    if (size > outputBudget) throw new Error(`${name} output is ${size} bytes, above its ${outputBudget}-byte budget`);
    return { report: JSON.parse(readFileSync(reportPath, 'utf8')), size };
}

function assertSelection(name, build, expectedFrameworks) {
    if (JSON.stringify(build.report.selected) !== JSON.stringify(expectedFrameworks)) {
        throw new Error(`${name} selected frameworks were ${JSON.stringify(build.report.selected)}, expected ${JSON.stringify(expectedFrameworks)}`);
    }
}

function assertIsolated(name, build, expectedFramework) {
    assertSelection(name, build, [expectedFramework]);
    const forbiddenPatterns = FRAMEWORK_CATALOG
        .filter(framework => framework.id !== expectedFramework)
        .flatMap(framework => framework.modulePatterns);
    const normalizedModules = build.report.modules.map(moduleId => moduleId.replaceAll('\\', '/'));
    const forbiddenModules = normalizedModules.filter(moduleId => forbiddenPatterns.some(pattern => moduleId.includes(pattern)));
    if (forbiddenModules.length > 0) throw new Error(`${name} graph contains forbidden modules:\n${forbiddenModules.join('\n')}`);
}

try {
    const defaultBuild = buildAndInspect('default');
    const selectedIds = selectedRecords.map(framework => framework.id);
    assertSelection('Default build', defaultBuild, selectedIds);

    const isolatedSizes = [];
    for (const [index, configuration] of configuredFrameworks.entries()) {
        const record = selectedRecords[index];
        const isolatedConfigurationPath = path.join(temporaryDirectory, `${record.sourceName}-only.yaml`);
        writeFileSync(isolatedConfigurationPath, YAML.stringify([configuration]), 'utf8');
        const build = buildAndInspect(record.sourceName, { TAMPER_BUILDER_FRAMEWORK_CONFIG: isolatedConfigurationPath });
        assertIsolated(`${record.displayName}-only`, build, record.id);
        if (selectedRecords.length > 1 && build.size >= defaultBuild.size) {
            throw new Error(`${record.displayName}-only output (${build.size}) must be smaller than default output (${defaultBuild.size})`);
        }
        isolatedSizes.push(`${record.displayName}-only=${build.size} bytes`);
    }

    console.log(`Framework selection verified: default=${defaultBuild.size} bytes; ${isolatedSizes.join(', ')}; unselected sources and runtimes absent.`);
} finally {
    rmSync(temporaryDirectory, { force: true, recursive: true });
}
