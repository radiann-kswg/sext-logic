// docs/OPERATIONS.md を、operations.template.md と js/sext.js の実行結果から組み立てる（表のマスを手で写さないため）。
// 使い方: node docs/design/work/operations.mjs
// ひな形の中の {{…}} を表に置き換える。
//   {{unary 名前 …}}              1 入力の関数を 1 行ずつ
//   {{binary 名前}}               2 入力の関数の表（行が a、列が b）
//   {{rows 見出し :: 式 ;; …}}    x の式を 1 行ずつ
//   {{grid 見出し :: 式}}         a・b の式の表
// 名前や見出しのあとに @names を付けると、値の見出しに読み方の名前を添える。式の中ではパッケージの関数をそのまま呼べる。
import { readFileSync, writeFileSync } from 'node:fs';
import * as q from '../../../js/sext.js';

const NAMES = ['赤', '黄', '緑', 'シアン', '青', 'マゼンタ'];
const S = NAMES.map((_, i) => i);
const show = v => (v === null ? '—' : typeof v === 'number' ? String(v).replace('-', '−') : v);
const safe = fn => { try { return fn(); } catch (error) { if (error instanceof RangeError) return null; throw error; } };
const formula = (args, body) => new Function('q', ...args, `with (q) { return ${body}; }`);
const table = (corner, labels, rows) => [
  `| ${corner} | ${labels.join(' | ')} |`, `|${' --- |'.repeat(labels.length + 1)}`,
  ...rows.map(([head, cells]) => `| ${head} | ${cells.map(show).join(' | ')} |`),
].join('\n');

function expand(_, kind, body) {
  const named = body.includes('@names');
  const labels = S.map(x => (named ? `${x} ${NAMES[x]}` : String(x)));
  const parts = body.replace('@names', '').split(';;').map(part => part.split('::').map(text => text.trim()));
  const grid = (title, fn) => table(title, labels, S.map(a => [`**${labels[a]}**`, S.map(b => safe(() => fn(a, b)))]));
  switch (kind) {
    case 'unary': return table('x', labels, parts[0][0].split(/\s+/).map(name => [`\`${name}\``, S.map(x => safe(() => q[name](x)))]));
    case 'binary': return grid(`\`${parts[0][0]}(a, b)\``, q[parts[0][0]]);
    case 'rows': return table('x', labels, parts.map(([title, code]) => [title, S.map(x => safe(() => formula(['x'], code)(q, x)))]));
    case 'grid': return grid(parts[0][0], (a, b) => formula(['a', 'b'], parts[0][1])(q, a, b));
    default: throw new Error(`Unknown placeholder ${kind}`);
  }
}

// 雛形の冒頭の「これは雛形です」の 1 行は、組み立てた OPERATIONS.md には出さない
const template = readFileSync(new URL('operations.template.md', import.meta.url), 'utf8').replace(/^> これは docs\/OPERATIONS\.md の雛形です。[^\n]*\r?\n\r?\n/, '');
if (!template.startsWith('# ')) throw new Error('operations.template.md の冒頭の注記を外せなかった');
writeFileSync(new URL('../../OPERATIONS.md', import.meta.url), template.replace(/\{\{(\w+) ([^}]+)\}\}/g, expand));
