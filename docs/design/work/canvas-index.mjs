// キャンバス「sext-logic README 図解」の project/canvas.json に、図の枠と頁を書き足す。
// 使い方: node canvas-index.mjs <読み出した canvas.json> <書き出し先の canvas.json>
// 図の高さは out/sext/sizes.json（node build.mjs sext が書く）から取る。ほかのページの枠には触れない。
// すでにある枠は、人がキャンバス上で変えた位置と頁（2026-12-13 に用途別の頁へ分けた）を保つ。
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const [, , src, dst] = process.argv;
if (!src || !dst) throw new Error('usage: node canvas-index.mjs <in canvas.json> <out canvas.json>');
const here = dirname(fileURLToPath(import.meta.url));
const sizes = JSON.parse(readFileSync(join(here, 'out', 'sext', 'sizes.json'), 'utf8'));
const index = JSON.parse(readFileSync(src, 'utf8'));

// 枠の名前（キャンバスの枠の上に出る）
const titles = {
  SextNames: '値と名前の早見表', SextRing: '輪の演算',
  SextChain: '一列の論理', SextSystems: '含意と、ほかの体系の演算', SextLet: '先行する六値論理 LET_K⁺', SextArith: '環の演算と 2×3',
  SextBalanced: '平衡 6 進の桁との対応', SextOnlySix: '6 つの値だからこそ', SextLights: '歩数と R・G・B の点灯', SextReadings: '値の読み方',
  SextFixedSum: '桁和 5 を保つ順',
  SextApplied: '6 進の桁の応用',
  SextDivide: '商と余りの条件',
  SextGuards: '受け付ける値と、値の無い計算', SextMap: '演算の地図',
  SextPackages: '3 つのソースと 5 つの入れ方', SextChecks: '確かめ方と、作り直すもの',
};
// 新しい枠を置く頁（既定は sext）。頁が無ければ作る
const pageOf = {
  SextFixedSum: ['sext-applied', 'sext-logic：応用例'],
  SextApplied: ['sext-applied', 'sext-logic：応用例'],
  SextDivide: ['sext-applied', 'sext-logic：応用例'],
  SextGuards: ['sext', 'sext-logic：値と読み方'],
  SextMap: ['sext', 'sext-logic：値と読み方'],
  SextPackages: ['sext-usage', 'sext-logic：使い方と確かめ方'],
  SextChecks: ['sext-usage', 'sext-logic：使い方と確かめ方'],
};
const names = Object.keys(titles);
for (const n of names) if (!sizes[n]) throw new Error(`sizes.json に ${n} が無い。先に node build.mjs sext`);

if (!index.pages.some(p => p.id === 'sext')) index.pages.push({ id: 'sext', name: 'sext-logic' });
for (const n of names) {
  const [id, name] = pageOf[n] ?? [];
  if (id && !index.boards[`${n}.dc.html`] && !index.pages.some(p => p.id === id)) index.pages.push({ id, name });
}
const W = 1128, GAP_X = 80, GAP_Y = 160;
// 1 段目は README の冒頭の 2 枚、2 段目からは「詳しく」の図を 4 枚ずつ
const rows = [names.slice(0, 2)];
for (let i = 2; i < names.length; i += 4) rows.push(names.slice(i, i + 4));
// 頁を決めてある新しい枠は、その頁にある枠の右へ並べる
function nextOnPage(page) {
  const right = Object.values(index.boards).filter(o => o.page === page).map(o => o.x + o.w + GAP_X);
  return { x: right.length ? Math.max(...right) : 0, y: 0 };
}
let y = 0;
for (const r of rows) {
  r.forEach((n, i) => {
    const key = `${n}.dc.html`;
    // 人がキャンバス上で動かした枠は位置と頁を保ち、高さと名前だけ更新する
    const old = index.boards[key];
    const page = old?.page ?? pageOf[n]?.[0] ?? 'sext';
    const at = old ?? (pageOf[n] ? nextOnPage(pageOf[n][0]) : { x: i * (W + GAP_X), y });
    index.boards[key] = { ...at, w: W, h: sizes[n].h, title: titles[n], page };
    if (!index.order.includes(key)) index.order.push(key);
  });
  y += Math.max(...r.map(n => sizes[n].h)) + GAP_Y;
}
writeFileSync(dst, JSON.stringify(index, null, 1));
console.log(`${names.length} boards -> ${dst}`);
