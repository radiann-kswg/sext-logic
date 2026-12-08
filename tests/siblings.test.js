// 兄弟パッケージ（サブモジュール radix/・quadit/）との照合。
// サブモジュールを取っていなければ、その照合は省く（git submodule update --init）。
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { test } from 'node:test';
import * as S from '../js/sext.js';

const states = [0, 1, 2, 3, 4, 5];
// サブモジュールの読み込み。無ければ省いたと出す
async function sibling(t, path) {
  const url = new URL(`../${path}`, import.meta.url);
  if (existsSync(url)) return import(url);
  t.skip(`${path.split('/')[0]}/ が無い（git submodule update --init）`);
}

test('実行時のコードは、ほかのファイルを読み込まない', () => {
  assert.doesNotMatch(readFileSync(new URL('../js/sext.js', import.meta.url), 'utf8'), /\bimport\b|\brequire\(/);
});

test('balanced-radix: 6 進の左寄せ・右寄せの桁は fromLeft・fromRight、符号反転は not', async t => {
  const R = await sibling(t, 'radix/js/balanced-radix.js');
  if (!R) return;
  for (const [form, from, to, offset] of [[R.LEFT, S.fromLeft, S.toLeft, 3], [R.RIGHT, S.fromRight, S.toRight, 2]]) {
    const one = u => R.fromUnsigned(6, [u], form);
    for (const u of states) {
      assert.deepEqual(one(u).digits, [to(u)]);                             // 符号なしの桁は同じ番号
      assert.deepEqual(R.toUnsigned(R.word(6, 1, to(u), form)), [from(to(u))]);
      assert.deepEqual(R.toUnsigned(R.negate(one(u))), [S.not(u)]);         // 左寄せと右寄せが入れ替わり、桁は 5 − u
      assert.deepEqual(R.digitwise(x => S.add(x, 1), one(u)), R.add(one(u), R.word(6, 1, 1, form)).word); // 1 を足す（桁上げは捨てる）
      for (const v of states) {
        assert.deepEqual(R.toUnsigned(R.digitwise(S.min, one(u), one(v))), [S.min(u, v)]);
        assert.equal(R.compare(one(S.min(u, v)), one(S.max(u, v))) <= 0, true); // 並びはそのまま
        // 桁の和の下の桁は、番号では subtract(add(u, v), ずれ)（引くのも 6 で割った余りの差）
        assert.deepEqual(R.toUnsigned(R.add(one(u), one(v)).word), [S.subtract(S.add(u, v), offset)]);
      }
    }
  }
});

test('quadit-logic: LET の F₀・n・b・T₀ は Belnap の四値（偽・どちらでもない・両方・真）と同じ表', async t => {
  const Q = await sibling(t, 'quadit/js/quadit.js');
  if (!Q) return;
  assert.deepEqual([S.FALSE0, S.NEITHER, S.BOTH, S.TRUE0].map(x => x - 1), [Q.FALSE, Q.NEITHER, Q.BOTH, Q.TRUE]);
  for (const a of [1, 2, 3, 4]) {
    assert.equal(S.notLet(a) - 1, Q.notBelnap(a - 1));
    for (const b of [1, 2, 3, 4]) {
      assert.equal(S.andLet(a, b) - 1, Q.and(a - 1, b - 1));
      assert.equal(S.orLet(a, b) - 1, Q.or(a - 1, b - 1));
    }
  }
});
