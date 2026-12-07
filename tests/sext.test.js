import { deepEqual, equal, throws } from 'node:assert/strict';
import { test } from 'node:test';
import * as S from '@radiann-kswg/sext-logic';
import {
  FALSE, FALSE0, NEITHER, BOTH, TRUE0, TRUE,
  mirror, min, max, not, and, or, nand, nor, xor, xnor, implies,
  impliesLukasiewicz, andLukasiewicz, orLukasiewicz, impliesGodel, impliesSugihara, median,
  add, subtract, negate, multiply, inverse, divide,
  mod2, mod3, fromResidues, high, low, fromDigits, fromLeft, toLeft, fromRight, toRight,
  notLet, classical, andLet, orLet, impliesLet,
  RED, YELLOW, GREEN, CYAN, BLUE, MAGENTA, relation, opposite, advantage,
} from '@radiann-kswg/sext-logic';

const states = [0, 1, 2, 3, 4, 5];
const table = op => states.map(a => states.map(b => op(a, b)));

test('names of the LET values are the integers 0 to 5', () => {
  deepEqual([FALSE, FALSE0, NEITHER, BOTH, TRUE0, TRUE], states);
});

// 以下の表は docs/OPERATIONS.md の表と同じもの（行が a、列が b）。実装とは別に、定義から手で作った
test('tables of the chain logic (6 + 216 cases)', () => {
  deepEqual(states.map(not), [5, 4, 3, 2, 1, 0]);
  deepEqual(table(and), [
    [0, 0, 0, 0, 0, 0], [0, 1, 1, 1, 1, 1], [0, 1, 2, 2, 2, 2], [0, 1, 2, 3, 3, 3], [0, 1, 2, 3, 4, 4], [0, 1, 2, 3, 4, 5],
  ]);
  deepEqual(table(or), [
    [0, 1, 2, 3, 4, 5], [1, 1, 2, 3, 4, 5], [2, 2, 2, 3, 4, 5], [3, 3, 3, 3, 4, 5], [4, 4, 4, 4, 4, 5], [5, 5, 5, 5, 5, 5],
  ]);
  deepEqual(table(xor), [
    [0, 1, 2, 3, 4, 5], [1, 1, 2, 3, 4, 4], [2, 2, 2, 3, 3, 3], [3, 3, 3, 2, 2, 2], [4, 4, 3, 2, 1, 1], [5, 4, 3, 2, 1, 0],
  ]);
  deepEqual(table(implies), [
    [5, 5, 5, 5, 5, 5], [4, 4, 4, 4, 4, 5], [3, 3, 3, 3, 4, 5], [2, 2, 2, 3, 4, 5], [1, 1, 2, 3, 4, 5], [0, 1, 2, 3, 4, 5],
  ]);
  deepEqual(table(impliesLukasiewicz), [
    [5, 5, 5, 5, 5, 5], [4, 5, 5, 5, 5, 5], [3, 4, 5, 5, 5, 5], [2, 3, 4, 5, 5, 5], [1, 2, 3, 4, 5, 5], [0, 1, 2, 3, 4, 5],
  ]);
  deepEqual(table(impliesGodel), [
    [5, 5, 5, 5, 5, 5], [0, 5, 5, 5, 5, 5], [0, 1, 5, 5, 5, 5], [0, 1, 2, 5, 5, 5], [0, 1, 2, 3, 5, 5], [0, 1, 2, 3, 4, 5],
  ]);
  deepEqual(table(impliesSugihara), [
    [5, 5, 5, 5, 5, 5], [0, 4, 4, 4, 4, 5], [0, 1, 3, 3, 4, 5], [0, 1, 2, 3, 4, 5], [0, 1, 1, 1, 4, 5], [0, 0, 0, 0, 0, 5],
  ]);
});

test('not, and, or are mirror, min, max', () => {
  equal(not, mirror);
  equal(and, min);
  equal(or, max);
});

test('chain logic identities', () => {
  for (const a of states) {
    equal(not(not(a)), a);
    for (const b of states) {
      equal(nand(a, b), or(not(a), not(b)));                              // ド・モルガン則
      equal(nor(a, b), and(not(a), not(b)));
      equal(xor(a, b), and(or(a, b), nand(a, b)));
      equal(xnor(a, b), not(xor(a, b)));
      equal(implies(a, b), or(not(a), b));
      equal(impliesLukasiewicz(a, b), Math.round(5 * Math.min(1, 1 - a / 5 + b / 5))); // 真理度 x/5 での式
      equal(or(a, b), impliesLukasiewicz(impliesLukasiewicz(a, b), b));   // Ł: a ∨ b = (a → b) → b
      equal(andLukasiewicz(a, b), not(impliesLukasiewicz(a, not(b))));
      equal(orLukasiewicz(a, b), impliesLukasiewicz(not(a), b));
      equal(and(a, b), median(a, b, 0));
      equal(or(a, b), median(a, b, 5));
      for (const c of states) {
        equal(and(a, or(b, c)), or(and(a, b), and(a, c)));                // 分配律
        equal(andLukasiewicz(a, b) <= c, a <= impliesLukasiewicz(b, c));  // 随伴
        equal(and(a, b) <= c, a <= impliesGodel(b, c));
        equal(median(a, b, c), [a, b, c].sort()[1]);
        equal(not(median(a, b, c)), median(not(a), not(b), not(c)));
      }
    }
  }
  deepEqual([implies(2, 1), impliesLukasiewicz(2, 1), impliesGodel(2, 1)], [3, 4, 1]); // docs/DESIGN.md の例
  deepEqual(states.filter(x => not(x) === x), []);                        // 否定で動かない値は無い
});

// Fussner・Galatos (2019) 例 2.6〜2.8: 整数の上の Sugihara モノイドの、0 を除いた 6 要素の部分代数
test('impliesSugihara is the implication of the 6-element Sugihara chain', () => {
  const z = [-3, -2, -1, 1, 2, 3];                                         // 値 u に当たる整数
  const fusion = (x, y) => (Math.abs(x) === Math.abs(y) ? Math.min(x, y) : Math.abs(x) < Math.abs(y) ? y : x);
  const arrow = (x, y) => (x <= y ? Math.max(-x, y) : Math.min(-x, y));
  for (const a of states) {
    equal(z[not(a)], -z[a]);
    for (const b of states) {
      equal(z[impliesSugihara(a, b)], arrow(z[a], z[b]));
      equal(impliesSugihara(a, b) >= 3, a <= b);                           // 指定値（単位元 1 以上）は a ≤ b のときだけ
      for (const c of states) equal(fusion(z[a], z[b]) <= z[c], z[a] <= arrow(z[b], z[c])); // 随伴
    }
    equal(fusion(z[a], 1), z[a]);                                          // 単位元は 1（値 3）
  }
});

test('ring Z/6Z (6 + 144 cases)', () => {
  deepEqual(states.map(negate), [0, 5, 4, 3, 2, 1]);
  deepEqual(table(add), [
    [0, 1, 2, 3, 4, 5], [1, 2, 3, 4, 5, 0], [2, 3, 4, 5, 0, 1], [3, 4, 5, 0, 1, 2], [4, 5, 0, 1, 2, 3], [5, 0, 1, 2, 3, 4],
  ]);
  deepEqual(table(subtract), [
    [0, 5, 4, 3, 2, 1], [1, 0, 5, 4, 3, 2], [2, 1, 0, 5, 4, 3], [3, 2, 1, 0, 5, 4], [4, 3, 2, 1, 0, 5], [5, 4, 3, 2, 1, 0],
  ]);
  deepEqual(table(multiply), [
    [0, 0, 0, 0, 0, 0], [0, 1, 2, 3, 4, 5], [0, 2, 4, 0, 2, 4], [0, 3, 0, 3, 0, 3], [0, 4, 2, 0, 4, 2], [0, 5, 4, 3, 2, 1],
  ]);
  deepEqual([inverse(1), inverse(5)], [1, 5]);
  deepEqual(states.map(a => [divide(a, 1), divide(a, 5)]), [[0, 0], [1, 5], [2, 4], [3, 3], [4, 2], [5, 1]]);
  for (const a of states) {
    equal(add(a, negate(a)), 0);
    for (const b of states) {
      equal(subtract(a, b), add(a, negate(b)));
      equal(add(subtract(a, b), b), a);
    }
  }
});

test('only 1 and 5 have an inverse; 0 and the zero divisors 2, 3, 4 say why', () => {
  throws(() => inverse(0), { name: 'RangeError', message: '0 has no inverse' });
  throws(() => inverse(-0), { name: 'RangeError', message: '0 has no inverse' });
  for (const x of [2, 3, 4]) {
    throws(() => inverse(x), { name: 'RangeError', message: `${x} has no inverse modulo 6 (only 1 and 5 do)` });
    for (const a of states) throws(() => divide(a, x), RangeError);
    equal(states.some(y => multiply(x, y) === 1), false);
    equal(states.some(y => y !== 0 && multiply(x, y) === 0), true);       // 零因子
  }
  deepEqual(states.filter(x => multiply(2, x) === 4), [2, 5]);            // 2x = 4 の解は 2 つ。divide(4, 2) は無い
});

test('2 x 3: residues (Chinese remainder theorem) and digits', () => {
  deepEqual(states.map(x => [mod2(x), mod3(x)]), [[0, 0], [1, 1], [0, 2], [1, 0], [0, 1], [1, 2]]);
  deepEqual(states.map(x => [high(x), low(x)]), [[0, 0], [0, 1], [0, 2], [1, 0], [1, 1], [1, 2]]);
  for (const a of states) {
    equal(fromResidues(mod2(a), mod3(a)), a);
    equal(fromDigits(high(a), low(a)), a);
    equal(fromDigits(1 - high(a), 2 - low(a)), not(a));                   // 桁ごとの否定は一列の否定
    equal(mod2(a) !== 0 && mod3(a) !== 0, a === 1 || a === 5);            // 単元は両方の剰余が 0 でない値
    for (const b of states) {
      for (const [op, on] of [[add, (x, y) => x + y], [subtract, (x, y) => x - y], [multiply, (x, y) => x * y]]) {
        equal(op(a, b), fromResidues(((on(mod2(a), mod2(b)) % 2) + 2) % 2, ((on(mod3(a), mod3(b)) % 3) + 3) % 3));
      }
    }
  }
  deepEqual(states.filter(x => multiply(x, x) === x), [0, 1, 3, 4]);      // 冪等元。3 と 4 が 2 つの成分への射影
  deepEqual([fromResidues(1, 0), fromResidues(0, 1)], [3, 4]);
});

test('digits of balanced senary: left -3..2 and right -2..3', () => {
  deepEqual([-3, -2, -1, 0, 1, 2].map(fromLeft), states);
  deepEqual([-2, -1, 0, 1, 2, 3].map(fromRight), states);
  for (const u of states) {
    equal(fromLeft(toLeft(u)), u);
    equal(fromRight(toRight(u)), u);
    equal(toRight(not(u)), 0 - toLeft(u));                                 // 符号反転は L と R を入れ替えて 5 − u
    equal(toLeft(not(u)), 0 - toRight(u));
    for (const v of states) {
      equal(toLeft(u) <= toLeft(v), u <= v);                              // 同じ信号の中では大小を保つ
      const sum = toLeft(u) + toLeft(v);                                  // 桁の和の下の桁は add(u, v) − 3
      equal(fromLeft(sum - 6 * Math.floor((sum + 3) / 6)), (u + v - 3 + 6) % 6);
    }
  }
  for (const bad of [-4, 3, 0.5, '0', null]) throws(() => fromLeft(bad), RangeError);
  for (const bad of [-3, 4, 0.5, '0', null]) throws(() => fromRight(bad), RangeError);
});

// Coniglio・Rodrigues, "From Belnap-Dunn four-valued logic to six-valued logics of evidence and truth",
// Studia Logica 2023, 定義 3.9 の表。論文の並び T T₀ b n F₀ F（行が左の引数）。
test('reproduces the six-valued matrix of LET_K+ (Coniglio and Rodrigues)', () => {
  const [T, T0, b, n, F0, F] = [TRUE, TRUE0, BOTH, NEITHER, FALSE0, FALSE];
  const paper = [T, T0, b, n, F0, F];
  const tableOf = op => paper.map(x => paper.map(y => op(x, y)));
  deepEqual(paper.map(notLet), [F, F0, b, n, T0, T]);
  deepEqual(paper.map(classical), [T, F, F, F, F, T]);
  deepEqual(tableOf(andLet), [
    [T, T0, b, n, F0, F], [T0, T0, b, n, F0, F], [b, b, b, F0, F0, F],
    [n, n, F0, n, F0, F], [F0, F0, F0, F0, F0, F], [F, F, F, F, F, F],
  ]);
  deepEqual(tableOf(orLet), [
    [T, T, T, T, T, T], [T, T0, T0, T0, T0, T0], [T, T0, b, T0, b, b],
    [T, T0, T0, n, n, n], [T, T0, b, n, F0, F0], [T, T0, b, n, F0, F],
  ]);
  deepEqual(tableOf(impliesLet), [
    [T, T0, b, n, F0, F], [T, T0, b, n, F0, F], [T, T0, b, n, F0, F],
    [T, T0, T0, T0, T0, T0], [T, T0, T0, T0, T0, T0], [T, T, T, T, T, T],
  ]);
});

test('LET differs from the chain logic only where NEITHER meets BOTH', () => {
  const differ = (p, q) => states.flatMap(a => states.filter(b => p(a, b) !== q(a, b)).map(b => [a, b]));
  deepEqual(differ(andLet, and), [[2, 3], [3, 2]]);
  deepEqual(differ(orLet, or), [[2, 3], [3, 2]]);
  deepEqual([andLet(NEITHER, BOTH), orLet(NEITHER, BOTH)], [FALSE0, TRUE0]);
  deepEqual(states.filter(x => notLet(x) !== not(x)), [2, 3]);
  for (const a of states) {
    equal(notLet(notLet(a)), a);
    for (const b of states) {
      equal(notLet(andLet(a, b)), orLet(notLet(a), notLet(b)));           // ド・モルガン則
      equal(andLet(a, orLet(a, b)), a);                                   // 吸収律
      equal(impliesLet(a, b) >= 3, a < 3 || b >= 3);                      // 指定値 {b, T₀, T} の上では古典的な含意
    }
  }
});

// docs/OPERATIONS.md「6 つの値だからこそ」の記述
test('facts that need six values', () => {
  deepEqual(states.filter(x => not(x) === x), []);                          // 否定で動かない値が無い
  deepEqual(states.filter(x => negate(x) === x), [0, 3]);
  deepEqual(states.filter(x => multiply(x, x) === x), [0, 1, 3, 4]);
  deepEqual(states.filter(x => states.some(y => multiply(x, y) === 1)), [1, 5]); // 逆数があるのは 1 と 5
  deepEqual(states.filter(x => multiply(2, x) === 4), [2, 5]);              // divide(4, 2) が決まらない理由
  const orbit = (start, step) => { const seen = []; for (let x = start; !seen.includes(x); x = add(x, step)) seen.push(x); return seen; };
  deepEqual([orbit(0, 1).length, orbit(0, 2), orbit(1, 2), orbit(0, 3)], [6, [0, 2, 4], [1, 3, 5], [0, 3]]);
  const closed = [];                                                        // 0 を含み not と impliesLukasiewicz で閉じる集まり
  for (let mask = 1; mask < 64; mask += 2) {
    const set = states.filter(x => mask >> x & 1);
    if (set.every(x => set.includes(not(x)) && set.every(y => set.includes(impliesLukasiewicz(x, y))))) closed.push(set);
  }
  deepEqual(closed, [[0, 5], states]);
  for (const a of states) {
    equal(not(a), subtract(5, a));
    for (const b of [0, 5]) equal([notLet(b), andLet(a === 0 ? 0 : 5, b), orLet(a === 0 ? 0 : 5, b)].every(x => x === 0 || x === 5), true); // F・T だけなら二値
  }
});

// 輪の演算。名前は光の六色（docs/DESIGN.md「光の六色と平面の六方向」）
test('ring operations: steps, opposites and the advantage of the six colours', () => {
  deepEqual([RED, YELLOW, GREEN, CYAN, BLUE, MAGENTA], states);
  deepEqual(table(advantage), [
    [0, 1, 1, 0, -1, -1],
    [-1, 0, 1, 1, 0, -1],
    [-1, -1, 0, 1, 1, 0],
    [0, -1, -1, 0, 1, 1],
    [1, 0, -1, -1, 0, 1],
    [1, 1, 0, -1, -1, 0],
  ]);
  deepEqual([advantage(RED, YELLOW), advantage(RED, GREEN), advantage(RED, CYAN), opposite(RED)], [1, 1, 0, CYAN]);
  const rgb = [0b100, 0b110, 0b010, 0b011, 0b001, 0b101];                  // R・G・B の点灯
  const count = bits => [4, 2, 1].filter(bit => bits & bit).length;
  const lit = x => count(rgb[x]);
  for (const a of states) {
    deepEqual(states.map(b => advantage(a, b)).sort(), [-1, -1, 0, 0, 1, 1]); // 自分を除くと 2 勝 2 敗 1 分
    equal(opposite(a), add(a, 3));
    equal(opposite(opposite(a)), a);
    equal(rgb[opposite(a)], rgb[a] ^ 0b111);                               // 補色は全成分の反転
    equal(count(rgb[a] ^ rgb[add(a, 1)]), 1);                              // 1 歩で変わるのは 1 成分だけ
    equal(lit(a) + lit(add(a, 1)), 3);                                     // 1 灯と 2 灯が交互に並ぶ
    equal(lit(add(a, 2)), lit(a));                                         // 2 歩先は点灯数が同じ（三すくみが 2 組）
    for (const b of states) {
      equal(relation(a, b), subtract(b, a));
      equal(add(a, relation(a, b)), b);
      equal(advantage(b, a), 0 - advantage(a, b));
      equal(advantage(add(a, 1), add(b, 1)), advantage(a, b));             // 輪を回しても変わらない
      equal(advantage(not(a), not(b)), 0 - advantage(a, b));               // 鏡映は有利・不利を入れ替える
      equal(advantage(a, b) === 0, a === b || b === opposite(a));
    }
  }
});

test('rejects anything other than the integers 0 to 5', () => {
  const unary = [mirror, negate, inverse, mod2, mod3, high, low, toLeft, toRight, notLet, classical, opposite];
  const binary = [min, max, nand, nor, xor, xnor, implies, impliesLukasiewicz, andLukasiewicz, orLukasiewicz,
    impliesGodel, impliesSugihara, add, subtract, multiply, divide, andLet, orLet, impliesLet, relation, advantage];
  const fromInts = [fromResidues, fromDigits, fromLeft, fromRight];
  equal(new Set([...unary, ...binary, ...fromInts, median]).size, new Set(Object.values(S).filter(f => typeof f === "function")).size);
  for (const input of [undefined, null, true, -1, 6, 1.5, '1', NaN, Infinity, 1n, {}, [1]]) {
    for (const op of unary) throws(() => op(input), RangeError);
    for (const op of binary) {
      throws(() => op(1, input), RangeError);
      throws(() => op(input, 1), RangeError);
    }
    for (const args of [[input, 1, 1], [1, input, 1], [1, 1, input]]) throws(() => median(...args), RangeError);
    throws(() => fromResidues(input, 0), RangeError);
    throws(() => fromDigits(0, input), RangeError);
  }
  throws(() => fromResidues(2, 0), RangeError);
  throws(() => fromResidues(0, 3), RangeError);
  throws(() => fromDigits(2, 0), RangeError);
  deepEqual([not(5), add(-0, -0), min(-0, 0), multiply(-0, 3), xor(-0, -0), negate(-0), median(-0, -0, -0), fromDigits(-0, -0)],
    [0, 0, 0, 0, 0, 0, 0, 0]);
  equal(Object.is(not(5), 0) && Object.is(min(-0, -0), 0) && Object.is(fromLeft(-3), 0), true);
});
