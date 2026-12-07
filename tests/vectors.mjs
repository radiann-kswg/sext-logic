// tests/vectors.txt を書き出す: node tests/vectors.mjs
// js/sext.js のすべての関数の結果を、1 行 1 件（「関数 引数… = 結果」）で総当たりに並べる。
// tests/Test-SextLogic.ps1 が、同じ行を C# の実装で確かめる。
// 値は −1〜6 を渡す（−1 と 6 は範囲外）。例外になる件の結果は !range（範囲外）・!zero（0 の逆数）・!unit（逆数の無い値）。
import { realpathSync, writeFileSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import * as S from '../js/sext.js';

const FILE = fileURLToPath(new URL('vectors.txt', import.meta.url));
const span = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
const VALUE = span(-1, 6);
// 値ではなく整数を受ける関数の、引数ごとの候補（両端が範囲外）
const INTS = {
  fromResidues: [span(-1, 2), span(-1, 3)],
  fromDigits: [span(-1, 2), span(-1, 3)],
  fromLeft: [span(-4, 3)],
  fromRight: [span(-3, 4)],
};
const product = lists => lists.reduce((rows, list) => rows.flatMap(row => list.map(x => [...row, x])), [[]]);

function result(fn, args) {
  try {
    return String(fn(...args));
  } catch (error) {
    if (!(error instanceof RangeError)) throw error;
    if (error.message.startsWith('0 has no inverse')) return '!zero';
    return error.message.includes('no inverse modulo') ? '!unit' : '!range';
  }
}

export function lines() {
  return Object.entries(S).filter(([, fn]) => typeof fn === 'function').sort(([a], [b]) => (a < b ? -1 : 1))
    .flatMap(([name, fn]) => product(INTS[name] ?? Array(fn.length).fill(VALUE))
      .map(args => `${name} ${args.join(' ')} = ${result(fn, args)}`));
}

if (process.argv[1] && import.meta.url === pathToFileURL(realpathSync(process.argv[1])).href) {
  const all = lines();
  writeFileSync(FILE, all.join('\n') + '\n');
  console.log(`${all.length} lines -> tests/vectors.txt`);
}
