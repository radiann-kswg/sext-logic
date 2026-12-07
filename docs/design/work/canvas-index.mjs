// キャンバス「リポジトリ README 図解」の project/canvas.json に、sext-logic のページと 2 枚の図の枠を書き足す。
// 使い方: node canvas-index.mjs <読み出した canvas.json> <書き出し先の canvas.json>
// 図の高さは out/sext/sizes.json（node build.mjs sext が書く）から取る。ほかのページの枠には触れない。
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const [, , src, dst] = process.argv;
if (!src || !dst) throw new Error('usage: node canvas-index.mjs <in canvas.json> <out canvas.json>');
const here = dirname(fileURLToPath(import.meta.url));
const sizes = JSON.parse(readFileSync(join(here, 'out', 'sext', 'sizes.json'), 'utf8'));
const index = JSON.parse(readFileSync(src, 'utf8'));

// 枠の名前（キャンバスの枠の上に出る）
const titles = { SextNames: '値と名前の早見表', SextRing: '輪の演算' };
const names = Object.keys(titles);
for (const n of names) if (!sizes[n]) throw new Error(`sizes.json に ${n} が無い。先に node build.mjs sext`);

if (!index.pages.some(p => p.id === 'sext')) index.pages.push({ id: 'sext', name: 'sext-logic' });
const W = 1128, GAP_X = 80;
names.forEach((n, i) => {
  const key = `${n}.dc.html`;
  // 人がキャンバス上で動かした枠は位置を保ち、高さと名前だけ更新する
  const old = index.boards[key];
  index.boards[key] = { ...(old ?? { x: i * (W + GAP_X), y: 0 }), w: W, h: sizes[n].h, title: titles[n], page: 'sext' };
  if (!index.order.includes(key)) index.order.push(key);
});
writeFileSync(dst, JSON.stringify(index, null, 1));
console.log(`${names.length} boards on page sext -> ${dst}`);
