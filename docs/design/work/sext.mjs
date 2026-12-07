// README の図（2 枚）。node build.mjs sext で書き出す。
// 図に書く値・表・文は、実装（js/sext.js）と式評価スクリプトを実行して作り、言い切る文は assert で確かめる
import assert from 'node:assert/strict';
import * as S from '../../../js/sext.js';
import { parse, evaluate } from '../../../skills/sext-logic/scripts/sext-eval.mjs';
import { MONO, INK, SUB, PANEL, serifH, col, row, card, page, arrow, link, label, svg } from './lib.mjs';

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
const mono = (s, fs = 15, color = INK, weight = 400) => `<span style="font-family: ${MONO}; font-size: ${fs}px; color: ${color}; font-weight: ${weight}; white-space: nowrap">${s}</span>`;
const box = (inner, bg, h, extra = '') => `<div style="box-sizing: border-box; min-height: ${h}px; background: ${bg}; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 4px; padding: 6px 10px; ${extra}">${inner}</div>`;
const grid = (cols, inner, radius = 12) => `<div style="display: grid; grid-template-columns: ${cols}; gap: 2px; border-radius: ${radius}px; overflow: hidden">${inner}</div>`;
const chip = v => `<span style="display: inline-flex; align-items: center; gap: 7px">${dot(v)}${mono(v, 16, INK, 600)}</span>`;
const text = (s, fs = 14, color = INK) => `<span style="font-size: ${fs}px; line-height: ${fs + 8}px; color: ${color}">${s}</span>`;
const ngon = (n, cx, cy, R) => Array.from({ length: n }, (_, i) => { const t = -Math.PI / 2 + 2 * Math.PI * i / n; return [cx + R * Math.cos(t), cy + R * Math.sin(t)]; });
const node = (v, [x, y], r = 24) => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r}" fill="${C[v].dot}"></circle><text x="${x.toFixed(1)}" y="${y.toFixed(1)}" dy="0.36em" text-anchor="middle" style="font-family: ${MONO}; font-size: 21px; font-weight: 600; fill: #ffffff">${v}</text>`;

// ---- 1. 値と名前の早見表 ----
function namesFig() {
  V.forEach(v => { assert.equal(S[COLOUR[v]], v); assert.equal(S[LET[v]], v); });
  const head = (a, b) => box(`<b style="font-size: 15px; white-space: nowrap">${a}</b>${text(b, 14, SUB)}`, PANEL, 60);
  const two = (name, ja, cs) => box(`<div style="display: flex; align-items: baseline; gap: 10px">${mono(name, 17, INK, 600)}${text(ja, 14, SUB)}</div>${mono(cs, 14, SUB)}`, '#ffffff', 64);
  const words = v => {
    const ws = [`${v}`, LET[v].toLowerCase(), COLOUR[v].toLowerCase(), 色[v]];
    ws.forEach(w => assert.equal(run(w), v));
    return box(`<div style="display: grid; grid-template-columns: 20px 74px 74px 64px; column-gap: 12px; align-items: baseline">${ws.slice(0, 3).map(w => mono(w, 15, INK, 600)).join('')}<b style="font-size: 15px">${ws[3]}</b></div>`, '#ffffff', 64);
  };
  const table = grid('100px 330px 250px 1fr',
    head('値', '整数') + head('先行する六値論理（LET_K⁺）の名前', 'JavaScript ／ C#') + head('光の六色の名前', 'JavaScript ／ C#') + head('式評価で書ける語', '大文字でも小文字でも')
    + V.map(v => box(`<span style="display: inline-flex; align-items: center; gap: 10px">${dot(v)}${mono(v, 22, INK, 600)}</span>`, C[v].bg, 64)
      + two(LET[v], LET_JA[v], `SextTruth.${pascal(LET[v])}`) + two(COLOUR[v], 色[v], `Sext.${pascal(COLOUR[v])}`) + words(v)).join(''));

  const r = S.and(S.TRUE0, S.NEITHER);
  assert.equal(run('and(true0, neither)'), r);
  assert.equal(run('論理積(4, 2)'), r);
  const way = (lang, expr, res) => box(text(lang, 14, SUB), PANEL, 48) + box(mono(expr, 14, INK, 600), '#ffffff', 48, 'align-items: flex-start; padding-left: 16px') + box(mono(res, 14, C[r].fg, 600), C[r].bg, 48);
  const ways = card(col(14, serifH('同じ演算の 3 つの書き方'),
    grid('92px 1fr 104px', way('JavaScript', 'and(TRUE0, NEITHER)', r) + way('C#', 'SextTruth.True0.And(SextTruth.Neither)', `Sext.${pascal(COLOUR[r])}`) + way('式評価', 'and(true0, neither)　論理積(4, 2)', `${r}`), 8),
    text(`C# のメソッド名は、JavaScript の関数名の先頭を大文字にしたもの（${mono('impliesGodel', 14)} → ${mono('ImpliesGodel', 14)}）。C# の ${mono('Sext', 14)} は、値の名前に光の六色を借りた enum。`)), 600);

  const pair = (ja, en) => `<span style="white-space: nowrap; margin-right: 14px"><b style="font-size: 15px">${ja}</b> ${mono(en, 14, SUB)}</span>`;
  const NAMES = [['否定', 'not'], ['論理積', 'and'], ['論理和', 'or'], ['含意', 'implies'], ['中央値', 'median'], ['小', 'min'], ['大', 'max'], ['鏡映', 'mirror'], ['和', 'add'], ['差', 'subtract'], ['積', 'multiply'], ['商', 'divide'], ['反数', 'negate'], ['逆数', 'inverse'], ['関係', 'relation'], ['補色', 'opposite'], ['相性', 'advantage']];
  assert.equal(run('補色(赤)'), S.opposite(S.RED));
  assert.equal(run('4 + 5 * 2'), S.add(4, S.multiply(5, 2)));
  const symbols = card(col(12, serifH('式評価だけの記号と日本語名'),
    `<div style="line-height: 30px">${[['a + b', 'add'], ['a − b', 'subtract'], ['a * b', 'multiply']].map(([a, b]) => `<span style="white-space: nowrap; margin-right: 14px">${mono(a, 15, INK, 600)} ${mono(b, 14, SUB)}</span>`).join('')}</div>`,
    `<div style="line-height: 30px">${NAMES.map(([a, b]) => pair(a, b)).join('')}</div>`,
    text('記号は * が + − より強い。かっこでまとめられる', 13, SUB)), 380);

  return page({
    title: '値と名前の早見表',
    sub: 'どの名前も同じ 0〜5 の整数で、混ぜて書ける。先行する六値論理（LET_K⁺）の名前と光の六色の名前は別名（解釈の一例）',
    body: table + `<div style="display: flex; gap: 20px; align-items: stretch">${ways}${symbols}</div>`,
    foot: `値は整数そのもので、独自の型は足していない（C# は ${mono('enum Sext', 14, SUB)}）。0〜5 以外の値は、JavaScript では RangeError、C# では ArgumentOutOfRangeException になる。式評価では、値の語を変数の名前に使えない。`,
  });
}

// ---- 2. 光の六色の輪 ----
function ringFig() {
  const P = ngon(6, 220, 218, 150), OUT = ngon(6, 220, 218, 186);
  // 名前の札は、輪の左側なら右寄せ、右側なら左寄せにして、円に重ねない
  const tag = v => { const [x, y] = OUT[v], anchor = x < 210 ? 'end' : x > 230 ? 'start' : 'middle'; return label(色[v], x, y + (anchor === 'middle' ? (y > 218 ? 16 : -4) : 5), { anchor, fs: 14, color: INK, weight: 600 }); };
  const ONE = { color: INK, width: 2 }, TWO = { color: '#8a9096', width: 1.5 }, HALF = { dash: true, head: false, color: SUB, width: 1.5 };
  let g = '';
  for (const a of [0, 1, 2]) { assert.equal(S.opposite(a), a + 3); assert.equal(S.advantage(a, a + 3), 0); g += link(P[a], P[a + 3], 28, HALF); }
  for (const d of [2, 1]) for (const a of V) { const b = S.add(a, d); assert.equal(S.advantage(a, b), 1); assert.equal(S.advantage(b, a), -1); g += link(P[a], P[b], 28, d === 1 ? ONE : TWO); }
  g += V.map(v => node(v, P[v]) + tag(v)).join('');
  const sample = (opts, s) => `<div style="display: flex; align-items: center; gap: 10px">${svg(46, 14, '', arrow(2, 7, 44, 7, opts))}${text(s)}</div>`;
  const ring = col(8, svg(440, 440, '0〜5 を輪に並べた図。どの値からも、1 歩先と 2 歩先へ矢印が出ている。3 歩先とは破線で結ばれている', g),
    `<div style="padding-left: 60px">${col(4, sample(ONE, '1 歩先に有利'), sample(TWO, '2 歩先に有利'), sample(HALF, '3 歩先（補色）とは互角'))}</div>`);

  const tone = r => (r > 0 ? C[4] : r < 0 ? C[0] : GREY);
  const cell = (inner, bg, h = 40) => box(inner, bg, h, 'padding: 0');
  for (const a of V) {
    const others = V.filter(b => b !== a).map(b => S.advantage(a, b));
    assert.deepEqual([1, 0, -1].map(r => others.filter(x => x === r).length), [2, 1, 2]);
    assert.equal(S.advantage(a, a), 0);
  }
  const table = grid('repeat(7, 62px)', cell(text('a＼b', 14, SUB), PANEL) + V.map(b => cell(chip(b), PANEL)).join('')
    + V.map(a => cell(chip(a), PANEL) + V.map(b => { const r = S.advantage(a, b), t = tone(r); return cell(mono(num(r), 16, t.fg, 600), t.bg); }).join('')).join(''), 10);
  const key = (r, s) => { const t = tone(r); return `<div style="display: flex; align-items: center; gap: 12px"><span style="flex: none; width: 40px; border-radius: 6px; background: ${t.bg}; text-align: center; line-height: 26px">${mono(num(r), 15, t.fg, 600)}</span>${text(s)}</div>`; };
  const res = v => `<span style="display: inline-flex; align-items: baseline; gap: 5px">${mono(v, 16, C[v].fg, 600)}</span>`;
  const strip = grid('116px repeat(6, 62px)', cell(mono('x', 14, SUB), PANEL) + V.map(v => cell(chip(v), PANEL)).join('')
    + [['opposite(x)', S.opposite], ['add(x, 1)', x => S.add(x, 1)]].map(([name, f]) => cell(mono(name, 13, INK, 600), PANEL) + V.map(x => cell(res(f(x)), C[f(x)].bg)).join('')).join(''), 10);
  const right = col(18, table, col(6, key(1, 'a が有利（b が 1 歩先か 2 歩先）'), key(0, '互角（同じ値どうし、3 歩先の補色）'), key(-1, 'b が有利（b が 4 歩先か 5 歩先）')),
    col(8, text('3 歩先（補色）と、1 歩先', 14, SUB), strip));

  return page({
    title: '光の六色の輪　歩数・補色・相性',
    sub: '値を 1 を足す向きに輪に並べる。表は advantage(a, b)。行が a、列が b',
    body: row(40, ring, right),
    foot: `${mono('relation(a, b)', 14, SUB)} は a から b への歩数（b − a を 6 で割った余り）。${mono('advantage(a, b)', 14, SUB)} は、歩数が 1・2 なら 1、4・5 なら −1、0・3 なら 0。どの値も 2 つに有利、2 つに不利で、補色とは互角。色の名前は読み方の一例で、有利・不利は設計上の約束（ゲームの相性）。`,
  });
}

export const figures = {
  SextNames: { title: 'SextNames', png: 'names.png', html: namesFig() },
  SextRing: { title: 'SextRing', png: 'ring.png', html: ringFig() },
};
