// 値は 0〜5 の 6 つの整数。名前は読み方の一例で、どれも同じ値の定数。
// 先行する六値論理の名前（Coniglio・Rodrigues 2023 の LET_K⁺ の F・F₀・n・b・T₀・T）。
export const FALSE = 0, FALSE0 = 1, NEITHER = 2, BOTH = 3, TRUE0 = 4, TRUE = 5;
// 光の六色の名前（輪の演算 relation・opposite・advantage の読み方）。
export const RED = 0, YELLOW = 1, GREEN = 2, CYAN = 3, BLUE = 4, MAGENTA = 5;

function sext(value) {
  if (!Number.isInteger(value) || value < 0 || value > 5) {
    throw new RangeError('Expected an integer from 0 to 5');
  }
  return value + 0; // -0 を 0 にそろえる
}
function within(value, low, high, name) {
  if (!Number.isInteger(value) || value < low || value > high) {
    throw new RangeError(`Expected ${name} as an integer from ${low} to ${high}`);
  }
  return value + 0;
}

// 一列の論理: 0 < 1 < 2 < 3 < 4 < 5 を偽から真への段階として読む。表の正本は docs/OPERATIONS.md。
export function mirror(x) { return 5 - sext(x); }
export function min(a, b) { return Math.min(sext(a), sext(b)); }
export function max(a, b) { return Math.max(sext(a), sext(b)); }
export { mirror as not, min as and, max as or };
export function nand(a, b) { return 5 - min(a, b); }
export function nor(a, b) { return 5 - max(a, b); }
export function xor(a, b) {
  const x = sext(a), y = sext(b);
  return Math.max(Math.min(x, 5 - y), Math.min(5 - x, y));
}
export function xnor(a, b) { return 5 - xor(a, b); }
export function implies(a, b) { return Math.max(5 - sext(a), sext(b)); }
// Łukasiewicz (Ł6): 含意、強い連言 ⊗、強い選言 ⊕。⊕ は 5 で止まる足し算
export function impliesLukasiewicz(a, b) { return Math.min(5, 5 - sext(a) + sext(b)); }
export function andLukasiewicz(a, b) { return Math.max(0, sext(a) + sext(b) - 5); }
export function orLukasiewicz(a, b) { return Math.min(5, sext(a) + sext(b)); }
// Gödel (G6)
export function impliesGodel(a, b) {
  const x = sext(a), y = sext(b);
  return x <= y ? 5 : y;
}
// Sugihara の 6 要素の鎖（−3・−2・−1・1・2・3 を 0〜5 と数える）
export function impliesSugihara(a, b) {
  const x = sext(a), y = sext(b);
  return x <= y ? Math.max(5 - x, y) : Math.min(5 - x, y);
}
// 3 つの値の真ん中
export function median(a, b, c) { return [sext(a), sext(b), sext(c)].sort()[1]; }

// 環 ℤ/6ℤ: 6 で割った余りの加減乗。2 × 3 = 0 なので、逆数があるのは 1 と 5 だけ
export function add(a, b) { return (sext(a) + sext(b)) % 6; }
export function subtract(a, b) { return (sext(a) - sext(b) + 6) % 6; }
export function negate(x) { return (6 - sext(x)) % 6; }
export function multiply(a, b) { return (sext(a) * sext(b)) % 6; }
export function inverse(x) {
  const v = sext(x);
  if (v === 0) throw new RangeError('0 has no inverse');
  if (v !== 1 && v !== 5) throw new RangeError(`${v} has no inverse modulo 6 (only 1 and 5 do)`);
  return v;
}
export function divide(a, b) { return (sext(a) * inverse(b)) % 6; }

// 2 × 3 の表現。剰余の組（中国剰余定理）と、桁の組 x = 3·high + low
export function mod2(x) { return sext(x) % 2; }
export function mod3(x) { return sext(x) % 3; }
export function fromResidues(r2, r3) { return (3 * within(r2, 0, 1, 'r2') + 4 * within(r3, 0, 2, 'r3')) % 6; }
export function high(x) { return Math.floor(sext(x) / 3); }
export function low(x) { return sext(x) % 3; }
export function fromDigits(high, low) { return 3 * within(high, 0, 1, 'high') + within(low, 0, 2, 'low'); }

// 平衡 6 進の桁との変換。左寄せ L は −3〜2、右寄せ R は −2〜3（balanced-radix の符号なしの桁と同じ番号）
export function fromLeft(d) { return within(d, -3, 2, 'a left digit') + 3; }
export function toLeft(x) { return sext(x) - 3; }
export function fromRight(d) { return within(d, -2, 3, 'a right digit') + 2; }
export function toRight(x) { return sext(x) - 2; }

// LET_K⁺（Coniglio・Rodrigues 2023, §3.2）。値は三つ組（肯定の証拠・否定の証拠・古典性）で、
// 0 F (0,1,1)、1 F₀ (0,1,0)、2 n (0,0,0)、3 b (1,1,0)、4 T₀ (1,0,0)、5 T (1,0,1)。演算は論文の式のまま
const SNAPSHOT = [[0, 1, 1], [0, 1, 0], [0, 0, 0], [1, 1, 0], [1, 0, 0], [1, 0, 1]];
const snapshot = x => SNAPSHOT[sext(x)];
const value = (...z) => SNAPSHOT.findIndex(s => s.every((bit, i) => bit === z[i]));
export function notLet(x) {
  const [z1, z2, z3] = snapshot(x);
  return value(z2, z1, z3);
}
export function classical(x) {
  const z3 = snapshot(x)[2];
  return value(z3, 1 - z3, 1);
}
export function andLet(a, b) {
  const [z1, z2, z3] = snapshot(a), [w1, w2, w3] = snapshot(b);
  return value(z1 & w1, z2 | w2, (z1 & z3 & w1 & w3) | (z2 & z3) | (w2 & w3));
}
export function orLet(a, b) {
  const [z1, z2, z3] = snapshot(a), [w1, w2, w3] = snapshot(b);
  return value(z1 | w1, z2 & w2, (z2 & z3 & w2 & w3) | (z1 & z3) | (w1 & w3));
}
export function impliesLet(a, b) {
  const [z1, z2, z3] = snapshot(a), [w1, w2, w3] = snapshot(b);
  return value((1 - z1) | w1, z1 & w2, (z1 & w2 & w3) | (z2 & z3) | (w1 & w3));
}

// 輪の演算: 値を 1 を足す向きの輪に並べ、何歩離れているかで決める。
// 光の六色（赤・黄・緑・シアン・青・マゼンタ）は読み方の一例で、有利・不利は設計上の約束。
// a から b へ進む歩数 b − a（mod 6）
export function relation(a, b) { return (sext(b) - sext(a) + 6) % 6; }
// 3 歩先（輪の正反対。六色では補色）。2 回で元に戻る
export function opposite(x) { return (sext(x) + 3) % 6; }
// 相性: b が 1・2 歩先なら 1（a が有利）、4・5 歩先なら −1（b が有利）、同じ値と 3 歩先は 0（互角）
export function advantage(a, b) { return [0, 1, 1, 0, -1, -1][relation(a, b)]; }
