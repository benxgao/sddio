import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';

import { renderNextStep, selectNextStep, FIRST_TASK_PROMPT } from '../dist/prompt.js';

const run = promisify(execFile);
const cliPath = fileURLToPath(new URL('../dist/cli.js', import.meta.url));

async function project(t) {
  const directory = await mkdtemp(join(tmpdir(), 'sddio-prompt-'));
  t.after(() => rm(directory, { recursive: true, force: true }));

  return directory;
}

function cli(args) {
  return run(process.execPath, [cliPath, ...args], { encoding: 'utf8' });
}

test('the next step follows what the run actually changed', () => {
  assert.equal(selectNextStep(22, 0), 'first-task');
  assert.equal(selectNextStep(3, 17), 'first-task');
  assert.equal(selectNextStep(0, 17), 'reconcile');
  assert.equal(selectNextStep(0, 0), 'current');
});

test('the first-task prompt is self-contained and framed for pasting', () => {
  const output = renderNextStep('first-task');

  assert.ok(output.includes('Paste this into your coding agent'));
  assert.ok(output.includes('instructions.md'));
  assert.ok(output.includes('reconciliation.md'));
  assert.ok(output.includes('intentionally empty'));
  assert.ok(output.includes('coding task below'));
  assert.ok(!output.includes('undefined'));
});

test('the first-task prompt defers artifacts until implementation', () => {
  assert.ok(FIRST_TASK_PROMPT.includes('Do not run a project-wide bootstrap'));
  assert.ok(FIRST_TASK_PROMPT.includes('Write an artifact only when this task settles'));
  assert.ok(FIRST_TASK_PROMPT.includes('leave `sddio_docs/` empty'));
  assert.ok(!FIRST_TASK_PROMPT.includes('at least one DISCUSSION'));
});

test('the first-task instructions carry the same rule', async () => {
  const instructions = await readFile(
    new URL('../../../.sddio/context/instructions/bootstrap.md', import.meta.url),
    'utf8',
  );

  assert.ok(instructions.includes('Do not run this as a project-wide'));
  assert.ok(instructions.includes('initialisation pass'));
  assert.ok(instructions.includes('DISCUSSION'));
});

test('an up-to-date project gets no prompt to paste', () => {
  const output = renderNextStep('current');

  assert.ok(!output.includes('Paste this'));
  assert.ok(output.includes('Already up to date'));
});

test('init prints the first-task prompt after a fresh run', async (t) => {
  const target = await project(t);
  const { stdout } = await cli(['init', '--dir', target]);

  assert.ok(stdout.includes('Paste this into your coding agent'));
  assert.ok(stdout.includes('Start with the coding task below'));
  assert.ok(stdout.includes('Do not run a project-wide bootstrap'));
});

test('a dry run never prints a prompt to paste', async (t) => {
  const target = await project(t);
  const { stdout } = await cli(['init', '--dir', target, '--dry-run']);

  assert.ok(!stdout.includes('Paste this'));
  assert.ok(stdout.includes('run again without --dry-run'));
});

test('rerunning init on an initialised project reports nothing to do', async (t) => {
  const target = await project(t);

  await cli(['init', '--dir', target]);
  const { stdout } = await cli(['init', '--dir', target]);

  assert.ok(stdout.includes('Already up to date'));
  assert.ok(!stdout.includes('Paste this'));
});

test('a changed context layer is treated as an upgrade, not a first run', async (t) => {
  const target = await project(t);

  await cli(['init', '--dir', target]);
  await writeFile(join(target, '.sddio/context/instructions.md'), 'stale\n', 'utf8');

  const { stdout } = await cli(['init', '--dir', target]);

  assert.ok(stdout.includes('package upgrade'));
  assert.ok(stdout.includes('cursor was kept'));
  assert.ok(!stdout.includes('Do not run a project-wide bootstrap'));
});

test('the prompt copies in the READMEs match the CLI', async () => {
  const readmes = [
    new URL('../README.md', import.meta.url),
    new URL('../../../README.md', import.meta.url),
  ];

  for (const readme of readmes) {
    const contents = await readFile(readme, 'utf8');

    assert.ok(contents.includes(FIRST_TASK_PROMPT), `${readme.pathname} is out of date`);
  }
});
