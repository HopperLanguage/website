import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import init, { Compiler } from '../../public/compiler/host.js';
import { createSession } from '../../public/compiler/session.mjs';

await init({
  module_or_path: await readFile(new URL('../../public/compiler/host_bg.wasm', import.meta.url)),
});

const main = 'src/main.hop';
const file = (source) => ({ [main]: source });
const start = () => createSession(() => new Compiler());

test('main return values are exit statuses, not stdout', () => {
  const run = start();
  for (const [source, code] of [
    ['fn main() -> i32 { return 42; }', 42],
    ['fn main() -> i32 { return -7; }', -7],
    ['fn main() {}', 0],
    ['fn main() -> i32 { return 300; }', 300],
  ]) {
    const reply = run({ id: 1, files: file(source), run: true });
    assert.deepEqual(reply.run, { output: [], exit_code: code }, JSON.stringify(reply));
  }
  const failure = run({ id: 1, files: file('fn main() -> i32 { return true; }'), run: true });
  assert.equal(failure.run, null);
  const plain = failure.diagnostics.replace(/\x1b\[[0-9;]+m/g, '');
  assert.match(plain, /\[T0001\]: mismatched types: expected `i32`, found `bool`/);
  assert.match(failure.diagnostics, /src\/main\.hop:1:/);
  assert.match(plain, /fn main\(\) -> i32 \{ return true; \}/);
  assert.match(plain, /\^\^\^\^/);
  assert.match(failure.diagnostics, /Compilation failed with 1 error/);
});

test('checker incrementally updates inline marks and related borrow locations', () => {
  let sessions = 0;
  const check = createSession(() => {
    sessions++;
    return new Compiler();
  });
  const valid = 'fn main() -> i32 { return 42; }';
  const bad = [
    'fn main() -> i32 {',
    '  let mut count = 1;',
    '  let view = &count;',
    '  let change = &mut count;',
    '  change.* = 2;',
    '  return view.*;',
    '}',
  ].join('\n');
  assert.deepEqual(check({ id: 1, files: file(valid) }).entries, []);
  const result = check({ id: 2, files: file(bad) });
  assert.equal(result.entries.length, 1, JSON.stringify(result));
  assert.equal(result.entries[0].place.start.line, 4);
  assert.ok(result.entries[0].related.length > 0);
  assert.deepEqual(check({ id: 3, files: file(valid) }).entries, []);
  assert.equal(sessions, 1, 'ordinary edits keep the same compiler');
});

test('hover, definition, and completion resolve through the compiler', () => {
  const ask = start();
  const module = 'src/math.hop';
  const files = {
    'hopper.toml': 'name = "example"',
    [main]: 'import "example:math";\nfn main() -> i32 { return math::Value(); }',
    [module]: '/// A number.\nfn Value() -> i32 { return 42; }',
  };
  const line = 2;
  const column = files[main].split('\n')[1].indexOf('Value') + 2;
  const at = { file: main, line, column };
  const answer = ask({ id: 1, files, place: at });
  assert.match(answer.hover, /fn Value/);
  assert.equal(answer.definition.file, module);
  assert.equal(answer.definition.start.line, 2);
  const incomplete = { ...files, [main]: files[main].replace('Value()', 'Va') };
  const offer = ask({
    id: 2,
    files: incomplete,
    place: { ...at, column: column + 1, completion: true },
  });
  assert.ok(
    offer.completion?.items.some((item) => item.name === 'Value'),
    JSON.stringify(offer),
  );
  const { [module]: _, ...withoutModule } = files;
  assert.ok(
    ask({ id: 3, files: withoutModule }).entries.length > 0,
    'removed modules cannot remain resolved',
  );
});

test('immutable assignment shows the colored declaration and help in the run pane', () => {
  const source = 'fn main() {\n    let a = 10;\n    a = 3;\n}\n';
  const ask = start();
  const files = file(source);
  const [entry] = ask({ id: 1, files }).entries;
  assert.equal(entry.code, 'T0007');
  assert.match(entry.message, /^cannot assign to immutable /);
  assert.equal(entry.related[0].message, 'declared without mut here');
  assert.equal(entry.related[0].start.line, 2);
  const run = ask({ id: 2, files, run: true });
  assert.equal(run.run, null);
  assert.match(run.diagnostics, /\x1b\[1;31m\[T0007\]/);
  assert.match(run.diagnostics, /--> src\/main\.hop:3:5/);
  assert.match(run.diagnostics, /declared without mut here/);
  assert.match(run.diagnostics.replace(/\x1b\[[0-9;]+m/g, ''), /= help: write .let mut a./);
  assert.doesNotMatch(run.diagnostics, /file:\/\/\//);
});
