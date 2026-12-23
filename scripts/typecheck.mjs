import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import YAML from 'yaml';

const projectRoot = path.resolve(import.meta.dirname, '..');
const configuration = YAML.parse(readFileSync(path.join(projectRoot, 'config/global-configuration.yaml'), 'utf8'));
if (!Array.isArray(configuration) || configuration.length === 0) throw new Error('Framework configuration must select at least one framework.');

const checkers = {
    vue: ['vue-tsc', ['--noEmit', '-p', 'tsconfig.vue.json']],
    react: ['tsc', ['--noEmit', '-p', 'tsconfig.react.json']],
    preact: ['tsc', ['--noEmit', '-p', 'tsconfig.preact.json']],
    lit: ['tsc', ['--noEmit', '-p', 'tsconfig.lit.json']],
    svelte: ['svelte-check', ['--tsconfig', './tsconfig.svelte.json']],
    'solid-js': ['tsc', ['--noEmit', '-p', 'tsconfig.solid.json']],
};

const selectedIds = configuration.map(record => {
    if (typeof record?.framework !== 'string' || checkers[record.framework] === undefined) {
        throw new Error(`Unsupported framework in global configuration: ${String(record?.framework)}`);
    }
    return record.framework;
});
if (new Set(selectedIds).size !== selectedIds.length) throw new Error('Framework configuration contains duplicate selections.');

const executable = command => path.join(projectRoot, 'node_modules', '.bin', `${command}${process.platform === 'win32' ? '.cmd' : ''}`);
function run(command, args) {
    const result = spawnSync(executable(command), args, { cwd: projectRoot, encoding: 'utf8', stdio: 'inherit' });
    if (result.error !== undefined) throw result.error;
    if (result.status !== 0) process.exit(result.status ?? 1);
}

run('tsc', ['--noEmit', '-p', 'tsconfig.app.json']);
for (const frameworkId of selectedIds) {
    const [command, args] = checkers[frameworkId];
    run(command, args);
}
run('tsc', ['--noEmit', '-p', 'tsconfig.node.json']);
