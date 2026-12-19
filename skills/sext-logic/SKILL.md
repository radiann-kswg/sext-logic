---
name: sext-logic
description: Six-valued logic on the values 0..5 — the chain logic on 0<1<2<3<4<5 (NOT / AND / OR / NAND / NOR / XOR / implication in the Kleene, Łukasiewicz, Gödel and Sugihara six-valued forms), the six-valued logic of evidence and truth LET_K⁺ of Coniglio and Rodrigues (FALSE / FALSE0 / NEITHER / BOTH / TRUE0 / TRUE, containing Belnap's FOUR), arithmetic mod 6 (add, subtract, negate, multiply, inverse and divide for the units 1 and 5) with its 2 × 3 decomposition (residues mod 2 and mod 3, a binary and a ternary digit), the digits of balanced senary, and, as one example reading, the six colours of light (red, yellow, green, cyan, blue, magenta) with the ring operations relation, opposite (the complementary colour) and advantage. Use when evaluating or explaining 6値論理・六値論理・sext・senary logic・六値の NAND/NOR/XOR/含意・mod 6 の計算・LET_K⁺・証拠と真理の論理・六すくみ・光の六色・補色・六曜の日送り, building operation tables, or writing Python / JavaScript / Unity C# / .NET C# code with the @radiann-kswg/sext-logic npm package, the com.radiann-kswg.sext-logic Unity package or the RadianN.SextLogic NuGet package.
argument-hint: "[expression] [name=0..5|false..true|赤..マゼンタ|red..magenta ...]"
---

# Sext Logic（六値論理）

このプラグインは、0〜5 の 6 つの値の上の論理演算です。同じ 6 つの値を 5 通りに見ます。一列（`0<1<2<3<4<5` の上の NOT・AND・OR・NAND・NOR・XOR・含意）、証拠と真理（先行する六値論理 LET_K⁺）、環（mod 6 の足し算・引き算・掛け算）、2×3（2 つの値と 3 つの値の組）、輪（1 を足す向きの輪の上の、歩数・補色・相性）です。

値と一部の関数には光の六色（赤・黄・緑・シアン・青・マゼンタ）の名前が付いているが、色は値の読み方の一例として説明する。主役は六値論理の値と演算。表の正本はリポジトリの `docs/OPERATIONS.md`。

## 6 つの値

パッケージが定めているのは、0〜5 の値と演算の結果だけ。6 つの値が何を表すかは 1 つに決めていない。次の読み方は、どれも解釈の一例として説明する。

| 値 | 先行する六値論理（LET_K⁺） | 光の六色の名前 |
| --- | --- | --- |
| 0 | 信頼できる偽 F `FALSE` | 赤 `RED` |
| 1 | 偽の証拠だけ F₀ `FALSE0` | 黄 `YELLOW` |
| 2 | どちらの証拠も無い n `NEITHER` | 緑 `GREEN` |
| 3 | 両方の証拠がある b `BOTH` | シアン `CYAN` |
| 4 | 真の証拠だけ T₀ `TRUE0` | 青 `BLUE` |
| 5 | 信頼できる真 T `TRUE` | マゼンタ `MAGENTA` |

- 値が偶数個なので、否定 `not`（`mirror`）で動かない値は無い。真ん中は 2 と 3 の間にある。
- 0 と 5 だけを使うと二値論理と同じ表になる。Łukasiewicz の演算で閉じる部分集合は {0, 5} と全体だけで、三値論理の `false`・`null`・`true` と同じ形の 3 つ組は取れない。
- LET_K⁺ の名前は論文の値の意味を英語にしたもので、0〜5 への割り当ては解釈の一例。

## 演算

説明するときは、手元で表を作らず、下の式評価スクリプトで確かめる。

| 関数 | 見方 | 決まり |
| --- | --- | --- |
| `not` `and` `or` | 一列（Kleene の六値版） | `mirror`・`min`・`max` の別名。`5−x`・小さい方・大きい方 |
| `nand` `nor` `xor` `xnor` `implies` | 一列 | `not(and)`・`not(or)`・`and(or(a, b), nand(a, b))`・`not(xor)`・`or(not(a), b)` |
| `impliesLukasiewicz` | Łukasiewicz（Ł₆） | `min(5, 5 − a + b)`。`a ≤ b` なら 5 |
| `andLukasiewicz` `orLukasiewicz` | Ł₆ の強い連言・選言 | `max(0, a + b − 5)`・`min(5, a + b)` |
| `impliesGodel` | Gödel（G₆） | `a ≤ b` なら 5、そうでなければ `b` |
| `impliesSugihara` | 6 要素の Sugihara 鎖 | `a ≤ b` なら `or(not(a), b)`、そうでなければ `and(not(a), b)`。指定値は 3・4・5 |
| `median` | 3 入力 | 3 つの値の真ん中 |
| `notLet` `andLet` `orLet` `impliesLet` `classical` | 証拠と真理（LET_K⁺） | Coniglio・Rodrigues（2023）の表。`classical` は 0・5 を 5、ほかを 0 にする |
| `add` `negate` `subtract` `multiply` | 環 | `a + b`・`−x`・`a − b`・`a·b`（mod 6） |
| `inverse` `divide` | 環 | 逆数があるのは 1 と 5 だけ（どちらも自分自身）。0・2・3・4 の逆数と、それらでの割り算は無い |
| `mod2` `mod3` `fromResidues` | 2×3（余りの組） | `fromResidues(r2, r3)` は、2 で割って r2、3 で割って r3 余る値 |
| `high` `low` `fromDigits` | 2×3（桁の組） | `x = 3·high + low`。`high` は 0〜1、`low` は 0〜2 |
| `fromLeft` `toLeft` `fromRight` `toRight` | 平衡 6 進の桁 | balanced-radix の左寄せ（−3〜2）・右寄せ（−2〜3）の桁と、番号 0〜5 の変換 |
| `relation` `opposite` `advantage` | 輪 | 下の「輪の演算」 |

- `not`・`and`・`or` は交換律・結合律・分配律・ド・モルガンの法則を満たす。
- LET_K⁺ が一列の論理と違うのは、`notLet` が 2 と 3 を動かさないことと、`andLet`・`orLet` の「2 と 3 が出会うマス」（`andLet(2, 3)` は 1、`orLet(2, 3)` は 4）。1〜4 だけを使うと Belnap の四値論理と同じ表になる（quadit-logic の `and`・`or`・`notBelnap`）。指定値は 3・4・5。
- 6 つの値だからこそ成り立つこと: 否定で動かない値が無い。0 でないのに逆数を持たない値（2・3・4）がある。2×3 の組に過不足なく分かれる。2 歩ずつ巡ると 3 つ、3 歩ずつだと 2 つしか通らない。全員が同じ数だけ勝つ、引き分けの無い総当たりは作れない（15 組を 6 つに等しく配ると 2.5 勝）。
- 採用していない六値論理（値ごとの役割が 0〜5 に 1 つに決まらないもの）は `docs/OPERATIONS.md`「先行する六値論理との対応」にある。入っていない演算を「ある」と言わない。

## 輪の演算と光の六色の読み方（解釈の一例）

値を 1 を足す向きに輪に並べると、何歩離れているかで決まる演算ができる。名前は光の六色から借りている。色は読み方の一例で、有利・不利は設計上の約束（ゲームの相性）。

| 関数 | 決まり |
| --- | --- |
| `relation(a, b)` | a から b への歩数。`b − a`（mod 6）。結果は 0〜5 の整数 |
| `opposite(x)` | 3 歩先（補色）。2 回で元に戻る |
| `advantage(a, b)` | 歩数が 1・2 なら 1（a が有利）、4・5 なら −1（b が有利）、0・3 なら 0（互角） |

- どの値も、ほかの 5 つに対して有利 2・不利 2・互角 1。
- 1 歩先は R・G・B の点灯が 1 つだけ変わる色、2 歩先は点灯の数が同じ色（赤→緑→青と、黄→シアン→マゼンタの三すくみ）、3 歩先は点灯をすべて反転した補色。
- 互角があるので、「勝った方」を返す関数（quint-logic・sept-logic の `prevail`・`succumb`）は無い。1 歩先へ進むのは `add(x, 1)`。
- 否定は有利と不利を入れ替える（`advantage(not(a), not(b)) = −advantage(a, b)`）。
- ほかのすくみの案（3＋3、1＋5）と名前の候補（六界・六大、六府、六気、六方など）は関数にしていない。`docs/OPERATIONS.md`「値の読み方（解釈の一例）」に表がある。
- 六曜（0 先勝・1 友引・2 先負・3 仏滅・4 大安・5 赤口）として使うときは、日送りを `add` で行う。旧暦の月 m と日 j からは `(m + j − 2)` を 6 で割った余り。専用の関数は無く、旧暦の月日を求めることもこのパッケージの外。

## 式を評価するとき

手計算せず、同梱スクリプトで評価してから答える（ライブラリ本体の関数を使うので、パッケージと同じ結果になる）。Node.js 18 以上が必要。

```sh
node "${CLAUDE_PLUGIN_ROOT}/skills/sext-logic/scripts/sext-eval.mjs" "<式>" [name=値 ...] [--json]
```

- 値: `0`〜`5`、`false` `false0` `neither` `both` `true0` `true`、`赤` `黄` `緑` `シアン` `青` `マゼンタ`、`red` `yellow` `green` `cyan` `blue` `magenta`（大文字小文字を区別しない）。値の語は変数の名前に使えない。
- 関数: 上の表の関数（`fromLeft`・`toLeft`・`fromRight`・`toRight` を除く。式に負の数が書けないため）。日本語の別名は `否定` `論理積` `論理和` `含意` `中央値` `小` `大` `鏡映` `和` `差` `積` `商` `反数` `逆数` `関係` `補色` `相性`。
- 中置演算子: `+`（和）、`-`（差）、`*`（積）と括弧。`*` が `+` `-` より先。単項の `-` は無い。
- 値を与えた変数はその値で評価し、値を与えなかった変数は 0〜5 を総当たりして Markdown の表を出す（未割り当ての変数は 3 個まで）。
- 結果は数で出す（`advantage` は `1`・`0`・`-1`）。`--json` を付けると `{ expression, assigned, variables, rows }` を出す。
- 値の無い行（0・2・3・4 での割り算、範囲外の組）は、表では `—` と出す。値の決まった式に値が無いときは、エラーで終了コード 2。`--json` でも同じで、`result: null` の行を出したうえで終了コード 2。
- 構文エラーや不正な代入（`a=6` など）、長すぎる式や括弧の深すぎる式は終了コード 2。

例:

```sh
node "${CLAUDE_PLUGIN_ROOT}/skills/sext-logic/scripts/sext-eval.mjs" "nand(a, b)"              # a と b の表
node "${CLAUDE_PLUGIN_ROOT}/skills/sext-logic/scripts/sext-eval.mjs" "and(true0, neither)"     # => 2
node "${CLAUDE_PLUGIN_ROOT}/skills/sext-logic/scripts/sext-eval.mjs" "andLet(neither, both)"   # => 1
node "${CLAUDE_PLUGIN_ROOT}/skills/sext-logic/scripts/sext-eval.mjs" "4 + 5 * 2"               # => 2
node "${CLAUDE_PLUGIN_ROOT}/skills/sext-logic/scripts/sext-eval.mjs" "相性(赤, 緑)"            # => 1
node "${CLAUDE_PLUGIN_ROOT}/skills/sext-logic/scripts/sext-eval.mjs" "advantage(a, b)" a=red   # b の表
```

`/sext-logic:sext-logic nand(a, b)` のように、スキル呼び出しの引数（ARGUMENTS）として式と代入が渡された場合は、それをそのままこのスクリプトに渡して評価し、結果を示す。

## コードを書くとき

### Python

Python 3.10 以上。リポジトリ直下で `python -m pip install .`。関数は snake_case（andLet → and_let）。予約語には `_` を付ける。値は整数 0〜5。法 6 で逆数を持つのは 1 と 5 だけです。2・3・4 の逆数は `ValueError` になります。

```python
import sext_logic as L

assert L.multiply(2, 3) == 0
assert L.from_residues(1, 2) == 5
```

符号なしの位取りは [cheatsheat/examples/radix.py](../../cheatsheat/examples/radix.py) の例を参照する。本体の公開 API には含めない。

### JavaScript（ES modules）

```sh
npm install git+https://github.com/radiann-kswg/sext-logic.git#v0.1.0
```

```js
import { NEITHER, BOTH, RED, GREEN, not, and, implies, andLet, add, multiply, advantage } from '@radiann-kswg/sext-logic';
not(2);                // 3
and(4, 1);             // 1
implies(2, 1);         // 3
andLet(NEITHER, BOTH); // 1 (FALSE0)
add(4, 5);             // 3
multiply(2, 3);        // 0
advantage(RED, GREEN); // 1
```

- 値は整数 `0`〜`5`。`FALSE`・`FALSE0`・`NEITHER`・`BOTH`・`TRUE0`・`TRUE` と `RED`〜`MAGENTA` は、どちらもその定数（0〜5 の順）。それ以外（範囲外の数、小数、文字列、`null`、`undefined` など）は `RangeError`。逆数の無い値の `inverse`・`divide` も `RangeError`。
- 独自の型は追加しない。結果も整数（`advantage` は −1・0・1、`toLeft`・`toRight` は桁）。
- JavaScript の `+` `-` `*` は mod 6 にならないので、このパッケージの `add`・`subtract`・`multiply` を使う。

### C#（Unity / .NET 共通）

Unity と素の .NET は同じソース `unity/Runtime/SextLogic.cs` を使う。名前空間は `RadianN.Logic`。

```csharp
using RadianN.Logic;

Sext a = SextTruth.True0.And(SextTruth.Neither); // Green（2、NEITHER）
Sext s = Sext.Blue.Add(Sext.Magenta);            // Cyan（3: 4 + 5）
int adv = Sext.Red.Advantage(Sext.Green);        // 1
```

- 値の型は `enum Sext { Red, Yellow, Green, Cyan, Blue, Magenta }`（0〜5。要素の名前は光の六色から借りたもの）。同じ値の定数 `SextTruth.False`・`False0`・`Neither`・`Both`・`True0`・`True` もある（enum の外の定数。`ToString()` は色の名前のまま）。
- 拡張メソッドは、JavaScript の関数名の先頭を大文字にしたもの（`Not` `And` `Or` `Nand` `ImpliesLukasiewicz` `AndLet` `Add` `Multiply` `Mod3` `Relation` `Opposite` `Advantage` など）。
- `(Sext)6` のような範囲外の値は `ArgumentOutOfRangeException`。0 の `Inverse` と 0 での `Divide` は `DivideByZeroException`、2・3・4 の `Inverse` とそれらでの `Divide` は `ArgumentException`。
- `Relation` と `Advantage` の結果は `int`。結果を数として見せたいときは `(int)` に変換する。
- 名前空間は兄弟の論理パッケージと同じ `RadianN.Logic`。クラス名が違うので併用できる。

導入方法:

- **Unity**: Package Manager の **Install package from git URL** に `https://github.com/radiann-kswg/sext-logic.git?path=/unity#v0.1.0` を入力する。アセンブリ定義は `RadianN.SextLogic`（`noEngineReferences: true`）。
- **.NET（C#）**: `dotnet/RadianN.SextLogic.csproj`（.NET Standard 2.0、PackageId `RadianN.SextLogic`）を使う。リポジトリを手元に置いて `ProjectReference` で参照するか、`dotnet pack dotnet -c Release -o artifacts` で作った `.nupkg` をローカルソースとして `dotnet add package RadianN.SextLogic --source ./artifacts` で追加する。nuget.org への公開は、所有者が行うまでは前提にしない。

## 桁和を保って 1 単位ずつ移す

[3 桁の配分と反射 Gray 順](../../cheatsheat/README.md#fixed-sum)を開き、リポジトリ直下で `node cheatsheat/examples/demo.mjs` を実行する。整数の桁和 5 を保つ 21 語では、各移動で 2 桁が +1 と −1 になる。`500 → 005` は L1 が 10 なので周回させない。

## 固定値で割る・積の下位桁から余りを求める

符号なし 6 進の質問では、[定数で割る例と反例](../../cheatsheat/README.md#fixed-divmod)を開く。六値の真理値や環の `divide` とは区別する。
`SKILL.md` の 2 階層上（Claude Code では `${CLAUDE_PLUGIN_ROOT}`）で `node cheatsheat/examples/demo.mjs` を実行する。教材がない場合は[ソース一式](https://github.com/radiann-kswg/sext-logic/tree/main/cheatsheat)を参照する。

最初の積の上位が商。下位 k 桁に除数を掛け、二度目の積の上位が余り。`Ne < B` を先に確かめ、等号を含め条件を外れたら直接法は使わない。商は合うのに直接余りが外れる例（除数 16、入力 27）も示す。

## テスト

Python はリポジトリ直下で `python -m unittest discover -s tests`。

リポジトリのルートで `npm test`。Windows では `powershell -NoProfile -File tests/Test-SextLogic.ps1` で、JavaScript の結果（`tests/vectors.txt`、2144 件）を C# の実装で 1 件ずつ確かめられる。
