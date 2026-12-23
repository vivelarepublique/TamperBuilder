import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import YAML from 'yaml';
import { FRAMEWORK_CATALOG, getFrameworkRecord } from './framework-catalog.mjs';

const projectRoot = path.resolve(import.meta.dirname, '..');
const configuration = YAML.parse(readFileSync(path.join(projectRoot, 'config/global-configuration.yaml'), 'utf8'));
if (!Array.isArray(configuration) || configuration.length === 0) throw new Error('Framework configuration must select at least one framework.');

const selectedFrameworks = configuration.map(({ framework }) => {
    const record = getFrameworkRecord(framework);
    if (record === undefined) throw new Error(`Unsupported framework in global configuration: ${String(framework)}`);
    return record;
});
if (new Set(selectedFrameworks).size !== selectedFrameworks.length) throw new Error('Framework configuration contains duplicate selections.');

const executable = command => path.join(projectRoot, 'node_modules', '.bin', `${command}${process.platform === 'win32' ? '.cmd' : ''}`);
function run(command, args) {
    const result = spawnSync(executable(command), args, { cwd: projectRoot, encoding: 'utf8', stdio: 'inherit' });
    if (result.error !== undefined) throw result.error;
    if (result.status !== 0) process.exit(result.status ?? 1);
}

run('tsc', ['--noEmit', '-p', 'tsconfig.app.json']);
for (const framework of selectedFrameworks) {
    if (framework.id === 'vue') run('vue-tsc', ['--noEmit', '-p', framework.tsconfig]);
    else if (framework.id === 'svelte') run('svelte-check', ['--tsconfig', `./${framework.tsconfig}`]);
    else run('tsc', ['--noEmit', '-p', framework.tsconfig]);
}
run('tsc', ['--noEmit', '-p', 'tsconfig.node.json']);

const knownFrameworks = new Set(FRAMEWORK_CATALOG.map(framework => framework.id));
if (selectedFrameworks.some(framework => !knownFrameworks.has(framework.id))) throw new Error('Selected framework catalog is inconsistent.');
