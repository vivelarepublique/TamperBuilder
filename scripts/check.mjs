import { spawnSync } from 'node:child_process';
import path from 'node:path';

const projectRoot = path.resolve(import.meta.dirname, '..');
const offlineCss = path.join(projectRoot, 'tests/fixtures/css/safe.min.css');

function run(command, args, env = process.env) {
    const result = spawnSync(command, args, {
        cwd: projectRoot,
        env,
        stdio: 'inherit',
        shell: process.platform === 'win32',
    });
    if (result.error !== undefined) throw result.error;
    if (result.status !== 0) process.exit(result.status ?? 1);
}

run('npm', ['audit', '--audit-level=high']);
run('npm', ['run', 'lint']);
run('npm', ['run', 'typecheck']);
run('npm', ['run', 'test']);
run('npm', ['run', 'build'], { ...process.env, TAMPER_BUILDER_CSS_ENTRY: offlineCss });
run(process.execPath, [path.join(projectRoot, 'scripts/verify-build-output.mjs')]);
