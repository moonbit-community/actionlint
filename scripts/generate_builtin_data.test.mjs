import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import test from 'node:test';

const root = fileURLToPath(new URL('../', import.meta.url));
const source = JSON.parse(readFileSync(join(root, 'data/builtin.json'), 'utf8'));

function project(t) {
  const directory = mkdtempSync(join(tmpdir(), 'actionlint-data-'));
  t.after(() => rmSync(directory, { recursive: true, force: true }));
  for (const path of ['scripts/generate_builtin_data.mjs', 'data/builtin.json', 'internal/data/builtin_data.mbt']) {
    mkdirSync(dirname(join(directory, path)), { recursive: true });
    copyFileSync(join(root, path), join(directory, path));
  }
  return directory;
}

function run(directory, ...args) {
  return spawnSync(process.execPath, [join(directory, 'scripts/generate_builtin_data.mjs'), ...args], {
    // Running outside the project root must still resolve local inputs correctly.
    cwd: join(directory, 'data'),
    encoding: 'utf8',
  });
}

function snapshot(directory) {
  return readdirSync(directory, { recursive: true }).sort().filter(path => statSync(join(directory, path)).isFile()).map(path => [
    path,
    readFileSync(join(directory, path), 'utf8'),
    statSync(join(directory, path), { bigint: true }).mtimeNs,
  ]);
}

function checkWithoutWriting(directory, success) {
  const before = snapshot(directory);
  const result = run(directory, '--check');
  assert.equal(result.status, success ? 0 : 1, result.stderr);
  assert.deepEqual(snapshot(directory), before, '--check must not write any files');
  return result;
}

test('generation is deterministic and matches the committed artifact', t => {
  const directory = project(t);
  const path = join(directory, 'internal/data/builtin_data.mbt');
  const original = readFileSync(path, 'utf8');
  for (let i = 0; i < 2; i++) {
    const result = run(directory);
    assert.equal(result.status, 0, result.stderr);
    assert.equal(readFileSync(path, 'utf8'), original);
  }
  checkWithoutWriting(directory, true);
});

test('--check rejects stale and missing artifacts without modifying files', t => {
  const directory = project(t);
  const path = join(directory, 'internal/data/builtin_data.mbt');
  writeFileSync(path, 'stale artifact\n');
  assert.match(checkWithoutWriting(directory, false).stderr, /missing or stale/);
  rmSync(path);
  assert.match(checkWithoutWriting(directory, false).stderr, /missing or stale/);
});

test('invalid JSON, missing fields and invalid top-level types fail without writing', t => {
  const directory = project(t);
  const path = join(directory, 'data/builtin.json');
  const invalid = ['{', 'null', '[]', '"invalid"'];
  for (const [field, value] of Object.entries(source)) {
    const missing = { ...source };
    delete missing[field];
    invalid.push(JSON.stringify(missing));
    invalid.push(JSON.stringify({ ...source, [field]: Array.isArray(value) ? {} : [] }));
    invalid.push(JSON.stringify({ ...source, [field]: null }));
    if (Array.isArray(value)) invalid.push(JSON.stringify({ ...source, [field]: [1] }));
  }
  for (const input of invalid) {
    writeFileSync(path, input);
    checkWithoutWriting(directory, false);
  }
  const before = snapshot(directory);
  assert.equal(run(directory).status, 1);
  assert.deepEqual(snapshot(directory), before, 'invalid data must also prevent generation');
});
