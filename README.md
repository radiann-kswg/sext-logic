<a href="https://github.com/radiann-kswg/LustrousTechnica_Instrument"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/brand/LustrousTechnica-Instrument-light.svg"><img src="docs/brand/LustrousTechnica-Instrument.svg" alt="LustrousTechnica Instrument" width="64" align="right"></picture></a>

# Sext Logic

**0〜5 の 6 つの値で、論理演算（否定・連言・選言・含意など）と、6 で割った余りの計算をする、依存ライブラリなしの六値論理です。**

JavaScript・Python・Unity C#・.NET C#・Claude Code プラグインで使えます。三値論理の [trit-logic](https://github.com/radiann-kswg/trit-logic)、四値論理の [quadit-logic](https://github.com/radiann-kswg/quadit-logic)、五値論理の [quint-logic](https://github.com/radiann-kswg/quint-logic)、七値論理の [sept-logic](https://github.com/radiann-kswg/sept-logic)、平衡 n 進の算術の [balanced-radix](https://github.com/radiann-kswg/balanced-radix) の兄弟パッケージです。

## 6 つの値

| 値 | 先行する六値論理（LET_K⁺）の名前 | 光の六色の名前 |
| --- | --- | --- |
| 0 | 信頼できる偽 `FALSE` | 赤 `RED` |
| 1 | 偽の証拠だけ `FALSE0` | 黄 `YELLOW` |
| 2 | どちらの証拠も無い `NEITHER` | 緑 `GREEN` |
| 3 | 両方の証拠がある `BOTH` | シアン `CYAN` |
| 4 | 真の証拠だけ `TRUE0` | 青 `BLUE` |
| 5 | 信頼できる真 `TRUE` | マゼンタ `MAGENTA` |

- 値は整数 `0`〜`5` です。どの名前も同じ値の定数で、混ぜて書けます。6 つの値が何を表すかは決めていません（LET_K⁺ や光の六色の名前は、解釈の一例です）。
- 値が偶数個なので、否定 `not` で動かない値はありません。真ん中は 2 と 3 の間にあります。

## まず試す

[Python](#python) はリポジトリ直下で `python -m pip install .` を実行し、`import sext_logic` で使えます。

```sh
npm install git+https://github.com/radiann-kswg/sext-logic.git#v0.1.0
```

```js
import { NEITHER, BOTH, RED, GREEN, not, and, implies, andLet, add, multiply, advantage } from '@radiann-kswg/sext-logic';
not(2);                // 3: 5 − 2
and(4, 1);             // 1: 小さい方
implies(2, 1);         // 3: or(not(2), 1)
andLet(NEITHER, BOTH); // 1 (FALSE0): 証拠が無いものと、証拠が食い違うもの
add(4, 5);             // 3: 9 を 6 で割った余り
multiply(2, 3);        // 0: 2 と 3 は掛けると 0 になる
advantage(RED, GREEN); // 1: 赤は 2 歩先の緑に有利
```

Unity C#・.NET・Claude Code プラグインでの入れ方は、下の「使い方」にあります。

## 演算の早見表

同じ 6 つの値でも、並べ方（見方）を変えると、その上で決まる演算が変わります。

| 見方 | 決め手 | 演算 |
| --- | --- | --- |
| 一列 | 0 < 1 < 2 < 3 < 4 < 5 の大小 | `not`・`and`・`or`・`nand`・`nor`・`xor`・`xnor`・`implies`・`median`・`min`・`max`・`mirror`・`impliesLukasiewicz`・`andLukasiewicz`・`orLukasiewicz`・`impliesGodel`・`impliesSugihara` |
| 証拠と真理 | 先行する六値論理 LET_K⁺ の表 | `notLet`・`andLet`・`orLet`・`impliesLet`・`classical` |
| 環 | 6 で割った余りの和・差・積 | `add`・`subtract`・`negate`・`multiply`・`inverse`・`divide` |
| 2×3 | 2 つの値と 3 つの値の組 | `mod2`・`mod3`・`fromResidues`・`high`・`low`・`fromDigits` |
| 輪 | 1 を足す向きの輪の上の歩数 | `relation`・`opposite`・`advantage` |

`and`・`or` は一列の小さい方・大きい方で、`min`・`max` の別名です。輪の演算の名前は光の六色から借りたもので、色は値の読み方の一例です。

すべての表と出典は [docs/OPERATIONS.md](docs/OPERATIONS.md) にあります。

## 詳しく

見出しを押すと開きます。

<details>
<summary><b>値の名前と予約語</b>　言語ごとの定数、式評価で書ける語、範囲外の値</summary>

![値と名前の早見表。6 つの値それぞれの、JavaScript と C# の定数（先行する六値論理の名前・光の六色の名前）、式評価で書ける語。下に、同じ演算の 3 つの書き方と、式評価の記号と日本語名](docs/design/images/names.png)

#### 値の名前

| 値 | JavaScript の定数 | C# の定数 | 式評価で書ける語 |
| --- | --- | --- | --- |
| 0 | `FALSE`・`RED` | `SextTruth.False`・`Sext.Red` | `0`・`false`・`red`・`赤` |
| 1 | `FALSE0`・`YELLOW` | `SextTruth.False0`・`Sext.Yellow` | `1`・`false0`・`yellow`・`黄` |
| 2 | `NEITHER`・`GREEN` | `SextTruth.Neither`・`Sext.Green` | `2`・`neither`・`green`・`緑` |
| 3 | `BOTH`・`CYAN` | `SextTruth.Both`・`Sext.Cyan` | `3`・`both`・`cyan`・`シアン` |
| 4 | `TRUE0`・`BLUE` | `SextTruth.True0`・`Sext.Blue` | `4`・`true0`・`blue`・`青` |
| 5 | `TRUE`・`MAGENTA` | `SextTruth.True`・`Sext.Magenta` | `5`・`true`・`magenta`・`マゼンタ` |

- JavaScript と Python の値は整数そのもので、独自の型は足していません。C# の型は `enum Sext { Red, Yellow, Green, Cyan, Blue, Magenta }`（要素の名前は光の六色から借りたもの）で、`SextTruth` は同じ値の定数です。
- 式評価は、大文字と小文字を区別しません。値の語は変数の名前に使えないので、変数には a・b・c などを使います。
- `FALSE`〜`TRUE` は、Coniglio・Rodrigues の論文の値 F・F₀・n・b・T₀・T にあたります（下の「先行する六値論理との対応」）。

#### 演算の書き方

| | 書き方 | 例 |
| --- | --- | --- |
| JavaScript | 関数 | `andLet(NEITHER, BOTH)` |
| C# | `Sext` の拡張メソッド。名前は JavaScript の関数名の先頭を大文字にしたもの | `SextTruth.Neither.AndLet(SextTruth.Both)` |
| 式評価 | 関数、記号、日本語名 | `andLet(neither, both)`、`青 + マゼンタ`、`論理積(4, 1)` |

式評価では記号も使えます。`*`（`multiply`）は `+`（`add`）・`-`（`subtract`）より先に結び付きます。値の決まっていない変数は、3 つまで総当たりにして表で出します。日本語名は次のとおりです。

| 日本語名 | 演算 |
| --- | --- |
| 否定・論理積・論理和・含意・中央値 | `not`・`and`・`or`・`implies`・`median` |
| 小・大・鏡映 | `min`・`max`・`mirror` |
| 和・差・積・商・反数・逆数 | `add`・`subtract`・`multiply`・`divide`・`negate`・`inverse` |
| 関係・補色・相性 | `relation`・`opposite`・`advantage` |

#### 範囲外の値と、値の無い計算

![受け付ける値と、値の無い計算。not に -1・0〜5・6・2.5・'3'・true・-0 を渡した結果、x に 0〜5 を掛けて現れる値と逆数の有無、言語ごとの知らせ方の表](docs/design/images/guards.png)

| 場合 | JavaScript | C# | 式評価 |
| --- | --- | --- | --- |
| 0〜5 でない値、整数でない値 | `RangeError` | `ArgumentOutOfRangeException` | エラー（終了コード 2） |
| 0 の逆数、0 での割り算 | `RangeError` | `DivideByZeroException` | 表では `—`、値の決まった式ではエラー |
| 2・3・4 の逆数、2・3・4 での割り算 | `RangeError`（理由つき） | `ArgumentException` | 同上 |

JavaScript は文字列や真偽値を数に変換しません。`-0` は `0` として扱います。

</details>

<details>
<summary><b>一列の論理</b>　<code>not</code>・<code>and</code>・<code>or</code>・<code>nand</code>・<code>nor</code>・<code>xor</code> の表と例</summary>

![一列の論理。not の表と、and・or・nand・nor・xor の 6×6 の表](docs/design/images/chain_logic.png)

0 < 1 < 2 < 3 < 4 < 5 の並びの上の論理です。読み方の一例として、0 が偽、5 が真、その間が 4 段階の中間です。

| x | 0 | 1 | 2 | 3 | 4 | 5 |
| --- | --- | --- | --- | --- | --- | --- |
| `not(x)` | 5 | 4 | 3 | 2 | 1 | 0 |

```js
not(0);        // 5
and(2, 3);     // 2: 小さい方
or(2, 3);      // 3: 大きい方
nand(2, 3);    // 3: not(and(2, 3))
nor(2, 3);     // 2: not(or(2, 3))
xor(1, 4);     // 4: and(or(1, 4), nand(1, 4))
xor(2, 2);     // 2: 中間どうしでは 0 にならない
median(0, 5, 3); // 3: 3 つの値の真ん中
```

`not`・`and`・`or` は、交換律・結合律・分配律・ド・モルガンの法則を満たします。2 入力の表は [docs/OPERATIONS.md](docs/OPERATIONS.md#一列の論理) にあります。

</details>

<details>
<summary><b>含意と、ほかの体系の演算</b>　Kleene・Łukasiewicz・Gödel・Sugihara の六値版</summary>

![含意の 4 通り（implies・impliesLukasiewicz・impliesGodel・impliesSugihara）と、andLukasiewicz・orLukasiewicz の表。a = 2、b = 1 のマスに枠がある](docs/design/images/chain_systems.png)

含意は 4 種類あり、関数の名前で選びます。

| 関数 | 式 | 体系 |
| --- | --- | --- |
| `implies` | `or(not(a), b)` | Kleene の形 |
| `impliesLukasiewicz` | `min(5, 5 − a + b)` | Łukasiewicz（Ł₆）。値を 0・⅕・…・1 と読む |
| `impliesGodel` | `a ≤ b` なら 5、そうでなければ `b` | Gödel（G₆） |
| `impliesSugihara` | `a ≤ b` なら `or(not(a), b)`、そうでなければ `and(not(a), b)` | 6 要素の Sugihara 鎖 |

```js
implies(2, 1);            // 3
impliesLukasiewicz(2, 1); // 4
impliesGodel(2, 1);       // 1
impliesSugihara(2, 1);    // 1
andLukasiewicz(4, 3);     // 2: max(0, 4 + 3 − 5)
orLukasiewicz(4, 3);      // 5: 5 で止まる足し算
```

`a ≤ b` のとき、`impliesLukasiewicz` と `impliesGodel` は 5 を返します。`impliesSugihara` は 3 以上を返します。

</details>

<details>
<summary><b>先行する六値論理との対応</b>　証拠と真理の論理 LET_K⁺、Belnap の四値</summary>

![証拠と真理の論理 LET_K⁺。6 つの値の肯定の証拠・否定の証拠・古典性、上下の関係、andLet・orLet・impliesLet・notLet・classical の表](docs/design/images/let.png)

Coniglio・Rodrigues（2023）の LET_K⁺ は、肯定の証拠・否定の証拠・古典性（信頼できるか）の組で値を決める六値論理です。このパッケージでは、F・F₀・n・b・T₀・T を 0〜5 に割り当てています。割り当ては解釈の一例です。

```js
notLet(NEITHER);        // 2: 証拠が無いものは、否定しても証拠が無い
notLet(BOTH);           // 3: 両方の証拠があるものも動かない
andLet(NEITHER, BOTH);  // 1 (FALSE0)
orLet(NEITHER, BOTH);   // 4 (TRUE0)
classical(TRUE);        // 5: 信頼できる値
classical(TRUE0);       // 0: 証拠だけの値は信頼できる値ではない
impliesLet(BOTH, FALSE0); // 1
```

- 一列の論理と違うのは、`notLet` が 2 と 3 を動かさないことと、`andLet`・`orLet` の「2 と 3 が出会うマス」だけです。
- 1〜4（F₀・n・b・T₀）だけを使うと、Belnap の四値論理と同じ表になります（quadit-logic の `and`・`or`・`notBelnap`）。
- 指定値は 3・4・5 です。表と、採用していない六値論理は [docs/OPERATIONS.md](docs/OPERATIONS.md#先行する六値論理との対応) にあります。

</details>

<details>
<summary><b>環の演算と 2×3</b>　6 で割った余りの計算。割り算は 1 と 5 だけ</summary>

![環の演算。add・multiply・divide の表、negate・inverse と余り・桁の表、余りの組と桁の組から値に戻す表](docs/design/images/arithmetic.png)

```js
add(4, 5);          // 3
subtract(1, 3);     // 4
negate(2);          // 4
multiply(2, 3);     // 0
inverse(5);         // 5: 5 × 5 = 25 → 1
divide(4, 5);       // 2: 5 × 2 = 10 → 4
mod2(5);            // 1
mod3(5);            // 2
fromResidues(1, 2); // 5: 2 で割って 1 余り、3 で割って 2 余る値
high(5);            // 1
low(5);             // 2
fromDigits(1, 2);   // 5: 3 × 1 + 2
```

- 6 は素数でないので、2・3・4 には逆数がありません。`inverse(2)` や `divide(4, 2)` はエラーです。
- 余りの組（`mod2`・`mod3`）で見ると、和・差・積は余りごとの計算と一致します。
- JavaScript の `+` `-` `*` は 6 で割った余りにならないので、`add`・`subtract`・`multiply` を使います。

</details>

<details>
<summary><b>平衡 6 進の桁との対応</b>　balanced-radix の左寄せ・右寄せの桁</summary>

![平衡 6 進の桁との対応。0 の位置をそろえた左寄せと右寄せの桁と値、符号の反転で左寄せが右寄せになり番号が not になる表](docs/design/images/balanced.png)

[balanced-radix](https://github.com/radiann-kswg/balanced-radix) の 6 進は、左寄せ（桁が −3〜2）と右寄せ（桁が −2〜3）の 2 つの信号を使います。どちらの桁も、小さい順に 0〜5 と数えた番号が sext-logic の値です。

```js
fromLeft(-3);  // 0
toLeft(5);     // 2
fromRight(3);  // 5
toRight(0);    // -2
```

符号の反転は、左寄せと右寄せを入れ替えたうえで番号を `not` にします。桁上げと複数桁の計算は balanced-radix の仕事で、実行時に balanced-radix は読み込みません。

</details>

<details>
<summary><b>6 つの値だからこそ</b>　5 つや 7 つの値には無い形</summary>

![6 つの値だからこそ成り立つこと。否定で動かない値が無い、2 歩ずつ・3 歩ずつの巡り方、2・3・4 では割れない、互角が無いと勝ち数をそろえられない](docs/design/images/only_six.png)

- **否定で動かない値が無い。** 値が偶数個だからです。
- **割り算ができない値がある。** 6 = 2 × 3 なので、2・3・4 は 0 でないのに逆数を持ちません。
- **2 つの値と 3 つの値の組に分かれる。** 余りの組でも桁の組でも、6 つの値は 2 × 3 の組に過不足なく対応します。
- **2 歩ずつ巡ると 3 つ、3 歩ずつだと 2 つしか通らない。** 三すくみが 2 組と、正反対の組が 3 組できます。
- **全員が同じ数だけ勝つ、互角の無い総当たりは作れない。** 15 組を 6 つに等しく配ると 2.5 勝になるからです。正反対の 3 組を互角にすると、どの値も有利 2・不利 2・互角 1 になります。

詳しくは [docs/OPERATIONS.md](docs/OPERATIONS.md#6-つの値だからこそ) にあります。

</details>

<details>
<summary><b>輪の演算（光の六色の名前による読み方）</b>　歩数・補色・相性</summary>

値を 1 を足す向きに輪に並べます。名前は光の六色（赤・黄・緑・シアン・青・マゼンタ）から借りています。色は読み方の一例で、有利・不利は設計上の約束です。

![光の六色の輪。6 つの値を輪に並べ、1 歩先と 2 歩先に有利、3 歩先の補色とは互角であることを矢印で示す。右に相性の表](docs/design/images/ring.png)

![解釈の一例。光の六色の R・G・B の点灯と、1 歩先・2 歩先・3 歩先の相手。1 歩先は点灯が 1 つ変わり、2 歩先は点灯の数が同じ、3 歩先はすべて反転する](docs/design/images/lights.png)

```js
relation(RED, BLUE);       // 4: 赤から青へ 4 歩
opposite(RED);             // 3 (CYAN): 3 歩先の補色
advantage(RED, YELLOW);    // 1: 1 歩先に有利
advantage(RED, GREEN);     // 1: 2 歩先に有利
advantage(RED, CYAN);      // 0: 補色とは互角
advantage(RED, BLUE);      // -1: 4 歩先には不利
advantage(RED, MAGENTA);   // -1: 5 歩先には不利
advantage(not(RED), not(GREEN)); // -1: 否定は有利と不利を入れ替える
```

- どの色も、ほかの 5 色に対して有利 2・不利 2・互角 1 です。
- 1 歩先は R・G・B の点灯が 1 つだけ変わり、2 歩先は点灯の数が同じ（赤→緑→青と、黄→シアン→マゼンタの三すくみ）、3 歩先は点灯をすべて反転した補色です。
- 互角があるので、「勝った方」を返す関数はありません。1 歩先へ進むのは `add(x, 1)` です。

</details>

<details>
<summary><b>値の読み方（解釈の一例）</b>　ほかのすくみの案、六曜、名前の候補</summary>

パッケージが定めているのは、0〜5 の値と演算の結果だけです。次の読み方は、どれも解釈の一例です。

![解釈の一例。六曜の月と日の表、ほかのすくみの案（3＋3 と 1＋5）の表、名前の候補](docs/design/images/readings.png)

#### 六曜として使う

値を六曜（0 先勝・1 友引・2 先負・3 仏滅・4 大安・5 赤口）と読むと、日送りは `add` でできます。専用の関数はありません。

```js
add(5, 1);        // 0: 赤口の翌日は先勝
add(0, 10 % 6);   // 4: 先勝の 10 日後は大安（旧暦の同じ月の中）
```

旧暦の月 m と日 j からは `(m + j − 2)` を 6 で割った余りです。月が変わると、朔日はその月の配当から数え直します。旧暦の月日を求めることは、このパッケージの外の仕事です。

#### ほかのすくみの案と、名前の候補

- **3＋3**: 原色どうし・混色どうしの三すくみが 2 組で、別の組とは互角。
- **1＋5**: 0〜4 を五行（勝敗は quint-logic と同じ）、5 を中心の中立属性と読む。
- 名前の候補: 六界・六大、六府、六気、立体の六方、平面の六方向。

どれも関数にはしていません。表と由来は [docs/OPERATIONS.md](docs/OPERATIONS.md#値の読み方解釈の一例) にあります。

</details>

<details>
<summary><b>演算の一覧</b>　すべての演算の式と内容</summary>

![演算の地図。41 の関数を、見方（一列の論理・ほかの体系・LET_K⁺・環・2×3・輪・平衡 6 進）と、受け取るもの・返すもの（値→値、値×値→値、値→数、値×値→数、数→値）の表に並べ、数の範囲を添えたもの](docs/design/images/map.png)

| 関数 | 式 | 内容 |
| --- | --- | --- |
| `not`（`mirror`） | `5 − x` | 否定。0↔5、1↔4、2↔3 |
| `and`（`min`）／`or`（`max`） | 小さい方／大きい方 | 連言・選言 |
| `nand`／`nor`／`xnor` | `not(and)`／`not(or)`／`not(xor)` | |
| `xor` | `and(or(a, b), nand(a, b))` | 排他的論理和 |
| `implies` | `or(not(a), b)` | 含意（Kleene の形） |
| `impliesLukasiewicz` | `min(5, 5 − a + b)` | Łukasiewicz（Ł₆）の含意 |
| `andLukasiewicz`／`orLukasiewicz` | `max(0, a + b − 5)`／`min(5, a + b)` | Ł₆ の強い連言・強い選言 |
| `impliesGodel` | `a ≤ b` なら 5、そうでなければ `b` | Gödel（G₆）の含意 |
| `impliesSugihara` | `a ≤ b` なら `or(not(a), b)`、そうでなければ `and(not(a), b)` | 6 要素の Sugihara 鎖の含意 |
| `median` | 3 つの値の真ん中 | |
| `notLet`／`andLet`／`orLet`／`impliesLet` | | LET_K⁺ の否定・連言・選言・含意 |
| `classical` | 0 と 5 なら 5、ほかは 0 | LET_K⁺ の古典性 ○ |
| `add`／`subtract`／`negate` | `a + b`／`a − b`／`−x` | 6 で割った余りの和・差・反数 |
| `multiply` | `a·b` | 6 で割った余りの積 |
| `inverse`／`divide` | `x⁻¹`／`a·b⁻¹` | 逆数と商。逆数があるのは 1 と 5 だけ |
| `mod2`／`mod3` | `x mod 2`／`x mod 3` | 2 と 3 で割った余り |
| `fromResidues(r2, r3)` | `(3·r2 + 4·r3) mod 6` | 余りの組から値に戻す |
| `high`／`low` | `⌊x/3⌋`／`x mod 3` | 上の桁（0〜1）／下の桁（0〜2） |
| `fromDigits(high, low)` | `3·high + low` | 桁の組から値に戻す |
| `fromLeft`／`toLeft` | `d + 3`／`x − 3` | 平衡 6 進の左寄せの桁（−3〜2）との変換 |
| `fromRight`／`toRight` | `d + 2`／`x − 2` | 平衡 6 進の右寄せの桁（−2〜3）との変換 |
| `relation(a, b)` | `b − a` | a から b へ進む歩数 |
| `opposite` | `x + 3` | 輪の正反対（3 歩先） |
| `advantage(a, b)` | | 相性。1・2 歩先なら 1、4・5 歩先なら −1、同じ値と 3 歩先は 0 |

範囲外の値と、逆数の無い値を渡したときの言語ごとの知らせ方は、README の「範囲外の値と、値の無い計算」の表にあります。

表と出典の正本は [docs/OPERATIONS.md](docs/OPERATIONS.md) です。

</details>

<details>
<summary><b>使い方</b>　JavaScript／Python／Unity C#／.NET／Claude Code プラグイン</summary>

![使い方の全体。js/sext.js から npm と Claude Code プラグインへ、python/sext_logic.py から pip install .（multiply(2, 3) は 0）へ、unity/Runtime/SextLogic.cs から Unity と .NET へ。tests/vectors.txt の 2,144 件で 3 つのソースの結果をそろえ、cheatsheat/ はパッケージに入らない](docs/design/images/packages.png)

#### Python

Python 3.10 以上で、リポジトリ直下から `python -m pip install .` で導入します。[実装](python/sext_logic.py)の実行には標準ライブラリだけを使います。

```python
import sext_logic as L

assert L.multiply(2, 3) == 0
assert L.from_residues(1, 2) == 5
```

値は整数 0〜5。法 6 で逆数を持つのは 1 と 5 だけです。2・3・4 の逆数は `ValueError` になります。

| 項目 | Python での扱い |
| --- | --- |
| 論理演算の予約語 | `and_`・`or_`・`not_` |
| 関数名 | snake_case（`andLet → and_let`） |
| 整数以外（`bool` を含む） | `TypeError` |
| 範囲外の値 | `ValueError` |
| 0 での除算 | `ZeroDivisionError` |

リポジトリ直下で `python -m unittest discover -s tests` を実行します。JavaScript・C# と共通の [照合データ](tests/vectors.txt) を使います。[位取りの例](cheatsheat/examples/radix.py)はパッケージに含めません。

#### JavaScript (ES modules)

```sh
npm install git+https://github.com/radiann-kswg/sext-logic.git#v0.1.0
```

使い方の例は上の「まず試す」にあります。

#### Unity C#

Package Manager の **Install package from git URL** に次を入力します（[Unity 公式手順](https://docs.unity3d.com/jp/current/Manual/upm-git.html)）。

```text
https://github.com/radiann-kswg/sext-logic.git?path=/unity#v0.1.0
```

```csharp
using RadianN.Logic;

Sext a = SextTruth.Neither.AndLet(SextTruth.Both); // Yellow（1、False0）
Sext s = Sext.Blue.Add(Sext.Magenta);              // Cyan（3: 4 + 5）
int v = Sext.Red.Advantage(Sext.Green);            // 1
```

演算は `Sext` の拡張メソッドで、名前は JavaScript の関数名の先頭を大文字にしたものです（`impliesGodel` → `ImpliesGodel`）。数として見せたいときは `(int)` に変換します。

#### C# (.NET)

`dotnet/RadianN.SextLogic.csproj` は .NET Standard 2.0 向けのパッケージです。Unity 版と同じ `unity/Runtime/SextLogic.cs` をビルドするので、API は Unity 版と同じです。

```sh
dotnet pack dotnet -c Release -o artifacts
dotnet add package RadianN.SextLogic --source ./artifacts
```

リポジトリを手元に置く場合は、`ProjectReference` で `dotnet/RadianN.SextLogic.csproj` を参照しても使えます。

#### Claude Code プラグイン

このリポジトリは Claude Code のプラグイン兼マーケットプレイスでもあります。演算表、式の評価、JavaScript・Python・C# での使い方をまとめたスキル `sext-logic` が入ります。

```text
/plugin marketplace add radiann-kswg/sext-logic
/plugin install sext-logic@sext-logic
```

入れた後は、式を渡すと結果や表を出します。式の評価には、同梱の `skills/sext-logic/scripts/sext-eval.mjs`（Node.js 18 以上）を使います。

```text
/sext-logic:sext-logic nand(a, b)
/sext-logic:sext-logic andLet(neither, both)
/sext-logic:sext-logic 相性(赤, a)
```

</details>

<details>
<summary><b>応用例（6 進の桁）</b>　定数での割り算、多重集合、Gray・Morton、先読み加算</summary>

![6 進の桁の応用。÷5 を ×112 と上位 2 桁で読む例と、下の 3 桁 L を 5 倍して余りを読む例（n = 6 で 120₆ × 5 = 01│040）、多重集合、ワード内並列の比較、反射 Gray 符号、Morton 順、記号列とトライ、先読み加算](docs/design/images/applied.png)

0〜5 を位取りの桁として並べると、本体の演算とは別の使い道があります。[cheatsheat/](cheatsheat/README.md) に、6 系統の例を JavaScript・Python・C# のデモとテストで置いています。

| 系統 | 例 | 全数で照合した件数 |
| --- | --- | --- |
| 整数乗除算 | 2 桁の n に 44（6 進 `112`）を掛けて上位 2 桁を読むと n ÷ 5 の商 | 36 入力 |
| 集合 | 1 桁を 1 種類の個数（0〜5）とする多重集合の共通・差・補 | 36 対 |
| ワード内並列 | 1 桁を 3 ビット＋ガード 1 ビットに詰め、一度の引き算で桁ごとに比べる | 46656 対 |
| Gray・Morton | 反射 Gray 符号（次の語へは 1 桁だけ ±1）と、x・y の桁を交互に並べる Morton 順 | 216 語・1296 組 |
| データ構造 | 記号ごとの出現位置による rank / select と、最大 6 分岐のトライ | 217 列 |
| 先読み加算 | 桁の和が 6 以上で生成、ちょうど 5 で伝播として、桁上がりを倍々にまとめる | 93312 件 |

[桁和 5 を保つ 21 通りの配分](cheatsheat/README.md#fixed-sum)を、`005` から `500` まで 1 単位ずつ移す順に並べます。先頭へ戻すと 5 単位が動くので、末尾で止めます。

[Morton 順で地図の 4 マスを探す例](cheatsheat/README.md#morton-range)では、6 進の区画の角をまたぐと、両隅の番号を含む 218 個のうち 214 個が範囲外になります。

```sh
node cheatsheat/examples/demo.mjs
node --test cheatsheat/tests/radix.test.mjs
```

| 違い | 本体（`js/sext.js`） | 応用例（`cheatsheat/`） |
| --- | --- | --- |
| 値 | 1 つの値 0〜5（Number） | 桁の列（BigInt） |
| 掛け算 | `multiply(2, 3)` は 0（6 で割った余り） | 桁上がりを残した整数の積 |
| 割り算 | `divide` は 1 と 5 でだけ割れる（`divide(1, 5)` は 5） | 整数の商と余り（1 ÷ 5 の商は 0） |

どれも二値 CPU 上の JavaScript・Python・C# のデモです。6 値の信号を使う回路の動作と処理速度は確かめていません。式の出典、6 進の先行例、確かめていない事項は [cheatsheat/README.md](cheatsheat/README.md) に、2〜7 進の比較は [bit-logic-cheatsheat の比較表](https://github.com/radiann-kswg/bit-logic-cheatsheat/blob/main/docs/radix.md) にあります。

</details>

<details>
<summary><b>テストと図</b>　確かめ方、図の作り方</summary>

![確かめ方と作り直すもの。npm test・python -m unittest・tests/Test-SextLogic.ps1・dotnet run がそれぞれ何を確かめるかと、仕様書・図・PDF を作り直すスクリプト](docs/design/images/checks.png)

- テスト: `npm test`（式評価スクリプト、兄弟パッケージとの照合、この README の例の確認を含む）と、Windows で `powershell -NoProfile -File tests/Test-SextLogic.ps1` を実行します。兄弟パッケージとの照合は、サブモジュール（`git submodule update --init`）が無ければ省きます。
- 応用例: `node --test cheatsheat/tests/radix.test.mjs` で [cheatsheat/](cheatsheat/README.md) の全数テストだけを実行します（`npm test` にも含まれます）。C# 版は `powershell -NoProfile -File cheatsheat/tests/Test-SextRadix.ps1`（`tests/Test-SextLogic.ps1` からも呼ばれます）か `dotnet run --project cheatsheat/tests/SextRadix.Tests.csproj` で確かめます。
- 仕様書: `node docs/design/work/operations.mjs` で [docs/OPERATIONS.md](docs/OPERATIONS.md) を作り直します。
- 図: `node docs/design/work/build.mjs sext` で書き出したものです（同じ図を Claude Design のキャンバスにも置いています）。表のマスは `js/sext.js` の実行結果です。図の一覧と、色と線の約束は [docs/design/images/README.md](docs/design/images/README.md) にあります。
- PDF: `node docs/design/work/pdf.mjs` で、この README・応用例・仕様書など人が読む文書 6 本を `docs/design/work/out/pdf/` に PDF で書き出します（pandoc と Google Chrome が要ります。PDF は Git に入れません）。

</details>

## ライセンス

[MIT License](LICENSE)。`SOUL.md`（開発時の会話のペルソナ）だけは MIT License の対象外で、条件は [ROLEPLAY-LICENSE.md](ROLEPLAY-LICENSE.md) にあります。

ラストラステクニカ・インストゥルメントのロゴ（[`docs/brand/`](docs/brand/README.md)）はこのリポジトリの MIT License の対象に含まず、[CC BY-NC 4.0](https://creativecommons.org/licenses/by-nc/4.0/deed.ja) で提供します。
