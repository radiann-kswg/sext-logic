// Runs the JavaScript examples of README.md and compares each result with the number
// written in the comment beside it, and checks that every linked file exists.
import { equal, ok } from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { test } from 'node:test';
import * as sext from '../js/sext.js';

const readme = readFileSync(new URL('../README.md', import.meta.url), 'utf8');

test('README examples give the results written beside them', () => {
  const lines = [...readme.matchAll(/```js\r?\n([\s\S]*?)```/g)].flatMap(block => block[1].split(/\r?\n/));
  let checked = 0;
  for (const line of lines) {
    const example = /^(.+?);\s*\/\/ (-?\d+)/.exec(line);
    if (!example) continue;
    equal(new Function(...Object.keys(sext), `return ${example[1]}`)(...Object.values(sext)), Number(example[2]), line);
    checked++;
  }
  ok(checked >= 40, `only ${checked} examples found`);
});

test('README links to files that exist', () => {
  const targets = [...readme.matchAll(/\]\((?!https?:)([^)#]+)/g)].map(link => link[1]);
  ok(targets.length >= 8);
  for (const target of targets) ok(existsSync(new URL(`../${target}`, import.meta.url)), target);
});

test('README operations list is the one in docs/OPERATIONS.md', () => {
  const lf = text => text.replace(/\r\n/g, '\n');
  const list = lf(readFileSync(new URL('../docs/OPERATIONS.md', import.meta.url), 'utf8')).split('\n## 一覧\n')[1].split('\n## ')[0].trim();
  ok(list.split('\n').length >= 15, 'the list was not found');
  ok(lf(readme).includes(list), 'README.md「演算の一覧」 differs from docs/OPERATIONS.md「一覧」');
});
