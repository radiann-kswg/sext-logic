// README の図（17 枚）。node build.mjs sext で書き出す。
// 図に書く値・表・文は、実装（js/sext.js）と式評価スクリプトを実行して作り、言い切る文は assert で確かめる
import assert from 'node:assert/strict';
import { figures as fixedSumFigures } from './fixed-sum.mjs';
import { readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import * as S from '../../../js/sext.js';
import { parse, evaluate } from '../../../skills/sext-logic/scripts/sext-eval.mjs';
import * as R from '../../../cheatsheat/examples/radix.mjs';
import { MONO, SERIF, INK, SUB, PANEL, RULE, h2, serifH, note, small, col, row, card, page, arrow, link, label, svg } from './lib.mjs';

const V = [0, 1, 2, 3, 4, 5];
const 色 = ['赤', '黄', '緑', 'シアン', '青', 'マゼンタ'];
const COLOUR = ['RED', 'YELLOW', 'GREEN', 'CYAN', 'BLUE', 'MAGENTA'];
const LET = ['FALSE', 'FALSE0', 'NEITHER', 'BOTH', 'TRUE0', 'TRUE'];
const LET_JA = ['信頼できる偽', '偽の証拠だけ', 'どちらの証拠も無い', '両方の証拠がある', '真の証拠だけ', '信頼できる真'];
// 値の色は光の六色。黄は白地で読めるように暗くしてある
const C = [
  { dot: '#c8372d', bg: '#f8e4e1', fg: '#a52f25' },
  { dot: '#b98a12', bg: '#f5ecd2', fg: '#7a5a08' },
  { dot: '#2f7d5a', bg: '#e2efe8', fg: '#256a4b' },
  { dot: '#1b8a9a', bg: '#dff0f2', fg: '#12697a' },
  { dot: '#1e4f8f', bg: '#e1e9f4', fg: '#1e4f8f' },
  { dot: '#a8328a', bg: '#f4e2ef', fg: '#8a2470' },
];
const GREY = { bg: '#e4e7ea', fg: '#555c63' };

const num = n => (n < 0 ? `−${-n}` : `${n}`);
const pascal = n => n.toLowerCase().replace(/(^|_)(\w)/g, (_, _u, c) => c.toUpperCase());
const run = source => evaluate(parse(source));
const dot = v => `<span aria-hidden="true" style="display: inline-block; flex: none; width: 12px; height: 12px; border-radius: 50%; background: ${C[v].dot}"></span>`;
const mono = (s, fs = 16, color = INK, weight = 400) => `<span style="font-family: ${MONO}; font-size: ${fs}px; color: ${color}; font-weight: ${weight}; white-space: nowrap">${s}</span>`;
const box = (inner, bg, h, extra = '') => `<div style="box-sizing: border-box; min-height: ${h}px; background: ${bg}; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 4px; padding: 6px 10px; ${extra}">${inner}</div>`;
const grid = (cols, inner, radius = 12) => `<div style="display: grid; grid-template-columns: ${cols}; gap: 2px; border-radius: ${radius}px; overflow: hidden">${inner}</div>`;
const chip = v => `<span style="display: inline-flex; align-items: center; gap: 7px">${dot(v)}${mono(v, 16, INK, 600)}</span>`;
const text = (s, fs = 16, color = INK) => `<span style="font-size: ${fs}px; line-height: ${fs + 8}px; color: ${color}">${s}</span>`;
const ngon = (n, cx, cy, R) => Array.from({ length: n }, (_, i) => { const t = -Math.PI / 2 + 2 * Math.PI * i / n; return [cx + R * Math.cos(t), cy + R * Math.sin(t)]; });
const node = (v, [x, y], r = 24) => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r}" fill="${C[v].dot}"></circle><text x="${x.toFixed(1)}" y="${y.toFixed(1)}" dy="0.36em" text-anchor="middle" style="font-family: ${MONO}; font-size: 21px; font-weight: 600; fill: #ffffff">${v}</text>`;

// ---- 表の部品 ----
const MARK = `box-shadow: inset 0 0 0 2px ${INK}`;
const safe = f => (...a) => { try { return f(...a); } catch { return null; } };
const cell = (inner, bg, h = 40, extra = '') => box(inner, bg, h, `padding: 0; ${extra}`);
// 結果の値のマス。値が決まらないときは「—」
const vcell = (v, h = 40, mark = false) => (v == null ? cell(mono('—', 16, GREY.fg), GREY.bg, h) : cell(mono(v, 16, C[v].fg, 600), C[v].bg, h, mark ? MARK : ''));
const plain = (s, h = 40) => cell(mono(s, 16, INK, 600), '#ffffff', h, `box-shadow: inset 0 0 0 1px ${RULE}`);
const hchip = v => `<span style="display: inline-flex; align-items: center; gap: 5px">${dot(v)}${mono(v, 16, INK, 600)}</span>`;
// 2 入力の表。行が a、列が b
const table2 = (f, { size = 42, mark = () => false, show = vcell } = {}) => grid(`repeat(7, ${size}px)`,
  cell(text('a＼b', 16, SUB), PANEL, size) + V.map(b => cell(hchip(b), PANEL, size)).join('')
  + V.map(a => cell(hchip(a), PANEL, size) + V.map(b => show(safe(f)(a, b), size, mark(a, b))).join('')).join(''), 10);
// 1 入力の表。rows は [名前, 関数, 結果が 0〜5 の値でないなら true]
const table1 = (rows, head = 116) => grid(`${head}px repeat(6, 62px)`,
  cell(mono('x', 16, SUB), PANEL) + V.map(v => cell(chip(v), PANEL)).join('')
  + rows.map(([name, f, raw]) => cell(mono(name, 16, INK, 600), PANEL) + V.map(x => { const r = safe(f)(x); return raw && r != null ? plain(num(r)) : vcell(r); }).join('')).join(''), 10);
// 相性の表のマス（1・0・−1）
const tone = r => (r > 0 ? C[4] : r < 0 ? C[0] : GREY);
const tcell = (r, h = 40) => cell(mono(num(r), 16, tone(r).fg, 600), tone(r).bg, h);
const toneKey = (r, s) => `<div style="display: flex; align-items: center; gap: 12px"><span style="flex: none; width: 40px; border-radius: 6px; background: ${tone(r).bg}; text-align: center; line-height: 26px">${mono(num(r), 16, tone(r).fg, 600)}</span>${text(s)}</div>`;
const block = (name, sub, body, strong, more = '') => col(12, h2(name, sub), body, `<div style="font-size: 16px; line-height: 24px"><b>${strong}</b>${more ? `<br>${more}` : ''}</div>`);
const cols3 = (...xs) => `<div style="display: grid; grid-template-columns: repeat(3, 306px); column-gap: 41px; row-gap: 40px; align-items: start">${xs.join('')}</div>`;
const stretch = (...xs) => `<div style="display: flex; gap: 40px; align-items: stretch">${xs.join('')}</div>`;
const mini = (v, [x, y], r = 13) => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r}" fill="${C[v].dot}"></circle><text x="${x.toFixed(1)}" y="${y.toFixed(1)}" dy="0.36em" text-anchor="middle" style="font-family: ${MONO}; font-size: 16px; font-weight: 600; fill: #ffffff">${v}</text>`;

// ---- 1. 値と名前の早見表 ----
function namesFig() {
  V.forEach(v => { assert.equal(S[COLOUR[v]], v); assert.equal(S[LET[v]], v); });
  const head = (a, b) => box(`<b style="font-size: 16px; white-space: nowrap">${a}</b>${text(b, 16, SUB)}`, PANEL, 60);
  const two = (name, ja, cs) => box(`<div style="display: flex; align-items: baseline; gap: 10px">${mono(name, 17, INK, 600)}${text(ja, 16, SUB)}</div>${mono(cs, 16, SUB)}`, '#ffffff', 64);
  const words = v => {
    const ws = [`${v}`, LET[v].toLowerCase(), COLOUR[v].toLowerCase(), 色[v]];
    ws.forEach(w => assert.equal(run(w), v));
    return box(`<div style="display: grid; grid-template-columns: 20px 74px 74px 64px; column-gap: 12px; align-items: baseline">${ws.slice(0, 3).map(w => mono(w, 16, INK, 600)).join('')}<b style="font-size: 16px">${ws[3]}</b></div>`, '#ffffff', 64);
  };
  const table = grid('100px 330px 250px 1fr',
    head('値', '整数') + head('先行する六値論理（LET_K⁺）の名前', 'JavaScript ／ C#') + head('光の六色の名前', 'JavaScript ／ C#') + head('式評価で書ける語', '大文字でも小文字でも')
    + V.map(v => box(`<span style="display: inline-flex; align-items: center; gap: 10px">${dot(v)}${mono(v, 22, INK, 600)}</span>`, C[v].bg, 64)
      + two(LET[v], LET_JA[v], `SextTruth.${pascal(LET[v])}`) + two(COLOUR[v], 色[v], `Sext.${pascal(COLOUR[v])}`) + words(v)).join(''));

  const r = S.and(S.TRUE0, S.NEITHER);
  assert.equal(run('and(true0, neither)'), r);
  assert.equal(run('論理積(4, 2)'), r);
  const way = (lang, expr, res) => box(text(lang, 16, SUB), PANEL, 48) + box(mono(expr, 16, INK, 600), '#ffffff', 48, 'align-items: flex-start; padding-left: 16px') + box(mono(res, 16, C[r].fg, 600), C[r].bg, 48);
  const ways = card(col(14, serifH('同じ演算の 3 つの書き方'),
    grid('92px 1fr 120px', way('JavaScript', 'and(TRUE0, NEITHER)', r) + way('C#', 'SextTruth.True0.And(SextTruth.Neither)', `Sext.${pascal(COLOUR[r])}`) + way('式評価', 'and(true0, neither)', `${r}`), 8),
    text(`C# のメソッド名は、JavaScript の関数名の先頭を大文字にしたもの（${mono('impliesGodel', 16)} → ${mono('ImpliesGodel', 16)}）。C# の ${mono('Sext', 16)} は、値の名前に光の六色を借りた enum。`)), 640);

  const pair = (ja, en) => `<span style="white-space: nowrap; margin-right: 14px"><b style="font-size: 16px">${ja}</b> ${mono(en, 16, SUB)}</span>`;
  const NAMES = [['否定', 'not'], ['論理積', 'and'], ['論理和', 'or'], ['含意', 'implies'], ['中央値', 'median'], ['小', 'min'], ['大', 'max'], ['鏡映', 'mirror'], ['和', 'add'], ['差', 'subtract'], ['積', 'multiply'], ['商', 'divide'], ['反数', 'negate'], ['逆数', 'inverse'], ['関係', 'relation'], ['補色', 'opposite'], ['相性', 'advantage']];
  assert.equal(run('補色(赤)'), S.opposite(S.RED));
  assert.equal(run('4 + 5 * 2'), S.add(4, S.multiply(5, 2)));
  const symbols = card(col(12, serifH('式評価だけの記号と日本語名'),
    `<div style="line-height: 30px">${[['a + b', 'add'], ['a − b', 'subtract'], ['a * b', 'multiply']].map(([a, b]) => `<span style="white-space: nowrap; margin-right: 14px">${mono(a, 16, INK, 600)} ${mono(b, 16, SUB)}</span>`).join(' ')}</div>`,
    `<div style="line-height: 30px">${NAMES.map(([a, b]) => pair(a, b)).join(' ')}</div>`,
    text('記号は * が + − より強い。かっこでまとめられる', 16, SUB)), 340);

  return page({
    title: '値と名前の早見表',
    sub: 'どの名前も同じ 0〜5 の整数で、混ぜて書ける。先行する六値論理（LET_K⁺）の名前と光の六色の名前は別名（解釈の一例）',
    body: table + `<div style="display: flex; gap: 20px; align-items: stretch">${ways}${symbols}</div>`,
    foot: `値は整数そのもので、独自の型は足していない（C# は ${mono('enum Sext', 16, SUB)}）。0〜5 以外の値は、JavaScript では RangeError、C# では ArgumentOutOfRangeException になる。式評価では、値の語を変数の名前に使えない。`,
  });
}

// ---- 2. 光の六色の輪 ----
function ringFig() {
  const P = ngon(6, 220, 218, 150), OUT = ngon(6, 220, 218, 186);
  // 名前の札は、輪の左側なら右寄せ、右側なら左寄せにして、円に重ねない
  const tag = v => { const [x, y] = OUT[v], anchor = x < 210 ? 'end' : x > 230 ? 'start' : 'middle'; return label(色[v], x, y + (anchor === 'middle' ? (y > 218 ? 16 : -4) : 5), { anchor, fs: 16, color: INK, weight: 600 }); };
  const ONE = { color: INK, width: 2 }, TWO = { color: '#8a9096', width: 1.5 }, HALF = { dash: true, head: false, color: SUB, width: 1.5 };
  let g = '';
  for (const a of [0, 1, 2]) { assert.equal(S.opposite(a), a + 3); assert.equal(S.advantage(a, a + 3), 0); g += link(P[a], P[a + 3], 28, HALF); }
  for (const d of [2, 1]) for (const a of V) { const b = S.add(a, d); assert.equal(S.advantage(a, b), 1); assert.equal(S.advantage(b, a), -1); g += link(P[a], P[b], 28, d === 1 ? ONE : TWO); }
  g += V.map(v => node(v, P[v]) + tag(v)).join('');
  const sample = (opts, s) => `<div style="display: flex; align-items: center; gap: 10px">${svg(46, 14, '', arrow(2, 7, 44, 7, opts))}${text(s)}</div>`;
  const ring = col(8, svg(440, 440, '0〜5 を輪に並べた図。どの値からも、1 歩先と 2 歩先へ矢印が出ている。3 歩先とは破線で結ばれている', g),
    `<div style="padding-left: 60px">${col(4, sample(ONE, '1 歩先に有利'), sample(TWO, '2 歩先に有利'), sample(HALF, '3 歩先（補色）とは互角'))}</div>`);

  for (const a of V) {
    const others = V.filter(b => b !== a).map(b => S.advantage(a, b));
    assert.deepEqual([1, 0, -1].map(r => others.filter(x => x === r).length), [2, 1, 2]);
    assert.equal(S.advantage(a, a), 0);
  }
  const table = grid('repeat(7, 62px)', cell(text('a＼b', 16, SUB), PANEL) + V.map(b => cell(chip(b), PANEL)).join('')
    + V.map(a => cell(chip(a), PANEL) + V.map(b => tcell(S.advantage(a, b))).join('')).join(''), 10);
  const key = toneKey;
  const res = v => `<span style="display: inline-flex; align-items: baseline; gap: 5px">${mono(v, 16, C[v].fg, 600)}</span>`;
  const strip = grid('116px repeat(6, 62px)', cell(mono('x', 16, SUB), PANEL) + V.map(v => cell(chip(v), PANEL)).join('')
    + [['opposite(x)', S.opposite], ['add(x, 1)', x => S.add(x, 1)]].map(([name, f]) => cell(mono(name, 16, INK, 600), PANEL) + V.map(x => cell(res(f(x)), C[f(x)].bg)).join('')).join(''), 10);
  const right = col(18, table, col(6, key(1, 'a が有利（b が 1 歩先か 2 歩先）'), key(0, '互角（同じ値どうし、3 歩先の補色）'), key(-1, 'b が有利（b が 4 歩先か 5 歩先）')),
    col(8, text('3 歩先（補色）と、1 歩先', 16, SUB), strip));

  return page({
    title: '光の六色の輪　歩数・補色・相性',
    sub: '値を 1 を足す向きに輪に並べる。表は advantage(a, b)。行が a、列が b',
    body: row(40, ring, right),
    foot: `${mono('relation(a, b)', 16, SUB)} は a から b への歩数（b − a を 6 で割った余り）。${mono('advantage(a, b)', 16, SUB)} は、歩数が 1・2 なら 1、4・5 なら −1、0・3 なら 0。どの値も 2 つに有利、2 つに不利で、補色とは互角。色の名前は読み方の一例で、有利・不利は設計上の約束（ゲームの相性）。`,
  });
}

// ---- 3. 一列の論理 ----
function chainFig() {
  for (const a of V) {
    assert.notEqual(S.not(a), a);
    assert.equal(S.nand(0, a), 5);
    assert.equal(S.nor(5, a), 0);
    for (const b of V) {
      assert.equal(S.nand(a, b), S.not(S.and(a, b)));
      assert.equal(S.nor(a, b), S.not(S.or(a, b)));
      if ([a, b].every(x => x === 0 || x === 5)) assert.equal(S.xor(a, b), a === b ? 0 : 5);
      if ([a, b].every(x => x > 0 && x < 5)) assert.notEqual(S.xor(a, b), 0);
    }
  }
  const notT = `<div style="width: 306px">${grid('1fr 1fr', cell(mono('x', 16, SUB), PANEL, 42) + cell(mono('not(x)', 16, SUB), PANEL, 42) + V.map(x => cell(chip(x), PANEL, 42) + vcell(S.not(x), 42)).join(''), 10)}</div>`;
  return page({
    title: '一列の論理　NOT・AND・OR・NAND・NOR・XOR',
    sub: '0 < 1 < 2 < 3 < 4 < 5 と一列に並べた上の論理演算。行が a、列が b。色と数は結果の値',
    body: cols3(
      block('not(x)', '否定', notT, '2 と 3 の間を軸に折り返す。', `動かない値は無い。${mono('mirror', 16)} の別名。`),
      block('and(a, b)', '論理積', table2(S.and), '小さい方を取る。', `${mono('min', 16)} の別名。`),
      block('or(a, b)', '論理和', table2(S.or), '大きい方を取る。', `${mono('max', 16)} の別名。`),
      block('nand(a, b)', '否定論理積', table2(S.nand), 'and の結果を折り返す。', '0 が 1 つでもあれば 5。'),
      block('nor(a, b)', '否定論理和', table2(S.nor), 'or の結果を折り返す。', '5 が 1 つでもあれば 0。'),
      block('xor(a, b)', '排他的論理和', table2(S.xor), '0 と 5 だけなら、二値の XOR と同じ。', '1〜4 どうしでは 0 にならない。')),
    foot: `両端（0・5）だけを見ると、二値論理の表と同じになる。六値では、その間に 1〜4 の 4 段階が加わる。値が偶数個なので真ん中の値が無く、${mono('not', 16, SUB)} で動かない値は無い。`,
  });
}

// ---- 4. 含意と、ほかの体系の演算 ----
function systemsFig() {
  assert.deepEqual([S.implies, S.impliesLukasiewicz, S.impliesGodel, S.impliesSugihara].map(f => f(2, 1)), [3, 4, 1, 1]);
  assert.equal(S.implies(2, 2), 3);
  for (const a of V) for (const b of V) {
    assert.equal(S.impliesLukasiewicz(a, b) === 5, a <= b);
    assert.equal(S.impliesGodel(a, b) === 5, a <= b);
    assert.equal(S.impliesSugihara(a, b) >= 3, a <= b);
  }
  const at21 = { mark: (a, b) => a === 2 && b === 1 };
  return page({
    title: '含意と、ほかの体系の演算',
    sub: '含意は 4 種類あり、関数の名前で選ぶ。行が a（前件）、列が b（後件）。太枠は a = 2、b = 1 のマス',
    body: cols3(
      block('implies(a, b)', 'Kleene の形', table2(S.implies, at21), mono('or(not(a), b)', 16, INK, 600), 'a = b = 2 なら 3 で、5 にならない。'),
      block('impliesLukasiewicz(a, b)', 'Ł₆', table2(S.impliesLukasiewicz, at21), mono('min(5, 5 − a + b)', 16, INK, 600), 'a ≤ b なら 5。a が b を超えた分だけ下がる。'),
      block('impliesGodel(a, b)', 'G₆', table2(S.impliesGodel, at21), 'a ≤ b なら 5、そうでなければ b。', '後件の値がそのまま出る。'),
      block('impliesSugihara(a, b)', 'Sugihara 鎖', table2(S.impliesSugihara, at21), 'a ≤ b のときだけ 3 以上になる。', `a ≤ b なら ${mono('or(not(a), b)', 16)}、そうでなければ ${mono('and(not(a), b)', 16)}。`),
      block('andLukasiewicz(a, b)', 'Ł₆', table2(S.andLukasiewicz), mono('max(0, a + b − 5)', 16, INK, 600), '足して 5 を超えた分だけが残る。'),
      block('orLukasiewicz(a, b)', 'Ł₆', table2(S.orLukasiewicz), mono('min(5, a + b)', 16, INK, 600), '5 で止まる足し算。')),
    foot: `太枠のマス（a = 2、b = 1）は、${mono('implies', 16, SUB)} が 3、${mono('impliesLukasiewicz', 16, SUB)} が 4、${mono('impliesGodel', 16, SUB)} と ${mono('impliesSugihara', 16, SUB)} が 1。Łukasiewicz の演算は、値を 0・⅕・⅖・⅗・⅘・1 と読んだときの計算にあたる。`,
  });
}

// ---- 5. 先行する六値論理 LET_K⁺ ----
function letFig() {
  // 論文の値と、肯定の証拠・否定の証拠・古典性（Coniglio・Rodrigues 2023, §3.2）。js/sext.js の表と同じ並び
  const PAPER = ['F', 'F₀', 'n', 'b', 'T₀', 'T'], SNAP = [[0, 1, 1], [0, 1, 0], [0, 0, 0], [1, 1, 0], [1, 0, 0], [1, 0, 1]];
  const find = z => SNAP.findIndex(s => s.join() === z.join());
  const le = (a, b) => S.andLet(a, b) === a;
  for (const a of V) {
    const [z1, z2, z3] = SNAP[a];
    assert.equal(S.notLet(a), find([z2, z1, z3]));
    assert.equal(S.classical(a) === 5, z3 === 1);
    assert.equal(S.notLet(a) !== S.not(a), a === 2 || a === 3);
    for (const b of V) {
      const [w1, w2] = SNAP[b], differs = (a === 2 && b === 3) || (a === 3 && b === 2);
      assert.deepEqual(SNAP[S.andLet(a, b)].slice(0, 2), [z1 & w1, z2 | w2]);
      assert.deepEqual(SNAP[S.orLet(a, b)].slice(0, 2), [z1 | w1, z2 & w2]);
      assert.equal(S.andLet(a, b) !== S.and(a, b), differs);
      assert.equal(S.orLet(a, b) !== S.or(a, b), differs);
      assert.equal(S.andLet(a, S.orLet(a, b)), a);
      if (z1 === 1) assert.equal(S.impliesLet(a, b), b); else assert.ok(S.impliesLet(a, b) >= 4);
      if ([a, b].every(x => x >= 1 && x <= 4)) assert.ok([S.andLet(a, b), S.orLet(a, b), S.notLet(a)].every(x => x >= 1 && x <= 4));
    }
  }
  // 上下の関係（andLet(a, b) が a なら a は b 以下）で、すぐ上にある値どうしを線で結ぶ
  const covers = V.flatMap(a => V.filter(b => a !== b && le(a, b) && !V.some(c => c !== a && c !== b && le(a, c) && le(c, b))).map(b => [a, b]));
  assert.deepEqual(covers, [[0, 1], [1, 2], [1, 3], [2, 4], [3, 4], [4, 5]]);

  const lamp = on => `<span style="display: inline-flex; align-items: center; gap: 8px"><span aria-hidden="true" style="box-sizing: border-box; width: 16px; height: 16px; border-radius: 50%; ${on ? `background: ${INK}` : 'border: 2px solid #b4b9be'}"></span>${text(on ? 'ある' : '無い', 16, on ? INK : SUB)}</span>`;
  const head = s => cell(`<b style="font-size: 16px; white-space: nowrap">${s}</b>`, PANEL, 46);
  const evidence = grid('76px 76px 112px 112px 112px 1fr',
    head('値') + head('論文の値') + head('肯定の証拠') + head('否定の証拠') + head('古典性') + head('意味と定数')
    + V.map(v => cell(chip(v), C[v].bg, 50) + cell(`<span style="font-family: ${SERIF}; font-size: 18px; font-weight: 600">${PAPER[v]}</span>`, '#ffffff', 50)
      + SNAP[v].map(z => cell(lamp(z), '#ffffff', 50)).join('')
      + cell(`<div style="display: flex; flex-direction: column; gap: 2px">${text(LET_JA[v], 16)}${mono(LET[v], 16, SUB)}</div>`, '#ffffff', 50, 'align-items: flex-start; padding-left: 14px')).join(''));

  const P = { 5: [150, 30], 4: [150, 108], 2: [88, 180], 3: [212, 180], 1: [150, 252], 0: [150, 330] };
  const LAB = { 5: [184, 35, 'start'], 4: [194, 96, 'start'], 2: [88, 224, 'middle'], 3: [212, 224, 'middle'], 1: [194, 272, 'start'], 0: [184, 335, 'start'] };
  const hasse = svg(300, 360, 'LET_K⁺ の 6 つの値の上下関係。下から 0、1、横に並んだ 2 と 3、4、5。2 と 3 は上下が決まらない',
    `<path d="M 150 66 L 266 180 L 150 294 L 34 180 Z" fill="${PANEL}" stroke="${RULE}" stroke-width="1.5" stroke-linejoin="round"></path>`
    + covers.map(([a, b]) => link(P[a], P[b], 24, { head: false, width: 2 })).join('')
    + V.map(v => node(v, P[v], 22) + label(PAPER[v], LAB[v][0], LAB[v][1], { anchor: LAB[v][2], fs: 16, color: INK, weight: 600 })).join('')
    + label('Belnap', 150, 176, { fs: 16 }) + label('の四値', 150, 193, { fs: 16 }));
  const order = col(10, h2('上下の関係'), hasse, note(`線で結んだ上の値が大きい。${mono('andLet', 16)} は 2 つの値から下へたどって出会う値、${mono('orLet', 16)} は上へたどって出会う値。<b>2 と 3 は上下が決まらない。</b>`, 300));

  const at23 = { mark: (a, b) => (a === 2 && b === 3) || (a === 3 && b === 2) };
  return page({
    title: '先行する六値論理　証拠と真理の論理 LET_K⁺',
    sub: 'Coniglio・Rodrigues（2023）。値は、肯定の証拠・否定の証拠・古典性（信頼できるか）の組。0〜5 への割り当ては解釈の一例',
    body: row(40, col(10, h2('6 つの値と、3 つの成分'), `<div style="width: 660px">${evidence}</div>`), order)
      + cols3(
        block('andLet(a, b)', '連言', table2(S.andLet, at23), '太枠の 2 マスだけが、一列の and と違う。', '2 と 3 が出会うと、1（偽の証拠だけ）になる。'),
        block('orLet(a, b)', '選言', table2(S.orLet, at23), '太枠の 2 マスだけが、一列の or と違う。', '2 と 3 が出会うと、4（真の証拠だけ）になる。'),
        block('impliesLet(a, b)', '含意', table2(S.impliesLet), 'a が 3・4・5 なら、b がそのまま出る。', '3・4・5 は肯定の証拠がある値。ほかは 4 か 5。'))
      + row(40, col(12, h2('1 つの値を取る演算'), table1([['notLet(x)', S.notLet], ['classical(x)', S.classical]], 130)),
        `<div style="padding-top: 36px">${note(`${mono('notLet', 16)} は 2 つの証拠を入れ替える。0 と 5、1 と 4 が入れ替わり、<b>2 と 3 は動かない</b>（一列の ${mono('not', 16)} は 2 と 3 を入れ替える）。<br>${mono('classical', 16)} は、信頼できる値（0・5）なら 5、証拠だけの値なら 0。`, 440)}</div>`),
    foot: '指定値（成り立つとみなす値）は、肯定の証拠がある 3・4・5。1〜4（F₀・n・b・T₀）だけを使うと Belnap の四値論理と同じ表になり、0 と 5（F・T）だけを使うと二値論理になる。',
  });
}

// ---- 6. 環の演算と 2×3 ----
function arithFig() {
  const zeroDivisor = (a, b) => a !== 0 && b !== 0 && S.multiply(a, b) === 0;
  const units = V.filter(x => safe(S.inverse)(x) != null);
  assert.deepEqual(units, [1, 5]);
  assert.deepEqual(V.filter(x => S.mod2(x) !== 0 && S.mod3(x) !== 0), units);
  assert.deepEqual(V.filter(x => S.negate(x) === x), [0, 3]);
  for (const k of V) assert.equal(V.some(x => S.multiply(k, x) === 1), units.includes(k));
  for (const u of units) assert.equal(S.inverse(u), u);
  for (const a of V) {
    assert.equal(S.fromResidues(S.mod2(a), S.mod3(a)), a);
    assert.equal(S.fromDigits(S.high(a), S.low(a)), a);
    assert.equal(3 * S.high(a) + S.low(a), a);
    for (const b of V) {
      assert.equal(S.mod2(S.add(a, b)), (S.mod2(a) + S.mod2(b)) % 2);
      assert.equal(S.mod3(S.add(a, b)), (S.mod3(a) + S.mod3(b)) % 3);
      assert.equal(S.mod2(S.multiply(a, b)), (S.mod2(a) * S.mod2(b)) % 2);
      assert.equal(S.mod3(S.multiply(a, b)), (S.mod3(a) * S.mod3(b)) % 3);
      assert.equal(safe(S.divide)(a, b) != null, units.includes(b));
    }
  }
  const pairs = (f, rowName, colName) => grid('92px repeat(3, 62px)',
    cell(text(`${rowName}＼${colName}`, 16, SUB), PANEL) + [0, 1, 2].map(c => cell(mono(c, 16, INK, 600), PANEL)).join('')
    + [0, 1].map(r => cell(mono(r, 16, INK, 600), PANEL) + [0, 1, 2].map(c => vcell(f(r, c))).join('')).join(''), 10);
  return page({
    title: '環の演算と 2×3',
    sub: '6 で割った余りの計算。行が a、列が b。色と数は結果の値。「—」は値が決まらないマス',
    body: cols3(
      block('add(a, b)', '和', table2(S.add), '足して、6 で割った余り。', '1 を足すと、輪を 1 歩進む。'),
      block('multiply(a, b)', '積', table2(S.multiply, { mark: zeroDivisor }), '太枠は、0 でない値どうしの積が 0 になるマス。', '2・3・4 の行には 1 が無い（逆数が無い）。'),
      block('divide(a, b)', '商', table2(S.divide), '割れるのは 1 と 5 だけ。', '0 と、逆数の無い 2・3・4 では割れない。'))
      + row(40,
        col(12, h2('1 つの値を取る演算'), table1([['negate(x)', S.negate], ['inverse(x)', S.inverse], ['mod2(x)', S.mod2, true], ['mod3(x)', S.mod3, true], ['high(x)', S.high, true], ['low(x)', S.low, true]]),
          note(`${mono('negate', 16)} で動かないのは 0 と 3。${mono('inverse', 16)} があるのは 1 と 5 で、どちらも自分自身が逆数。`, 500)),
        col(28,
          block('fromResidues(r2, r3)', '余りの組から値へ', pairs(S.fromResidues, 'r2', 'r3'), '2 で割った余りと、3 で割った余りの組。', '和・差・積は、余りごとの計算と一致する。<br>両方の余りが 0 でない値が、逆数のある 1 と 5。'),
          block('fromDigits(high, low)', '桁の組から値へ', pairs(S.fromDigits, 'high', 'low'), mono('3 × high + low', 16, INK, 600), '値を、2 進 1 桁と 3 進 1 桁で書いたもの。'))),
    foot: `6 は素数でない（6 = 2 × 3）ので、割り算はいつもできるわけではない。五値・七値では、0 以外のどの値でも割れる。JavaScript の ${mono('+ − *', 16, SUB)} は 6 で割った余りにならないので、${mono('add', 16, SUB)}・${mono('subtract', 16, SUB)}・${mono('multiply', 16, SUB)} を使う。`,
  });
}

// ---- 7. 平衡 6 進の桁との対応 ----
function balancedFig() {
  const D = [-3, -2, -1, 0, 1, 2, 3];
  for (const x of V) {
    assert.equal(S.fromLeft(S.toLeft(x)), x);
    assert.equal(S.fromRight(S.toRight(x)), x);
    assert.equal(S.toRight(x), S.toLeft(x) + 1);
    assert.equal(S.toRight(S.not(x)), (0 - S.toLeft(x)));   // 符号の反転: 左寄せ → 右寄せ、番号は not
  }
  const empty = cell('', '#ffffff', 52, `box-shadow: inset 0 0 0 1px ${RULE}`);
  const at = (d, from) => { const x = safe(from)(d); return x == null ? empty : cell(`<span style="display: inline-flex; align-items: center; gap: 8px">${dot(x)}${mono(x, 18, C[x].fg, 600)}</span>`, C[x].bg, 52); };
  const side = (a, b) => cell(`<div style="display: flex; flex-direction: column; gap: 2px; align-items: flex-start"><b style="font-size: 16px">${a}</b>${text(b, 16, SUB)}</div>`, PANEL, 52, 'align-items: flex-start; padding-left: 16px');
  const line = grid('210px repeat(7, 104px)',
    side('桁', '0 の位置をそろえる') + D.map(d => cell(mono(num(d), 17, INK, 600), PANEL, 52, d === 0 ? MARK : '')).join('')
    + side('左寄せの信号', '桁は −3〜2') + D.map(d => at(d, S.fromLeft)).join('')
    + side('右寄せの信号', '桁は −2〜3') + D.map(d => at(d, S.fromRight)).join(''));
  const flip = table1([['toLeft(x)', S.toLeft, true], ['反転した桁', x => (0 - S.toLeft(x)), true], ['fromRight(…)', x => S.fromRight((0 - S.toLeft(x)))], ['not(x)', S.not]], 130);
  return page({
    title: '平衡 6 進の桁との対応',
    sub: 'balanced-radix の 6 進は、左寄せと右寄せの 2 つの信号を使う。どちらの桁も、小さい順に 0〜5 と数えた番号が値',
    body: col(12, h2('桁と値', '色つきのマスの数が sext-logic の値'), line,
        note(`同じ信号の中では、値の大小が桁の大小になる（${mono('min', 16)}・${mono('max', 16)} は桁の小・大）。同じ値でも、右寄せの桁は左寄せの桁より 1 大きい。`))
      + row(40, col(12, h2('符号の反転', '左寄せの桁を反転すると、右寄せの桁になる'), flip),
        `<div style="padding-top: 36px">${note(`左寄せの桁 ${mono('toLeft(x)', 16)} の符号を反転すると、−2〜3 の桁になる。これは右寄せの信号の桁で、その番号は ${mono('not(x)', 16)} と同じ。<br><b>符号の反転は、左寄せと右寄せを入れ替えたうえで、番号を not にする。</b>`, 420)}</div>`),
    foot: `${mono('fromLeft', 16, SUB)}・${mono('toLeft', 16, SUB)}・${mono('fromRight', 16, SUB)}・${mono('toRight', 16, SUB)} は、桁と値を行き来するだけの関数。桁上げと複数桁の計算は balanced-radix の仕事で、実行時に balanced-radix は読み込まない。`,
  });
}

// ---- 8. 6 つの値だからこそ ----
function onlyFig() {
  const serifCard = (title, inner) => card(col(16, serifH(title), inner), 480);
  // 否定で動かない値が無い
  const X = v => 40 + 72 * v;
  let g = `<path d="M 220 8 L 220 138" fill="none" stroke="${SUB}" stroke-width="1.5" stroke-dasharray="6 6"></path>`;
  for (const a of [0, 1, 2]) { const b = S.not(a), h = 34 + 30 * (2 - a); assert.equal(b, 5 - a); g += `<path d="M ${X(a)} 88 C ${X(a)} ${88 - h}, ${X(b)} ${88 - h}, ${X(b)} 88" fill="none" stroke="${INK}" stroke-width="1.5"></path>`; }
  g += V.map(v => node(v, [X(v), 112], 20)).join('');
  const noFixed = serifCard('否定で動かない値が無い', svg(440, 140, '0〜5 を一列に並べ、0 と 5、1 と 4、2 と 3 を弧で結んだ図。折り返しの軸は 2 と 3 の間にある', g)
    + note(`${mono('not', 16)} は 2 と 3 の間を軸に折り返す。値が偶数個なので、軸の上に値が無い。三値・五値・七値には真ん中の値があり、否定で動かない。`));

  // 何歩ずつ巡るか
  const orbit = d => { const seen = [0]; for (let x = S.add(0, d); x !== 0; x = S.add(x, d)) seen.push(x); return seen; };
  assert.deepEqual([1, 2, 3].map(d => orbit(d).length), [6, 3, 2]);
  const H = ngon(6, 70, 62, 46);
  const hex = (d, aria) => {
    let s = '';
    for (const a of V) { if (d === 3 && a > 2) continue; s += link(H[a], H[S.add(a, d)], 16, d === 3 ? { dash: true, head: false, color: SUB, width: 1.5 } : { color: d === 2 && a % 2 ? '#8a9096' : INK, width: 1.5 }); }
    return svg(140, 124, aria, s + V.map(v => mini(v, H[v])).join(''));
  };
  const cap = (a, b) => `<div style="text-align: center; line-height: 24px"><b style="font-size: 16px">${a}</b><br>${text(b, 16, SUB)}</div>`;
  const steps = serifCard('2 歩ずつだと 3 つ、3 歩ずつだと 2 つしか通らない', `<div style="display: flex; justify-content: space-between">${[
    col(6, hex(1, '1 歩ずつ進むと、0 から 5 までの 6 つすべてを巡る'), cap('1 歩ずつ', '6 つすべて')),
    col(6, hex(2, '2 歩ずつ進むと、0・2・4 と 1・3・5 の 2 組に分かれる'), cap('2 歩ずつ', '3 つの輪が 2 組')),
    col(6, hex(3, '3 歩ずつ進むと、0 と 3、1 と 4、2 と 5 の 3 組に分かれる'), cap('3 歩ずつ', '正反対の組が 3 組'))].join('')}</div>`);

  // 割れない値
  const inv = k => { const r = safe(S.inverse)(k); return r == null ? cell(text('無い', 16, SUB), GREY.bg, 40) : vcell(r); };
  const times = grid('80px repeat(6, 42px) 80px', cell(mono('x', 16, SUB), PANEL) + V.map(v => cell(hchip(v), PANEL)).join('') + cell(text('逆数', 16, SUB), PANEL)
    + [1, 2, 3, 4, 5].map(k => cell(mono(`${k} × x`, 16, INK, 600), PANEL) + V.map(x => vcell(S.multiply(k, x), 40, S.multiply(k, x) === 1)).join('') + inv(k)).join(''), 10);
  const noDivide = serifCard('2・3・4 では割れない', times + note('太枠は積が 1 になるマス。2・3・4 の行には 1 が無いので、逆数が無い。6 = 2 × 3 で、6 が素数でないから起きる。'));

  // 総当たり
  const all = V.flatMap(a => V.filter(b => b > a).map(b => [a, b])), decided = all.filter(([a, b]) => S.advantage(a, b) !== 0);
  assert.equal(all.length, 15); assert.equal(decided.length, 12);
  const big = s => `<span style="font-family: ${SERIF}; font-size: 34px; line-height: 40px; font-weight: 600">${s}</span>`;
  const sum = (n, per, tail) => `<div style="display: flex; align-items: baseline; gap: 8px; white-space: nowrap">${big(n)}${text('組 ÷ 6 ＝', 16)}${big(per)}${text('勝', 16)}<span style="margin-left: 10px">${text(tail, 16, SUB)}</span></div>`;
  const tournament = serifCard('互角が無いと、勝ち数をそろえられない', col(10, sum(all.length, all.length / 6, '半端になる'), sum(decided.length, decided.length / 6, '正反対の 3 組を互角にする'),
    note(`違う 2 つの値の組は 15 組。正反対の 3 組を互角にすると、どの値も有利 2・不利 2・互角 1 になる（${mono('advantage', 16)}）。五値・七値では、互角なしで同じ数だけ勝てる。`)));

  return page({
    title: '6 つの値だからこそ成り立つこと',
    sub: '値の数が 6（偶数で、2 × 3）だから起きること。どれも実装を総当たりで確かめている',
    body: stretch(noFixed, steps) + stretch(noDivide, tournament),
    foot: '6 つの値は、2 つの値と 3 つの値の組にも過不足なく分かれる（環の演算と 2×3 の図）。Łukasiewicz の演算で閉じる部分は、両端の {0, 5} か全体かのどちらかだけになる。',
  });
}

// ---- 9. 歩数と R・G・B の点灯 ----
function lightsFig() {
  // 光の六色の、R・G・B の点灯（docs/OPERATIONS.md の表）
  const RGB = [[1, 0, 0], [1, 1, 0], [0, 1, 0], [0, 1, 1], [0, 0, 1], [1, 0, 1]], CH = [['R', C[0].dot], ['G', C[2].dot], ['B', C[4].dot]];
  const lit = x => RGB[x].reduce((n, z) => n + z, 0), changed = (x, y) => RGB[x].map((z, i) => z !== RGB[y][i]);
  for (const x of V) {
    assert.equal(changed(x, S.add(x, 1)).filter(Boolean).length, 1);
    assert.equal(lit(S.add(x, 2)), lit(x));
    assert.ok(changed(x, S.opposite(x)).every(Boolean));
    assert.deepEqual([1, 2, 3].map(d => S.advantage(x, S.add(x, d))), [1, 1, 0]);
  }
  assert.equal(S.not(S.RED), S.MAGENTA); assert.equal(S.opposite(S.RED), S.CYAN);
  const lamps = (x, ring = []) => `<div style="display: flex; gap: 6px">${CH.map(([ch, colour], i) => `<span style="box-sizing: border-box; width: 26px; height: 26px; border-radius: 50%; display: inline-flex; align-items: center; justify-content: center; font-family: ${MONO}; font-size: 16px; font-weight: 600; ${RGB[x][i] ? `background: ${colour}; color: #ffffff;` : 'background: #ffffff; border: 1.5px solid #c3c7cc; color: #8a9096;'} ${ring[i] ? `outline: 2px solid ${INK}; outline-offset: 1px` : ''}">${ch}</span>`).join('')}</div>`;
  const of = (x, ring) => cell(`<span style="display: inline-flex; align-items: center; gap: 7px">${dot(x)}${mono(x, 16, INK, 600)}${text(色[x], 16)}</span>${lamps(x, ring)}`, C[x].bg, 86, 'gap: 8px');
  const side = (a, b, r) => cell(`<div style="display: flex; flex-direction: column; gap: 3px; align-items: flex-start"><b style="font-size: 16px; white-space: nowrap">${a}</b>${text(b, 16, SUB)}${r == null ? '' : `<span style="margin-top: 2px; padding: 0 10px; border-radius: 6px; background: ${tone(r).bg}; font-size: 16px; line-height: 24px; color: ${tone(r).fg}; font-weight: 600">${r ? 'x が有利' : '互角'}</span>`}</div>`, PANEL, 86, 'align-items: flex-start; padding-left: 16px');
  const table = grid('232px repeat(6, 126px)',
    side('x', 'R・G・B の点灯') + V.map(x => of(x)).join('')
    + side(`1 歩先　${mono('add(x, 1)', 16, INK, 600)}`, '点灯が 1 つだけ変わる（黒枠）', 1) + V.map(x => of(S.add(x, 1), changed(x, S.add(x, 1)))).join('')
    + side(`2 歩先　${mono('add(x, 2)', 16, INK, 600)}`, '点灯の数が同じ', 1) + V.map(x => of(S.add(x, 2))).join('')
    + side(`3 歩先　${mono('opposite(x)', 16, INK, 600)}`, 'すべて反転した補色', 0) + V.map(x => of(S.opposite(x))).join(''));
  return page({
    title: '歩数と R・G・B の点灯（解釈の一例）',
    sub: '値を光の六色と読んだときの、1 歩先・2 歩先・3 歩先。それぞれの列は、いちばん上の x から見た相手',
    body: table,
    foot: `2 歩先どうしは、赤 → 緑 → 青 → 赤（1 つ点灯）と、黄 → シアン → マゼンタ → 黄（2 つ点灯）の 2 つの三すくみになる。色は値の読み方の一例で、有利・不利は設計上の約束。${mono('not', 16, SUB)} は補色ではない（赤の ${mono('not', 16, SUB)} はマゼンタ、${mono('opposite', 16, SUB)} はシアン）。`,
  });
}

// ---- 10. 値の読み方（六曜、ほかのすくみの案、名前の候補）----
function readingsFig() {
  const 六曜 = ['先勝', '友引', '先負', '仏滅', '大安', '赤口'];
  // 旧暦の月 m・日 j の六曜は (m + j − 2) を 6 で割った余り。add で書くと、月の分と日の分を足したもの
  const day = (m, j) => S.add((m - 1) % 6, (j - 1) % 6);
  for (let m = 1; m <= 12; m++) for (let j = 1; j <= 30; j++) assert.equal(day(m, j), (m + j - 2) % 6);
  assert.equal(day(1, 1), 0); assert.equal(day(2, 1), 1); assert.equal(S.add(5, 1), 0);
  const named = x => cell(`<span style="display: inline-flex; align-items: center; gap: 6px">${dot(x)}${mono(x, 16, INK, 600)}${text(六曜[x], 16)}</span>`, C[x].bg, 40);
  const DAYS = [1, 2, 3, 4, 5, 6, 7, 8];
  const calendar = grid('128px repeat(8, 107px)', cell(text('月＼日', 16, SUB), PANEL) + DAYS.map(j => cell(text(`${j} 日`, 16), PANEL)).join('')
    + [1, 2, 3, 4, 5, 6].map(m => cell(text(`${m} 月・${m + 6} 月`, 16), PANEL) + DAYS.map(j => named(day(m, j))).join('')).join(''), 10);

  // docs/OPERATIONS.md「ほかのすくみの案」と同じ式
  const three = (a, b) => [0, 0, 1, 0, -1, 0][S.relation(a, b)];
  const five = (a, b) => (a === 5 || b === 5 || a === b ? 0 : [0, -1, 1, -1, 1][(b - a + 5) % 5]);
  const tally = (f, a) => [1, -1, 0].map(r => V.filter(b => b !== a && f(a, b) === r).length);
  for (const a of V) { assert.deepEqual(tally(three, a), [1, 1, 3]); assert.deepEqual(tally(five, a), a === 5 ? [0, 0, 5] : [2, 2, 1]); }
  const tones = f => table2(f, { show: (r, h) => tcell(r, h) });

  const NAMES = [['六界・六大', '地 水 火 風 空 識', '『界分別経』、空海『即身成仏義』の列挙順'], ['六府', '水 火 金 木 土 穀', '『春秋左氏伝』文公七年の列挙順'], ['六気', '陰 晦 風 雨 明 陽', '『春秋左氏伝』昭公元年。not で対が入れ替わる並べ方'],
    ['六方（立体）', '東 南 上 下 北 西', '『尸迦羅越六方礼経』。not で対が入れ替わる並べ方'], ['平面の六方向', '東 南東 南西 西 北西 北東', '正六角形のマスの隣。六色の色相と同じ向き']];
  const names = grid('150px repeat(6, 76px) 1fr', cell(text('読み方', 16, SUB), PANEL) + V.map(v => cell(hchip(v), PANEL)).join('') + cell(text('並びの由来', 16, SUB), PANEL)
    + NAMES.map(([n, xs, from]) => cell(text(n, 16), PANEL) + xs.split(' ').map(x => cell(text(x, 16), '#ffffff', 40, `box-shadow: inset 0 0 0 1px ${RULE}`)).join('')
      + cell(text(from, 16, SUB), '#ffffff', 40, `align-items: flex-start; padding-left: 14px; box-shadow: inset 0 0 0 1px ${RULE}`)).join(''), 10);

  return page({
    title: '値の読み方（解釈の一例）',
    sub: 'パッケージが定めているのは、0〜5 の値と演算の結果だけ。ここにある読み方は、どれも関数にしていない',
    body: col(12, h2('六曜として使う', '日送りは add。翌日は add(x, 1)'), calendar,
        note('旧暦の月 m と日 j の六曜は、(m + j − 2) を 6 で割った余り。同じ月の中では 1 日ごとに 1 歩進み、赤口（5）の翌日は先勝（0）。月が変わると、朔日はその月の配当から数え直す。'))
      + row(41,
        block('3＋3', '三すくみが 2 組', tones(three), '同じ組の中で、2 歩先に有利。', '組は 0・2・4 と 1・3・5。別の組とは互角。'),
        block('1＋5', '五行と、中心の中立', tones(five), '0〜4 は、quint-logic の勝敗と同じ。', '5 はどの値とも互角。'),
        col(12, h2('表の読み方'), col(6, toneKey(1, 'a が有利'), toneKey(0, '互角'), toneKey(-1, 'b が有利')),
          note(`行が a、列が b。パッケージの ${mono('advantage', 16)} とは別の決め方で、どちらも関数にはしていない。`, 306)))
      + col(12, h2('名前の候補', '名前の並びを借りているだけで、演算は割り当てていない'), names),
    foot: '六曜の並びは、国立国会図書館「日本の暦」による。名前の候補の由来と、すくみの表の式は docs/OPERATIONS.md「値の読み方（解釈の一例）」にある。旧暦の月日を求めることは、このパッケージの外の仕事。',
  });
}

// ---- 11. 6 進の桁の応用（cheatsheat/）----
// 固定除算の二度掛け。色の役割は 6 リポジトリの除算の図で共通: 商＝紺、余りの材料 L＝淡い琥珀、余り＝濃い琥珀、使わない桁＝白
const DV = {
  q: { bg: '#1f4e8c', fg: '#ffffff', bd: '#1f4e8c', ink: '#1f4e8c' },
  l: { bg: '#fbe6c8', fg: '#7a4210', bd: '#e8bf86', ink: '#8a4b14' },
  r: { bg: '#e0973a', fg: '#2b1700', bd: '#c27a1f', ink: '#8a4b14' },
  x: { bg: '#ffffff', fg: '#9aa0a6', bd: RULE, ink: SUB },
};
const dvCell = (d, role) => `<span style="display: inline-flex; align-items: center; justify-content: center; width: 24px; height: 30px; box-sizing: border-box; border-radius: 5px; border: 1px solid ${DV[role].bd}; background: ${DV[role].bg}; color: ${DV[role].fg}; font-family: ${MONO}; font-size: 16px; font-weight: 700">${d}</span>`;
const dvGroup = (s, role) => `<span style="display: inline-flex; gap: 3px">${[...s].map(d => dvCell(d, role)).join('')}</span>`;
// 二度掛けの 2 行。各行は [見出し, 左の桁, 右の桁, 左の役, 右の役, 結果]。縦線の位置を揃える
const twoStep = rows => `<div style="display: grid; grid-template-columns: auto auto 2px auto auto; justify-content: start; align-items: center; gap: 8px 6px">${rows.map(([lab, l, r, lr, rr, res]) => `<span style="font-family: ${MONO}; font-size: 16px; color: ${SUB}; white-space: nowrap">${lab}</span><span style="justify-self: end">${dvGroup(l, lr)}</span><span style="width: 2px; height: 34px; background: ${INK}"></span>${dvGroup(r, rr)}<span style="margin-left: 8px; font-size: 16px; font-weight: 700; color: ${DV[lr].ink}; white-space: nowrap">${res}</span>`).join('')}</div>`;
function appliedFig() {
  const n6 = v => Number(v);
  // 桁のマス。数と色は桁の値
  const dcell = (v, size = 34, mark = false) => cell(mono(v, 16, C[v].fg, 600), C[v].bg, size, mark ? MARK : '');
  const digits = (ds, size = 34, marks = []) => grid(`repeat(${ds.length}, ${size}px)`, ds.map((d, i) => dcell(n6(d), size, marks.includes(i))).join(''), 8);
  const lab = (s, w) => `<div style="flex: none; width: ${w}px">${text(s, 16, SUB)}</div>`;
  const line = (...xs) => `<div style="display: flex; align-items: center; gap: 10px">${xs.join('')}</div>`;
  // カードの見出しは名前と、その下に一言（関数名ではないので等幅にしない）
  const big = (name, sub, inner) => `<div style="box-sizing: border-box; height: 100%; padding: 18px 20px; border-radius: 12px; border: 1px solid ${RULE}; background: #ffffff">${col(12, col(2, serifH(name, 17), small(sub)), inner)}</div>`;
  const cards3 = (...xs) => `<div style="display: grid; grid-template-columns: repeat(3, 306px); column-gap: 41px; align-items: stretch">${xs.join('')}</div>`;

  // 1. 上位の桁を読む割り算
  assert.equal(R.b, 6n); assert.equal(R.x, 44n); assert.equal(R.k, 3); assert.equal(R.W, 5);
  const B = R.b ** BigInt(R.k), e = R.x * R.y - B;
  assert.equal(B, 216n); assert.equal(e, 4n); assert.ok(R.N * e < B);
  assert.equal(R.x.toString(6), '112');
  const show = [4n, 5n, 35n];
  { const h6 = R.high(6n), L6 = BigInt(parseInt(h6.low, 6)); assert.deepEqual([h6.top, h6.low, h6.q, L6], ['01', '120', 1n, 48n]); assert.equal((L6 * R.y).toString(6).padStart(5, '0'), '01040'); assert.equal(L6 * R.y / B, 1n); assert.equal(R.direct(6n), 1n); }
  const divRow = n => {
    const { top, low, q, r } = R.high(n);
    assert.equal(q, n / R.y); assert.equal(r, n % R.y);
    const ds = [...top + low].map(Number);
    const tops = grid(`repeat(2, 34px)`, ds.slice(0, 2).map(d => dcell(d, 34, true)).join(''), 8);
    const lows = `<div style="opacity: 0.45">${digits(ds.slice(2))}</div>`;
    return line(lab(`n = ${n}`, 66), mono(`${n.toString(6).padStart(2, '0')} × 112 =`, 16, INK, 600), tops,
      `<span style="width: 2px; height: 34px; background: ${INK}"></span>`, lows,
      `<span style="margin-left: 8px">${text(`商 <b>${q}</b>　余り <b>${r}</b>`, 16)}</span>`);
  };
  const division = card(row(40,
    col(10, serifH('5 で割る商を、掛けて上の 2 桁から読む'),
      note(`6 進 2 桁の n（0〜35）に 44（6 進 ${mono('112', 16)}）を掛け、下の 3 桁を捨てる。残った上の 2 桁が n ÷ 5 の商。割り算の命令を使わない。`, 420),
      note(`条件は ${mono('N·e < B', 16)}。B = 6³ = 216、e = 44 × 5 − 216 = 4、N·e = 140 で成り立つので、下の 3 桁 L に 5 を掛けた二度目の積の上の 2 桁が余りになる（下の n = 6）。`, 420)),
    col(10, ...show.map(divRow), small('太枠が読む桁、薄い桁は商には使わない桁。n と商・余りは十進、マスは 6 進'),
      twoStep([['n = 6　一度目 × 112 =', '01', '120', 'q', 'l', '商 1'], ['二度目 L × 5 =', '01', '040', 'r', 'x', '余り 1']]))));

  // 2. 多重集合
  const bg = R.bag(5n, 1n);
  assert.deepEqual(bg, { common: 1n, left: 4n, complement: 0n });
  const slots = (count, color) => `<div style="display: flex; gap: 4px">${[1, 2, 3, 4, 5].map(i => `<span style="width: 18px; height: 18px; border-radius: 50%; box-sizing: border-box; ${i <= count ? `background: ${color}` : `border: 1.5px solid ${RULE}`}"></span>`).join('')}</div>`;
  const bag = big('多重集合', '1 桁 = 1 種類の個数（0〜5）',
    col(8, line(lab('a = 5', 50), slots(5, INK)), line(lab('c = 1', 50), slots(1, SUB)))
    + note(`共通 ${mono('min', 16)} = <b>1</b>、差 = <b>4</b>、上限 5 に対する補 = <b>0</b>。コピーを並べず、桁ごとの最小値と引き算で求める。`));

  // 3. ワード内並列の比較
  const A = [5n, 0n, 1n], C1 = [1n, 1n, 1n];
  const flags = R.compare(A, C1);
  assert.equal(R.bits, 3n); assert.equal(flags, 0b100000001n);
  const pack = xs => xs.reduce((w, a) => w * 16n + a, 0n);
  const guard = pack(A.map(() => 8n));
  const lanes = (w, mark) => (w).toString(2).padStart(12, '0').match(/.{4}/g).map(q => mono(mark ? `<b style="color: ${C[4].fg}">${q[0]}</b>${q.slice(1)}` : q, 16)).join('<span style="display: inline-block; width: 10px"></span>');
  const diff = (pack(A) | guard) - pack(C1);
  const par = big('ワード内並列', '1 桁 = 3 ビット＋ガード 1 ビット',
    col(6, line(lab('X＋ガード', 64), lanes(pack(A) | guard, true)), line(lab('− Y', 64), lanes(pack(C1), false)), line(lab('＝', 64), lanes(diff, true)))
    + note(`残ったガード（青い字）が、その桁で X ≥ Y。${mono('501', 16)} と ${mono('111', 16)} を一度の引き算で比べて、真・偽・真。`));

  // 4. 反射 Gray
  const idx = ['004', '005', '010', '011'].map(t => [...t].map(BigInt));
  const codes = idx.map(t => R.gray(t));
  codes.forEach((c, i) => { if (i) assert.equal(c.filter((d, j) => d !== codes[i - 1][j]).length, 1); });
  const last = R.gray([5n, 5n, 5n]);
  assert.deepEqual(last, [5n, 0n, 0n]);
  assert.equal(S.add(5, 1), 0);
  const changed = i => (i ? codes[i].map((d, j) => (d !== codes[i - 1][j] ? j : -1)).filter(j => j >= 0) : []);
  const gray = big('反射 Gray 符号', '次の語へは 1 桁だけ ±1',
    col(6, ...idx.map((t, i) => line(lab(t.join(''), 40), mono('→', 16, SUB), digits(codes[i], 30, changed(i)))))
    + note(`太枠が変わった桁。最後の ${mono('500', 16)} から最初の ${mono('000', 16)} へも 1 桁だけ変わり、mod 6 の輪の上では 1 歩（${mono('add(5, 1)', 16)} = 0）。`));

  // 5. Morton 順
  const cellM = (x, y) => {
    const code = R.morton([0n, BigInt(x)], [0n, BigInt(y)]);
    assert.deepEqual(code.map(Number), [0, 0, y, x]);
    const hit = (x === 5 && y === 0) || (x === 0 && y === 1);
    return cell(mono(`${y}${x}`, 16, hit ? INK : SUB, hit ? 600 : 400), hit ? C[2].bg : '#ffffff', 32, hit ? MARK : `box-shadow: inset 0 0 0 1px ${RULE}`);
  };
  const morton = big('Morton 順', '桁を x・y 交互に並べる',
    grid('30px repeat(6, 34px)', cell(text('y', 16, SUB), PANEL, 32) + V.map(x => cell(mono(x, 16, SUB), PANEL, 32)).join('')
      + V.map(y => cell(mono(y, 16, SUB), PANEL, 32) + V.map(x => cellM(x, y)).join('')).join(''), 8)
    + note(`マスは番号 x + 6y（6 進 2 桁で上が y、下が x）。番号 05 の次は 10 で、格子の上では隣ではない。` + (() => { const rs = R.mortonRanges(5n, 5n, 6n, 6n).map(([p, q]) => [Number(p), Number(q)]); const all = rs.at(-1)[1] - rs[0][0] + 1; if (rs.length !== 4 || rs.some(([p, q]) => p !== q) || all !== 218) throw new Error('範囲検索の数が変わった'); return `範囲検索では、x・y が 5〜6 の 4 点の番号 ${rs.map(r => r[0]).join('・')} の間に、範囲外の ${all - 4} 個が入る（mortonRanges は 4 区間を返す）。`; })()));

  // 6. 記号列とトライ
  const word = [5n, 0n, 1n], ix = R.index(word);
  assert.equal(ix.rank(1n, 3), 1); assert.equal(ix.select(1n, 0), 2); assert.equal(ix.select(1n, 1), -1);
  const pos = grid('repeat(3, 34px)', [0, 1, 2].map(i => cell(mono(i, 16, SUB), PANEL, 22)).join('') + word.map(d => dcell(n6(d))).join(''), 8);
  const count = R.trie([[0n, 1n], [0n, 2n], [1n, 0n]]);
  assert.equal(count([]), 3); assert.equal(count([0n]), 2); assert.equal(count([1n]), 1); assert.equal(count([3n]), 0);
  const tn = (x, y, s, n) => `<circle cx="${x}" cy="${y}" r="13" fill="#ffffff" stroke="${INK}" stroke-width="1.5"></circle>${label(n, x, y + 4.5, { fs: 16, color: INK, mono: true, weight: 600 })}${s ? label(s, x, y - 18, { fs: 16, mono: true }) : ''}`;
  const edge = (x1, y1, x2, y2) => `<path d="M ${x1} ${y1 + 13} L ${x2} ${y2 - 13}" stroke="${SUB}" stroke-width="1.5"></path>`;
  const trieSvg = svg(170, 120, 'トライ。根は 3 語、枝 0 は 2 語で、その下に 01 と 02、枝 1 は 1 語で、その下に 10', edge(85, 16, 45, 62) + edge(85, 16, 125, 62) + edge(45, 62, 20, 104) + edge(45, 62, 70, 104) + edge(125, 62, 125, 104)
    + tn(85, 16, '', 3) + tn(45, 62, '', 2) + tn(125, 62, '', 1) + tn(20, 104, '', 1) + tn(70, 104, '', 1) + tn(125, 104, '', 1)
    + label('0', 58, 42, { fs: 16, mono: true }) + label('1', 112, 42, { fs: 16, mono: true }) + label('1', 25, 86, { fs: 16, mono: true }) + label('2', 64, 86, { fs: 16, mono: true }) + label('0', 132, 86, { fs: 16, mono: true }));
  const index = big('記号列とトライ', '最大 6 分岐',
    row(20, col(8, small('位置'), pos), trieSvg)
    + col(2, ...['rank(1, 3) = 1', 'select(1, 0) = 2', 'select(1, 1) = −1'].map(t => `<div>${mono(t, 16, INK)}</div>`))
    + note(`左は ${mono('501', 16)} の記号ごとの出現位置。右は ${mono('01・02・10', 16)} のトライで、丸の数は通った語の数。先頭が 0 の語は 2 個。`));

  // 7. 先読み加算
  const a3 = [5n, 5n, 5n], c3 = [0n, 0n, 0n], sum = R.prefix(a3, c3, 1n);
  assert.deepEqual(sum, [1n, 0n, 0n, 0n]);
  const kind = s => (s >= 6n ? 'G' : s === 5n ? 'P' : '·');
  const sums = a3.map((a, i) => a + c3[i]);
  const tag = s => cell(mono(s, 16, INK, 600), PANEL, 30);
  const adder = big('先読み加算', '桁の和 s ≥ 6 で生成 G、s = 5 で伝播 P',
    grid('64px repeat(4, 38px)',
      cell(text('A', 16, SUB), PANEL, 30) + cell('', '#ffffff', 30) + a3.map(d => dcell(n6(d), 30)).join('')
      + cell(text('C ＋ 1', 16, SUB), PANEL, 30) + cell('', '#ffffff', 30) + c3.map(d => dcell(n6(d), 30)).join('')
      + cell(text('種類', 16, SUB), PANEL, 30) + cell('', '#ffffff', 30) + sums.map(s => tag(kind(s))).join('')
      + cell(text('和', 16, SUB), PANEL, 30) + sum.map(d => dcell(n6(d), 30)).join(''), 8)
    + note(`P が並んでも、上位と下位の組 ${mono('(G<sub>H</sub> ∨ P<sub>H</sub>·G<sub>L</sub>, P<sub>H</sub>·P<sub>L</sub>)', 16)} を倍々にまとめて、桁上がりを段の数 2 で求める。`));

  return page({
    title: '6 進の桁の応用',
    sub: '0〜5 を位取りの桁として並べたときの使い方。本体の演算（mod 6 の環）とは別に、桁の列を整数・個数・記号として扱う',
    body: division + cards3(bag, par, gray) + cards3(morton, index, adder),
    foot: `どの値も cheatsheat/examples/radix.mjs を実行して得たもので、テストは全数照合している。どれも二値 CPU 上の JavaScript のデモで、6 値の信号を使う回路の動作と処理速度は確かめていない。式の出典と検査の件数は cheatsheat/README.md にある。`,
  });
}

function divideFig() {
  // 上位桁で割る: 商の条件 Te < B と、余りの条件 Ne < B（Lemire ほか 定理1・2）
  const B = 6n ** 3n;
  const cases = [
    { name: '主例（cheatsheat の設定）', N: R.N, y: R.y, x: R.x },
    { name: '条件を変えた例', N: 30n, y: 16n, x: 14n, n: 27n },
  ].map(c => {
    assert.equal(c.x, (B + c.y - 1n) / c.y); // x は B / y の切り上げ
    const e = c.x * c.y - B, T = c.N - (c.N + 1n) % c.y;
    let quotient = true, remainder = true;
    for (let n = 0n; n <= c.N; n++) {
      if (n * c.x / B !== n / c.y) quotient = false;
      if ((n * c.x % B) * c.y / B !== n % c.y) remainder = false;
    }
    assert.equal(quotient, T * e < B); // 定理1: 商は Te < B が必要十分
    assert.equal(remainder, c.N * e < B); // 定理2: 直接の余りは Ne < B が必要十分
    return { ...c, e, T, Te: T * e, Ne: c.N * e, quotient, remainder };
  });
  const [main, alt] = cases;
  assert.deepEqual([main.e, main.T, main.Te, main.Ne, main.quotient, main.remainder], [4n, 34n, 136n, 140n, true, true]);
  assert.deepEqual([alt.e, alt.T, alt.Te, alt.Ne, alt.quotient, alt.remainder], [8n, 15n, 120n, 240n, true, false]);
  // 反例 n = 27 の読み方
  const n = alt.n, p = n * alt.x, q = p / B, low = p % B, wrong = low * alt.y / B;
  assert.deepEqual([p, q, low, wrong, n % alt.y, n - q * alt.y], [378n, 1n, 162n, 12n, 11n, 11n]);
  assert.equal(p.toString(6), '1430');
  // 主例では直接の余りが合うことを実装でも確かめる
  for (let m = 0n; m <= R.N; m++) assert.equal(R.direct(m), m % R.y);

  const OK = C[2], NG = C[0];
  const W0 = 440, SCALE = 280, px = v => 12 + Number(v) * (W0 - 70) / SCALE;
  const gauge = c => {
    const bar = (v, y, name) => {
      const t = v < B ? OK : NG;
      return `<rect x="${px(0)}" y="${y}" width="${(px(v) - px(0)).toFixed(1)}" height="22" rx="4" fill="${t.bg}"></rect>`
        + `<rect x="${(px(v) - 3).toFixed(1)}" y="${y}" width="3" height="22" fill="${t.dot}"></rect>`
        + label(name, px(0) + 8, y + 15.5, { anchor: 'start', fs: 16, color: INK, mono: true, weight: 600 })
        + label(`${v}`, px(v) + 8, y + 15.5, { anchor: 'start', fs: 16, color: t.fg, mono: true, weight: 600 });
    };
    return svg(W0, 104, `${c.name}。Te = ${c.Te}、Ne = ${c.Ne}、B = 216`,
      bar(c.Te, 14, 'Te') + bar(c.Ne, 46, 'Ne')
      + `<path d="M ${px(B).toFixed(1)} 6 L ${px(B).toFixed(1)} 78" stroke="${INK}" stroke-width="2" stroke-dasharray="4 4"></path>`
      + `<path d="M ${px(0)} 78 L ${W0 - 12} 78" stroke="${RULE}" stroke-width="1"></path>`
      + label('B = 216', px(B), 97, { fs: 16, color: INK, mono: true, weight: 600 })
      + label('0', px(0), 97, { fs: 16, mono: true }));
  };
  const verdict = (ok, s) => `<div style="display: flex; align-items: center; gap: 10px"><span style="flex: none; width: 60px; border-radius: 6px; background: ${(ok ? OK : NG).bg}; text-align: center; line-height: 26px">${mono(ok ? '一致' : '不一致', 16, (ok ? OK : NG).fg, 600)}</span>${text(s)}</div>`;
  const params = c => grid('repeat(5, 1fr)',
    ['N', 'y', 'x', 'e = xy − B', 'T'].map(h => cell(text(h, 16, SUB), PANEL, 28)).join('')
    + [c.N, c.y, c.x, c.e, c.T].map(v => cell(mono(v, 16, INK, 600), '#ffffff', 34, `box-shadow: inset 0 0 0 1px ${RULE}`)).join(''), 8);
  const caseCard = (c, extra) => card(col(14, serifH(c.name, 17), params(c), gauge(c),
    col(6, verdict(c.quotient, `商（上の桁）：0〜${c.N} の全 ${c.N + 1n} 入力`), verdict(c.remainder, `下位桁から読む余り：同じ全 ${c.N + 1n} 入力`)), extra), 488);

  const mainNote = note(`Ne = 140 < 216 なので、商も余りも下位桁から求まる（デモの ${mono('high', 16)}・${mono('direct', 16)}）。`);
  const altNote = note(`n = 27：27 × 14 = 378 = ${mono('1│430', 16)}（6 進）。商は上の ${mono('1', 16)} で正しいが、下位 ${mono('430', 16)} = 162 から読む余りは 162 × 16 ÷ 216 = <b>12</b>（正解 11）。余りは商から ${mono('n − q·y', 16)} = 27 − 16 = 11 と引き戻せる。`);

  return page({
    title: '上位の桁で割るときの、商の条件と余りの条件',
    sub: 'x = ⌈B ÷ y⌉、B = 6³ = 216 として、n·x を B で割る。商は Te < B、下位桁から読む余りは Ne < B のときだけ全入力で正しい',
    body: `<div style="display: flex; gap: 24px; align-items: stretch">${caseCard(main, mainNote)}${caseCard(alt, altNote)}</div>`
      + note(`T = N − ((N + 1) mod y)：N 以下で、y で割った余りが y − 1 になる最大の数。T ≤ N なので Ne < B なら Te < B も成り立つが、逆は成り立たない（右の例）。`),
    foot: `条件は Lemire・Bartlett・Kaser「Integer Division by Constants: Optimal Bounds」（arXiv:2012.12369v3）の定理 1・2 を 6 進に当てはめたもの。一致・不一致は、図を作るときに全入力を実際に割って確かめた。`,
  });
}

// ---- 図 13〜16: 「詳しく」の文章が中心の節に添える図 ----
const repo = p => readFileSync(new URL(`../../../${p}`, import.meta.url), 'utf8');
const NG2 = { bg: '#eceef0', fg: '#5c6166' };
const pill = (s, t = GREY) => `<span style="display: inline-block; border-radius: 6px; padding: 0 8px; background: ${t.bg}; line-height: 24px">${mono(s, 16, t.fg, 600)}</span>`;
const th = s => cell(text(s, 16, SUB), PANEL, 30);
const td = (inner, h = 40, extra = '') => cell(inner, '#ffffff', h, `box-shadow: inset 0 0 0 1px ${RULE}; ${extra}`);

function guardsFig() {
  // 1. not(x) に渡した入力ごとの結果を、実装を呼んで得る
  const inputs = [[-1, '-1'], ...V.map(v => [v, `${v}`]), [6, '6'], [2.5, '2.5'], ['3', "'3'"], [true, 'true'], [-0, '-0']];
  const tried = inputs.map(([x, shown]) => {
    try { return { shown, ok: true, out: S.not(x) }; } catch (e) { assert.ok(e instanceof RangeError); return { shown, ok: false }; }
  });
  assert.deepEqual(tried.filter(t => t.ok).map(t => t.shown), ['0', '1', '2', '3', '4', '5', '-0']);
  assert.equal(S.not(-0), 5);
  const strip = grid(`repeat(${tried.length}, 1fr)`,
    tried.map(t => cell(mono(t.shown, 16, INK, 600), t.ok ? '#ffffff' : NG2.bg, 34, `box-shadow: inset 0 0 0 1px ${RULE}`)).join('')
    + tried.map(t => t.ok ? cell(chip(t.out), C[t.out].bg, 40) : cell(mono('Range<br>Error', 16, NG2.fg, 600), NG2.bg, 40, 'line-height: 18px; text-align: center')).join(''), 8);
  // 2. 掛け算で 1 に届くかどうかが、逆数の有無を決める
  const reach = V.map(x => [...new Set(V.map(k => S.multiply(x, k)))].sort());
  const inv = V.map(x => { try { return S.inverse(x); } catch (e) { return e.message; } });
  assert.deepEqual(inv.map(r => typeof r === 'number' ? r : null), [null, 1, null, null, null, 5]);
  assert.match(inv[0], /^0 has no inverse/);
  for (const x of [2, 3, 4]) { assert.ok(!reach[x].includes(1)); assert.match(inv[x], /only 1 and 5/); }
  for (const x of [1, 5]) { assert.equal(reach[x].length, 6); assert.equal(S.multiply(x, inv[x]), 1); }
  const verdictOf = x => x === 0 ? ['0 では割れない', NG2] : typeof inv[x] === 'number' ? [`逆数 ${inv[x]}`, C[2]] : ['逆数が無い', NG2];
  const invRows = V.map(x => {
    const [s, t] = verdictOf(x);
    const dots = V.map(v => `<span style="display: inline-block; width: 14px; height: 14px; border-radius: 50%; box-sizing: border-box; ${reach[x].includes(v) ? `background: ${C[v].dot}` : `border: 1.5px solid ${RULE}`}"></span>`).join('');
    return `<div style="display: grid; grid-template-columns: 50px 140px 1fr; align-items: center; gap: 12px; height: 32px">${chip(x)}<span style="display: flex; gap: 6px">${dots}</span>${pill(s, t)}</div>`;
  }).join('');
  // 3. 言語ごとの例外の名前（C# はソースに書いてある名前を確かめる）
  const cs = repo('unity/Runtime/SextLogic.cs'), cli = repo('skills/sext-logic/scripts/sext-eval.mjs');
  for (const name of ['ArgumentOutOfRangeException', 'DivideByZeroException', 'ArgumentException(']) assert.ok(cs.includes(name), name);
  assert.match(cli, /exit code 2/);
  const langs = ['JavaScript', 'C#', '式評価'];
  const cases = [
    ['0〜5 でない値・整数でない値', ['RangeError', 'ArgumentOutOf<br>RangeException', 'エラー<br>（終了コード 2）']],
    ['0 の逆数・0 での割り算', ['RangeError', 'DivideByZero<br>Exception', '表では —']],
    ['2・3・4 の逆数・割り算', ['RangeError<br>（理由つき）', 'Argument<br>Exception', '表では —']],
  ];
  const table = grid('150px repeat(3, 1fr)',
    [th(''), ...langs.map(th)].join('')
    + cases.map(([what, xs]) => td(text(what, 16), 56, 'align-items: flex-start; padding: 0 10px') + xs.map(s => td(mono(s, 16, INK, 600), 56, 'text-align: center; line-height: 20px')).join('')).join(''), 8);
  return page({
    title: '受け付ける値と、値の無い計算',
    sub: '入力は 0〜5 の整数だけ。逆数と割り算は、掛けて 1 に届く 1 と 5 でだけ計算できる',
    body: card(col(14, serifH('not(x) に渡したとき', 17), strip,
        small(`上が入力、下が結果（${mono('5 − x', 16, SUB)}）。文字列や真偽値は数に変換しない。${mono('-0', 16, SUB)} は 0 として扱う。`)))
      + row(24,
        card(col(12, serifH('x にどの値を掛けると、何になるか', 17), small('点は x·k mod 6（k = 0〜5）に現れる値。1 が無ければ逆数は無い'), invRows), 400),
        card(col(14, serifH('言語ごとの知らせ方', 17), table, small('式評価は、変数を含む式なら表の該当マスを — にし、値の決まった式ならエラーで止まる。')), 576)),
    foot: `値は作図時に ${mono('js/sext.js', 16, SUB)} を呼んで得た。C# の例外の名前は ${mono('unity/Runtime/SextLogic.cs', 16, SUB)} に書かれていることを確かめている。`,
  });
}

function mapFig() {
  // 演算を「見方」×「受け取るもの → 返すもの」で並べる。全関数を一度ずつ置いたことを確かめる
  const views = [
    ['一列の論理', { vv: ['not', 'mirror'], vvv: ['and', 'or', 'nand', 'nor', 'xor', 'xnor', 'implies', 'min', 'max', 'median'] }],
    ['ほかの体系', { vvv: ['impliesLukasiewicz', 'andLukasiewicz', 'orLukasiewicz', 'impliesGodel', 'impliesSugihara'] }],
    ['LET_K⁺', { vv: ['notLet', 'classical'], vvv: ['andLet', 'orLet', 'impliesLet'] }],
    ['環（mod 6）', { vv: ['negate', 'inverse'], vvv: ['add', 'subtract', 'multiply', 'divide'] }],
    ['2×3', { vn: ['mod2', 'mod3', 'high', 'low'], nv: ['fromResidues', 'fromDigits'] }],
    ['輪', { vv: ['opposite'], vvn: ['relation', 'advantage'] }],
    ['平衡 6 進', { vn: ['toLeft', 'toRight'], nv: ['fromLeft', 'fromRight'] }],
  ];
  const fns = Object.keys(S).filter(k => typeof S[k] === 'function').sort();
  assert.deepEqual(views.flatMap(([, g]) => Object.values(g).flat()).sort(), fns);
  const ints = Array.from({ length: 13 }, (_, i) => i - 4);
  const range = xs => { const s = [...new Set(xs)].sort((a, b) => a - b); for (let i = 1; i < s.length; i++) assert.equal(s[i], s[i - 1] + 1); return `${num(s[0])}〜${num(s.at(-1))}`; };
  const accepts = (f, i, arity) => ints.filter(d => { try { f(...Array.from({ length: arity }, (_, j) => j === i ? d : 0)); return true; } catch { return false; } });
  const desc = {};
  for (const [, g] of views) for (const [kind, names] of Object.entries(g)) for (const n of names) {
    const f = S[n], ar = f.length, outs = [];
    if (kind === 'nv') {
      assert.equal(ar, n.startsWith('from') && (n === 'fromLeft' || n === 'fromRight') ? 1 : 2);
      const r = Array.from({ length: ar }, (_, i) => accepts(f, i, ar));
      for (const a of r[0]) for (const b of r[1] ?? [undefined]) { const v = ar === 1 ? f(a) : f(a, b); assert.ok(V.includes(v)); outs.push(v); }
      assert.equal(range(outs), '0〜5');
      const names = { fromResidues: ['r2', 'r3'], fromDigits: ['high', 'low'], fromLeft: ['d'], fromRight: ['d'] }[n];
      desc[n] = r.map((x, i) => `${names[i]} ${range(x)}`).join('・');
      continue;
    }
    const expectAr = { vv: 1, vvv: n === 'median' ? 3 : 2, vn: 1, vvn: 2 }[kind];
    assert.equal(ar, expectAr, n);
    const args = ar === 1 ? V.map(a => [a]) : ar === 2 ? V.flatMap(a => V.map(b => [a, b])) : V.flatMap(a => V.flatMap(b => V.map(c => [a, b, c])));
    for (const a of args) { try { outs.push(f(...a)); } catch (e) { assert.ok(n === 'inverse' || n === 'divide', n); } }
    if (kind === 'vv' || kind === 'vvv') assert.ok(outs.every(v => V.includes(v)), n);
    else desc[n] = range(outs);
  }
  const partial = new Set(['inverse', 'divide']);
  const fn = (n, k) => `<div style="display: flex; ${k === 'nv' ? 'flex-direction: column; gap: 0' : 'align-items: baseline; gap: 6px'}; white-space: nowrap">${mono(n + (partial.has(n) ? '*' : ''), 16, INK, 600)}${desc[n] ? desc[n].split('・').map(d => mono(d, 16, SUB)).join(k === 'nv' ? '' : '・') : ''}</div>`;
  const kinds = [['vv', '値 → 値'], ['vvv', '値 × 値 → 値'], ['vn', '値 → 数'], ['vvn', '値 × 値 → 数'], ['nv', '数 → 値']];
  const body = grid('112px 124px 1fr 140px 158px 176px',
    [th('見方'), ...kinds.map(([, s]) => th(s))].join('')
    + views.map(([name, g]) => td(text(name, 16), 0, 'align-items: flex-start; justify-content: flex-start; padding: 10px 12px')
      + kinds.map(([k]) => g[k]
        ? td(`<div style="display: flex; flex-wrap: wrap; gap: 4px 14px">${g[k].map(n => fn(n, k)).join('')}</div>`, 0, 'align-items: stretch; justify-content: flex-start; padding: 10px 12px')
        : cell('', '#fafbfc', 0)).join('')).join(''), 10);
  return page({
    title: '演算の地図：何を受け取り、何を返すか',
    sub: `${fns.length} の関数を、見方（行）と、受け取るもの → 返すもの（列）で並べた。「値」は 0〜5、「数」はそれ以外の整数`,
    body: body + note(`数の列の右の小さな字は、とり得る範囲（${mono('数 → 値', 16)} では受け付ける範囲）。* の 2 つは、割る数が 1 か 5 のときだけ値を返す。${mono('median', 16)} は 3 つの値を受け取る。`),
    foot: `関数の顔ぶれは ${mono('js/sext.js', 16, SUB)} の書き出しと一致することを、範囲と入出力の型は全入力を実際に呼んで確かめた。式と内容は下の表と docs/OPERATIONS.md にある。`,
  });
}

// 2 つのソースから、4 つの入れ方へ
// Python 版を動かす。値は JavaScript と同じになるはず
const ROOT = fileURLToPath(new URL('../../../', import.meta.url));
const python = code => { const r = spawnSync('python', ['-c', `import sys; sys.path.insert(0, "python"); import sext_logic as L\n${code}`], { cwd: ROOT, encoding: 'utf8' }); if (r.status !== 0) throw new Error(`python: ${r.stderr}`); return r.stdout.trim(); };
const pyCount = f => { const r = spawnSync('python', ['-m', 'unittest', 'discover', '-s', 'tests', '-p', f], { cwd: ROOT, encoding: 'utf8' }); if (r.status !== 0) throw new Error(`python ${f}: ${r.stderr}`); assert.ok(!/skipped/.test(r.stderr), `${f}: 省略あり`); return +r.stderr.match(/^Ran (\d+) tests?/m)[1]; };

function packagesFig() {
  const pkg = JSON.parse(repo('package.json')), upm = JSON.parse(repo('unity/package.json')), plugin = JSON.parse(repo('.claude-plugin/plugin.json'));
  const csproj = repo('dotnet/RadianN.SextLogic.csproj'), evalSrc = repo('skills/sext-logic/scripts/sext-eval.mjs'), pyproject = repo('pyproject.toml');
  const id = /<PackageId>(.+?)<\/PackageId>/.exec(csproj)[1], tfm = /<TargetFramework>(.+?)<\/TargetFramework>/.exec(csproj)[1];
  const pyName = /^name = "(.+?)"/m.exec(pyproject)[1], pyVer = /^version = "(.+?)"/m.exec(pyproject)[1], pyReq = /^requires-python = ">=(.+?)"/m.exec(pyproject)[1];
  assert.deepEqual(pkg.files, ['js/sext.js']);
  assert.ok(csproj.includes('../unity/Runtime/SextLogic.cs'));
  assert.ok(evalSrc.includes("from '../../../js/sext.js'"));
  assert.ok(pyproject.includes('py-modules = ["sext_logic"]') && pyproject.includes('package-dir = {"" = "python"}'));
  assert.ok(!pkg.files.some(f => f.startsWith('cheatsheat')) && !csproj.includes('cheatsheat') && !pyproject.includes('cheatsheat'));
  const ver = pkg.version;
  assert.ok([upm.version, plugin.version, pyVer].every(v => v === ver) && csproj.includes(`<Version>${ver}</Version>`));
  assert.ok(repo('README.md').includes('python -m pip install .'));
  const mul = +python('print(L.multiply(2, 3))');
  assert.equal(mul, S.multiply(2, 3));
  assert.equal(mul, 0);
  const W = 1000, H = 640;
  const src = (x, y, w, title, sub) => `<rect x="${x}" y="${y}" width="${w}" height="76" rx="12" fill="${PANEL}"></rect>` + label(title, x + 20, y + 32, { anchor: 'start', fs: 16, color: INK, mono: true, weight: 600 }) + label(sub, x + 20, y + 56, { anchor: 'start', fs: 16 });
  const dst = (x, y, title, name, how) => `<rect x="${x}" y="${y}" width="460" height="90" rx="12" fill="#ffffff" stroke="${RULE}"></rect>` + label(title, x + 20, y + 29, { anchor: 'start', fs: 16, color: INK, weight: 600 }) + label(name, x + 20, y + 54, { anchor: 'start', fs: 16, color: INK, mono: true }) + label(how, x + 20, y + 78, { anchor: 'start', fs: 16 });
  const D = [16, 116, 236, 356, 456];
  const SY = [73, 243, 413], SX = 36, SW = 404; // 3 つのソース。行き先の組の真ん中にそろえる
  const mid = i => SY[i] + 38;
  const vectors = repo('tests/vectors.txt').split(/\r?\n/).filter(Boolean).length;
  const bus = `<path d="M ${SX} ${mid(0)} L 16 ${mid(0)} L 16 ${mid(2)}" fill="none" stroke="${SUB}" stroke-width="2" stroke-dasharray="6 6"></path>`
    + arrow(16, mid(1), SX, mid(1), { dash: true, color: SUB }) + arrow(16, mid(2), SX, mid(2), { dash: true, color: SUB });
  const inner =
    src(SX, SY[0], SW, 'js/sext.js', 'JavaScript（ES modules）。依存なし')
    + src(SX, SY[1], SW, 'python/sext_logic.py', `Python ${pyReq} 以上。標準ライブラリだけ`)
    + src(SX, SY[2], SW, 'unity/Runtime/SextLogic.cs', 'C# 5、namespace RadianN.Logic。依存なし')
    + dst(540, D[0], 'npm（JavaScript）', `${pkg.name} ${ver}`, 'npm install git+https://…/sext-logic.git#v' + ver)
    + dst(540, D[1], 'Claude Code プラグイン', `/plugin install ${plugin.name}@sext-logic`, 'skills/…/sext-eval.mjs が js/sext.js を読み込む')
    + dst(540, D[2], `Python（${pyReq} 以上）`, `${pyName} ${ver}`, `pip install .（リポジトリ直下）。multiply(2, 3) → ${mul}`)
    + dst(540, D[3], 'Unity（Package Manager）', `${upm.name} ${ver}`, 'git URL の ?path=/unity')
    + dst(540, D[4], `.NET（${tfm}）`, `${id} ${ver}`, 'dotnet/ の csproj が同じ .cs をビルド')
    + link([SX + SW, mid(0)], [540, D[0] + 45], 0) + link([SX + SW, mid(0)], [540, D[1] + 45], 0)
    + link([SX + SW, mid(1)], [540, D[2] + 45], 0)
    + link([SX + SW, mid(2)], [540, D[3] + 45], 0) + link([SX + SW, mid(2)], [540, D[4] + 45], 0)
    + bus
    + label('tests/vectors.txt', SX + 20, 180, { anchor: 'start', fs: 16, color: INK, mono: true, weight: 600 })
    + label(`JavaScript の結果 ${vectors.toLocaleString('en-US')} 件を書き出し、`, SX + 20, 202, { anchor: 'start', fs: 16 })
    + label('Python と C# で 1 件ずつ同じか確かめる', SX + 20, 224, { anchor: 'start', fs: 16 })
    + `<rect x="0" y="${H - 66}" width="${W}" height="62" rx="12" fill="none" stroke="${SUB}" stroke-dasharray="6 6"></rect>`
    + label('cheatsheat/（パッケージには入らない）', 20, H - 38, { anchor: 'start', fs: 16, color: INK, weight: 600 })
    + label('6 進の桁として使う応用例のデモ。radix.mjs・radix.py・SextRadix.cs を、リポジトリから直接動かす', 20, H - 16, { anchor: 'start', fs: 16 });
  assert.ok(['examples/radix.mjs', 'examples/radix.py', 'csharp/SextRadix.cs'].every(f => repo('cheatsheat/' + f).length > 0));
  return page({
    title: '使い方：3 つのソースと、5 つの入れ方',
    sub: 'JavaScript・Python・C# のソースは 1 本ずつ。入れ方の違いは、どこからそのソースを読むかだけ',
    body: svg(W, H, '3 つのソースから 5 つの入れ方へ。js/sext.js は npm と Claude Code プラグインに、python/sext_logic.py は pip install に、unity/Runtime/SextLogic.cs は Unity と .NET に使われる。tests/vectors.txt で 3 つの結果をそろえる。cheatsheat はパッケージに入らない', inner),
    foot: `名前と版（${ver}）は ${mono('package.json', 16, SUB)}・${mono('pyproject.toml', 16, SUB)}・${mono('unity/package.json', 16, SUB)}・${mono('RadianN.SextLogic.csproj', 16, SUB)}・${mono('plugin.json', 16, SUB)} の 5 か所から読み、そろっていることを確かめた。${mono('multiply(2, 3)', 16, SUB)} の値は Python 版を実行して得た。`,
  });
}

function checksFig() {
  const pkg = JSON.parse(repo('package.json'));
  const npmFiles = pkg.scripts.test.replace(/^node --test /, '').split(' ');
  const vectors = repo('tests/vectors.txt').split(/\r?\n/).filter(Boolean).length;
  const csTests = /Action\[\] tests = \{([^}]*)\}/.exec(repo('cheatsheat/tests/SextRadixTests.cs'))[1].split(',').length;
  const pdfDocs = /const docs = \[([^\]]*)\]/.exec(repo('docs/design/work/pdf.mjs'))[1].split(',').length;
  const ps1 = repo('tests/Test-SextLogic.ps1');
  assert.ok(ps1.includes('Test-SextRadix.ps1'));
  assert.equal(vectors, 2144);
  assert.ok(repo('tests/test_sext.py').includes('with_name("vectors.txt")'));
  const pyLogic = pyCount('test_sext.py'), pyRadix = pyCount('test_radix.py');
  const what = {
    'tests/sext.test.js': '法則と表', 'tests/vectors.test.js': 'vectors.txt が実装と合うか', 'tests/siblings.test.js': '兄弟パッケージとの照合',
    'tests/sext-eval.test.js': '式評価スクリプト', 'tests/readme.test.js': 'README の例とリンク', 'cheatsheat/tests/radix.test.mjs': '応用例の全数照合',
  };
  assert.deepEqual(npmFiles, Object.keys(what));
  const lane = (title, cmd, items) => card(col(10, serifH(title, 16), mono(cmd, 16, INK, 600), col(8, ...items.map(([a, b]) => `<div style="display: flex; flex-direction: column; gap: 0">${mono(a, 16, INK)}${text(b, 16, SUB)}</div>`))));
  const tests = `<div style="display: grid; grid-template-columns: 1fr 1fr; gap: 16px">` + [
    lane('JavaScript', 'npm test', npmFiles.map(f => [f.replace(/^.*\//, ''), what[f]])),
    lane('Python（3.10 以上）', 'python -m unittest discover -s tests', [['test_sext.py', `vectors.txt の ${vectors} 件を Python で再生し、整数以外と範囲外を拒否する（${pyLogic} テスト）`], ['test_radix.py', `応用例の Python 版（${pyRadix} テスト）`]]),
    lane('C#（Windows PowerShell）', 'tests/Test-SextLogic.ps1', [['vectors.txt', `${vectors} 件を C# で再生`], ['名前つきの値', 'LET・光の六色の定数'], ['Test-SextRadix.ps1', `応用例の C# 版 ${csTests} テスト（別プロセス）`]]),
    lane('C#（.NET）', 'dotnet run --project …', [['SextRadix.Tests', `応用例の C# 版 ${csTests} テスト`], ['net8.0', 'C# 5 のまま .NET でも動く']]),
  ].join('') + '</div>';
  const gen = (from, to, sub) => `<div style="display: grid; grid-template-columns: 350px 40px 1fr; align-items: center; gap: 8px">${mono(from, 16, INK, 600)}${svg(36, 16, '', arrow(2, 8, 34, 8))}<div>${mono(to, 16, INK)}${text('　' + sub, 16, SUB)}</div></div>`;
  const nFig = Object.keys(figures).length;
  const gens = card(col(10, serifH('作り直すもの（実装を変えたとき）', 16),
    gen('node tests/vectors.mjs', 'tests/vectors.txt', 'JavaScript の結果を 1 行 1 件で'),
    gen('node docs/design/work/operations.mjs', 'docs/OPERATIONS.md', '演算の表（仕様書の正本）'),
    gen('node docs/design/work/build.mjs sext', `docs/design/images/*.png（${nFig} 枚）`, 'とキャンバス用の .dc.html'),
    gen('node docs/design/work/pdf.mjs', `docs/design/work/out/pdf/（${pdfDocs} 本）`, '人が読む文書の PDF')));
  return page({
    title: '確かめ方と、作り直すもの',
    sub: 'JavaScript の実装を正として、Python と C# は同じ結果を返すかで確かめる。表・図・PDF は実装を動かして作る',
    body: tests + gens,
    foot: `件数は ${mono('package.json', 16, SUB)}・${mono('tests/vectors.txt', 16, SUB)}・${mono('cheatsheat/tests/SextRadixTests.cs', 16, SUB)}・${mono('pdf.mjs', 16, SUB)} から数え、Python のテストの数は ${mono('unittest', 16, SUB)} を実行して数えた。CI は無いので、手元で実行する。`,
  });
}

export const figures = {
  ...fixedSumFigures,
  SextNames: { title: 'SextNames', png: 'names.png', html: namesFig() },
  SextRing: { title: 'SextRing', png: 'ring.png', html: ringFig() },
  SextChain: { title: 'SextChain', png: 'chain_logic.png', html: chainFig() },
  SextSystems: { title: 'SextSystems', png: 'chain_systems.png', html: systemsFig() },
  SextLet: { title: 'SextLet', png: 'let.png', html: letFig() },
  SextArith: { title: 'SextArith', png: 'arithmetic.png', html: arithFig() },
  SextBalanced: { title: 'SextBalanced', png: 'balanced.png', html: balancedFig() },
  SextOnlySix: { title: 'SextOnlySix', png: 'only_six.png', html: onlyFig() },
  SextLights: { title: 'SextLights', png: 'lights.png', html: lightsFig() },
  SextReadings: { title: 'SextReadings', png: 'readings.png', html: readingsFig() },
  SextApplied: { title: 'SextApplied', png: 'applied.png', html: appliedFig() },
  SextDivide: { title: 'SextDivide', png: 'divide.png', html: divideFig() },
  SextGuards: { title: 'SextGuards', png: 'guards.png', html: guardsFig() },
  SextMap: { title: 'SextMap', png: 'map.png', html: mapFig() },
  SextPackages: { title: 'SextPackages', png: 'packages.png', html: packagesFig() },
  get SextChecks() { return { title: 'SextChecks', png: 'checks.png', html: checksFig() }; },
};
