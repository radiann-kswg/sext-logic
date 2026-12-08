import { deepEqual, equal, throws } from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { test } from 'node:test';
import { SextSyntaxError, evaluate, parse, valueTable } from '../skills/sext-logic/scripts/sext-eval.mjs';

const script = fileURLToPath(new URL('../skills/sext-logic/scripts/sext-eval.mjs', import.meta.url));
const run = (...args) => spawnSync(process.execPath, [script, ...args], { encoding: 'utf8' });
const value = source => evaluate(parse(source));

test('evaluates values, functions and infix operators mod 6', () => {
  equal(value('4 + 5'), 3);
  equal(value('neither * both'), 0);
  equal(value('1 - 3'), 4);
  equal(value('1 + 2 * 3'), 1);
  equal(value('(1 + 2) * 3'), 3);
  equal(value('5 - 1 - 2'), 2);
  equal(value('not(true)'), 0);
  equal(value('否定(1)'), 4);
  equal(value('論理和(1, 3) + 逆数(5)'), 2);
  equal(value('impliesLukasiewicz(2, 1)'), 4);
  equal(value('median(0, 5, 2)'), 2);
});

test('evaluates the LET connectives and the 2 x 3 functions', () => {
  equal(value('and(neither, both)'), 2);
  equal(value('andLet(neither, both)'), 1);
  equal(value('ORLET(Neither, BOTH)'), 4);
  equal(value('notLet(false0) + classical(true0)'), 4);
  equal(value('fromResidues(mod2(5), mod3(5))'), 5);
  equal(value('fromDigits(high(4), low(4))'), 4);
});

test('reads the colour names and the ring operations', () => {
  equal(value('advantage(赤, green)'), 1);
  equal(value('相性(red, シアン)'), 0);
  equal(value('advantage(RED, magenta)'), -1);
  equal(value('補色(red)'), 3);
  equal(value('関係(blue, yellow)'), 3);
  deepEqual(valueTable('advantage(a, 緑)').rows.map(row => row.result), [1, 1, 0, -1, -1, 0]);
});

test('enumerates unassigned variables over 0 to 5', () => {
  const { variables, rows } = valueTable('a + b', { a: 3 });
  deepEqual(variables, ['b']);
  deepEqual(rows.map(row => row.result), [3, 4, 5, 0, 1, 2]);
  equal(valueTable('xor(x, y)').rows.length, 36);
  deepEqual(valueTable('xor(a, 5) - not(a)').rows.map(row => row.result), [0, 0, 0, 0, 0, 0]);
  deepEqual(valueTable('inverse(b)').rows.map(row => row.result), [null, 1, null, null, null, 5]);
  deepEqual(valueTable('divide(4, b)').rows.map(row => row.result), [null, 4, null, null, null, 2]);
  deepEqual(valueTable('fromDigits(1, b)').rows.map(row => row.result), [3, 4, 5, null, null, null]);
});

test('rejects malformed input', () => {
  for (const source of ['', 'a +', '(a', 'a b', 'a ^ b', '6', '12', 'foo(a)', 'add(a)', 'mirror(a, b)', 'constructor(a)',
    'toLeft(a)', 'fromLeft(1)', 'TRUE(a)']) {
    throws(() => valueTable(source), SextSyntaxError, source);
  }
  throws(() => valueTable('a+b+c+d'), SextSyntaxError);
  equal(valueTable('constructor').rows.length, 6);
});

test('CLI prints a result, a table, JSON and exit codes', () => {
  equal(run('4 + 5').stdout.trim(), '3');
  const table = run('a * b', 'b=both').stdout.trim().split(/\r?\n/);
  deepEqual(table, ['| a | a * b |', '| --- | --- |', '| 0 | 0 |', '| 1 | 3 |', '| 2 | 0 |', '| 3 | 3 |', '| 4 | 0 |', '| 5 | 3 |']);
  deepEqual(JSON.parse(run('not(a)', 'a=true', '--json').stdout).rows, [{ inputs: { a: 5 }, result: 0 }]);
  equal(run('divide(a, b)', 'a=1').stdout.trim().split(/\r?\n/)[2], '| 0 | — |');
  deepEqual(JSON.parse(run('inverse(a)', 'a=2', '--json').stdout).rows, [{ inputs: { a: 2 }, result: null }]);
  equal(run('a +').status, 2);
  equal(run('a', 'a=6').status, 2);
  equal(run('a', 'true=1').status, 2);
  equal(run('inverse(2)').status, 2);
  equal(run('--help').status, 0);
});

test('CLI: a closed expression without a value exits with 2 in both formats, and JSON keeps its row', () => {
  const plain = run('divide(1, 0)'), json = run('divide(1, 0)', '--json');
  deepEqual([plain.status, plain.stdout], [2, '']);
  equal(json.status, 2);
  deepEqual(JSON.parse(json.stdout).rows, [{ inputs: {}, result: null }]);
  equal(run('divide(1, a)', 'a=0', '--json').status, 2); // 変数に値を与えて決まった式も同じ
  // 変数が残る表は、値の無いマスがあっても 0。値のある式も 0
  for (const args of [['divide(1, a)'], ['divide(1, a)', '--json'], ['divide(1, 1)'], ['divide(1, 1)', '--json']]) equal(run(...args).status, 0, args.join(' '));
});

test('CLI: a line break in the expression does not break the table', () => {
  equal(run('a\n+ b').stdout.split(/\r?\n/)[0], '| a | b | a + b |');
  equal(JSON.parse(run('a\n+ b', '--json').stdout).expression, 'a\n+ b'); // JSON は入力のまま
});

test('CLI: an expression too long or nested too deep for the stack is an input error', () => {
  const deep = run('('.repeat(15000) + '1' + ')'.repeat(15000));
  deepEqual([deep.status, /too long or nested too deep/.test(deep.stderr)], [2, true]);
  // 長い連鎖は、正しい値か入力エラーのどちらか（スタックあふれを「値が無い」と読まない）
  for (const n of [3000, 4500]) {
    const r = run(Array(n).fill('1').join('+'));
    if (r.status === 0) equal(r.stdout.trim(), String(n % 6), `${n} terms`);
    else deepEqual([r.status, /too long or nested too deep/.test(r.stderr)], [2, true], `${n} terms`);
  }
});
