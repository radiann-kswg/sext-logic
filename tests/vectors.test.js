// tests/vectors.txt（C# の実装を確かめるための行）が、いまの JavaScript の実装と合っているか。
// 合わないときは node tests/vectors.mjs で書き出し直す。
import { deepEqual } from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { lines } from './vectors.mjs';

test('tests/vectors.txt is up to date', () => {
  const file = readFileSync(new URL('vectors.txt', import.meta.url), 'utf8').split(/\r?\n/).filter(Boolean);
  deepEqual(file, lines());
});
