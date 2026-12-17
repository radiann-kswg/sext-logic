> これは docs/OPERATIONS.md の雛形です。読むのは [OPERATIONS.md](../../OPERATIONS.md) のほうです（`node docs/design/work/operations.mjs` で、表のマスを埋めて組み立てます。この行は組み立てで消えます）。

# 演算の仕様

sext-logic が持つすべての演算の表です。値は 0〜5 の 6 つの整数です。JavaScript（`js/sext.js`）・Python（`python/sext_logic.py`）・C#（`unity/Runtime/SextLogic.cs`）は、共通の入力範囲でこの表と同じ結果を返します。

- 主役は六値論理そのもの（値と演算と、先行する六値論理との対応）です。6 つの値が何を表すかは決めていません。光の六色などの名前は、どれも読み方の一例です。
- このファイルの表が正本です。表のマスは `js/sext.js` の実行結果から生成しています（`node docs/design/work/operations.mjs`）。
- 2 入力の表は、行が a（左）、列が b（右）です。`—` は結果が無いマスです。

## 5 つの見方

同じ 6 つの値を、5 通りに見ます。

| 見方 | 並べ方 | 演算 |
| --- | --- | --- |
| 一列 | 0 < 1 < 2 < 3 < 4 < 5 と一列にする。0 が偽の端、5 が真の端 | `not` `and` `or` `nand` `nor` `xor` `xnor` `implies` `impliesLukasiewicz` `andLukasiewicz` `orLukasiewicz` `impliesGodel` `impliesSugihara` `median` |
| 証拠と真理 | 先行する六値論理 LET_K⁺ の、肯定と否定の証拠の組で決める | `notLet` `andLet` `orLet` `impliesLet` `classical` |
| 環 | 6 で割った余りの計算 | `add` `subtract` `negate` `multiply` `inverse` `divide` |
| 2×3 | 2 つの値と 3 つの値の組に分ける | `mod2` `mod3` `fromResidues` `high` `low` `fromDigits` |
| 輪 | 1 を足す向きに輪にし、何歩離れているかで決める | `relation` `opposite` `advantage` |

このほかに、平衡 6 進の桁との変換（`fromLeft` `toLeft` `fromRight` `toRight`）があります。

## 一覧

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

## 一列の論理

0 < 1 < 2 < 3 < 4 < 5 の並びの上で決まる論理です。読み方の一例として、0 が偽、5 が真、その間が 4 段階の中間です。

{{unary not}}

値が偶数個なので、否定で動かない値はありません。真ん中は 2 と 3 の間にあり、2 と 3 は否定で入れ替わります。

{{binary and}}

{{binary or}}

{{binary nand}}

{{binary nor}}

{{binary xor}}

{{binary xnor}}

{{binary implies}}

`not`・`and`・`or` は、交換律・結合律・分配律・ド・モルガンの法則を満たします。

### Łukasiewicz（Ł₆）

値を 0・⅕・⅖・⅗・⅘・1 と読むと、Łukasiewicz の六値論理の式そのものです。指定値は 5 だけです。

{{binary impliesLukasiewicz}}

{{binary andLukasiewicz}}

{{binary orLukasiewicz}}

`andLukasiewicz(a, b) ≤ c` と `a ≤ impliesLukasiewicz(b, c)` は同じ条件です（随伴）。`not(x)` は `impliesLukasiewicz(x, 0)` と同じです。

### Gödel（G₆）

{{binary impliesGodel}}

`and(a, b) ≤ c` と `a ≤ impliesGodel(b, c)` は同じ条件です。Gödel の否定 `impliesGodel(x, 0)` は、0 に 5、ほかの値に 0 を返します。

### Sugihara の鎖

Sugihara 鎖は、整数の上で否定を符号の反転、含意を「`x ≤ y` なら `max(−x, y)`、そうでなければ `min(−x, y)`」と定める代数です。6 要素の鎖は −3・−2・−1・1・2・3（0 を含まない）で、これを小さい順に 0〜5 と数えたものが `impliesSugihara` です。否定・連言・選言は `not`・`and`・`or` と同じです。

{{binary impliesSugihara}}

結果が 3 以上（鎖の正の側）になるのは、`a ≤ b` のときだけです。定義は Fussner・Galatos（2019）の例 2.6〜2.8 によります。7 要素の鎖は sept-logic、3 要素の鎖は trit-logic の `impliesRM3` にあります。

### 3 つの値の真ん中

`median(a, b, c)` は 3 つの値を並べた真ん中です。`median(a, b, 0)` は `and(a, b)`、`median(a, b, 5)` は `or(a, b)` と同じです。

## 先行する六値論理との対応

### 証拠と真理の論理 LET_K⁺

Coniglio と Rodrigues（2023）の六値論理です。値は、肯定の証拠・否定の証拠・古典性（信頼できるか）の 3 つの 0／1 の組で、6 通りあります。このパッケージでは次のように 0〜5 に割り当てます。割り当ては解釈の一例です。

| 値 | 定数（JavaScript／C#） | 論文の値 | 肯定の証拠・否定の証拠・古典性 | 意味 |
| --- | --- | --- | --- | --- |
| 0 | `FALSE`／`SextTruth.False` | F | 0・1・1 | 信頼できる否定 |
| 1 | `FALSE0`／`SextTruth.False0` | F₀ | 0・1・0 | 否定の証拠だけがある |
| 2 | `NEITHER`／`SextTruth.Neither` | n | 0・0・0 | どちらの証拠も無い |
| 3 | `BOTH`／`SextTruth.Both` | b | 1・1・0 | 両方の証拠がある |
| 4 | `TRUE0`／`SextTruth.True0` | T₀ | 1・0・0 | 肯定の証拠だけがある |
| 5 | `TRUE`／`SextTruth.True` | T | 1・0・1 | 信頼できる肯定 |

指定値は b・T₀・T（3・4・5）です。

{{unary notLet classical}}

{{binary andLet}}

{{binary orLet}}

{{binary impliesLet}}

- `notLet` は 0↔5、1↔4 を入れ替え、2（n）と 3（b）を動かしません。一列の `not` と違うのはこの 2 つだけです。
- `andLet`・`orLet` が一列の `and`・`or` と違うのは、n と b が出会うマスだけです。`andLet(2, 3)` は 1（F₀）、`orLet(2, 3)` は 4（T₀）です。n と b は、この論理では上下が決まらない 2 つの値です。
- 1〜4（F₀・n・b・T₀）だけを使うと、Belnap の四値論理（偽・どちらでもない・両方・真）と同じ表になります。quadit-logic の `and`・`or`・`notBelnap` と、値から 1 を引いた番号で一致します。
- 0 と 5（F・T）だけを使うと、二値論理です。
- 表は、論文の 3.2 節の式（定義 3.9）から求めたものと、論文の順に並べた表の両方で確かめています（`tests/sext.test.js`）。含意を除いた部分は、同じ論文の LET_F⁺ にあたります。

### 採用していないもの

- **成分ごとの論理。** 2×3 の桁の組に二値と三値の順序を入れ、成分ごとに小・大を取る論理です。2 と 3 が比べられなくなり、連言は 0、選言は 5 になります。一列の論理と名前がぶつかるので、入れていません。桁の組は `high`・`low`・`fromDigits` で取り出せます。
- **6 つの値を持つほかの論理。** 値ごとに決まった役割があり、0〜5 への割り当てが 1 つに決まらないものは入れていません。

## 環の演算

6 で割った余りの計算です。

{{unary negate inverse}}

{{binary add}}

{{binary subtract}}

{{binary multiply}}

{{binary divide}}

- 6 は素数でないので、割り算はいつもできるわけではありません。`multiply(2, 3)` は 0 で、2・3・4 には逆数がありません。逆数があるのは 1 と 5 だけで、どちらも自分自身が逆数です。
- 逆数の無い値では割れません。たとえば 2 倍して 4 になる値は 2 と 5 の 2 つあるので、`divide(4, 2)` は決まりません。
- `negate` で動かないのは 0 と 3 です。一列の `not` には動かない値がありません。`not(x)` は `subtract(5, x)` と同じです。
- 2 回掛けても変わらない値（`multiply(x, x)` が `x`）は 0・1・3・4 の 4 つです。

## 2×3 の表現

6 つの値は、2 つの値と 3 つの値の組として 2 通りに書けます。

{{unary mod2 mod3 high low}}

余りの組から値に戻す `fromResidues(r2, r3)`（行が r2、列が r3）:

| `fromResidues(r2, r3)` | 0 | 1 | 2 |
| --- | --- | --- | --- |
| **0** | 0 | 4 | 2 |
| **1** | 3 | 1 | 5 |

- **余りの組**（`mod2`・`mod3`）は、中国剰余定理による分解です。和・差・積は、余りごとに計算したものと一致します。両方の余りが 0 でない値は 1 と 5 で、これが逆数を持つ値です。
- **桁の組**（`high`・`low`）は、値を 3 進 1 桁と 2 進 1 桁で書いたもので、`x = 3·high + low` です。和を桁ごとに計算すると、下の桁から上の桁へ桁上げが出ます。
- `fromResidues` と `fromDigits` は、範囲の外の組を受け付けません。

## 平衡 6 進の桁との対応

balanced-radix の 6 進は、左寄せ（桁が −3〜2）と右寄せ（桁が −2〜3）の 2 つの信号を使います。どちらの桁も、小さい順に 0〜5 と数えた番号が sext-logic の値です。

{{rows 左寄せの桁 `toLeft` :: toLeft(x) ;; 右寄せの桁 `toRight` :: toRight(x)}}

- 同じ信号の中では、番号の大小が桁の大小です。`min`・`max` は桁の小・大になります。
- 符号の反転は、左寄せと右寄せを入れ替えたうえで、番号を `not`（`5 − x`）にします。左寄せの −3（番号 0）は、右寄せの +3（番号 5）になります。
- 桁どうしの和の下の桁は、番号では `subtract(add(a, b), ずれ)` です（ずれは、左寄せが 3、右寄せが 2）。ずれを引くのも 6 で割った余りの差です。左寄せの桁 −3 + −3 = −6 は（−1, 0）と書き、下の桁 0 の番号は 3 です。`add(0, 0)` は 0 で、`subtract(0, 3)` が 3 です。桁上げと複数桁の計算は balanced-radix の仕事で、このパッケージは 1 つの値だけを扱います。
- balanced-radix の `toUnsigned`・`fromUnsigned`・`digitwise` と同じ番号です（`tests/siblings.test.js`）。実行時に balanced-radix は読み込みません。

## 6 つの値だからこそ

値が 6 つあることで起きることを挙げます。どれもテスト（`tests/sext.test.js`）で確かめています。

- **否定で動かない値が無い。** 値が偶数個だからです。三値・五値・七値には真ん中の値があり、否定で動きません。
- **割り算ができない値がある。** 6 = 2 × 3 なので、2・3・4 は 0 でないのに逆数を持ちません。五値・七値では、0 以外のどの値でも割れます。
- **2 つの値と 3 つの値の組に分かれる。** 余りの組でも桁の組でも、6 つの値は 2 × 3 の組に過不足なく対応します。
- **1 歩ずつ巡ると 6 つすべてを通り、2 歩ずつだと 3 つ、3 歩ずつだと 2 つしか通らない。** 2 歩ずつの輪は 0→2→4 と 1→3→5 の 2 組、3 歩ずつの組は 0↔3、1↔4、2↔5 の 3 組です。
- **全員が同じ数だけ勝つ、互角の無い総当たりは作れない。** 違う 2 つの値の組は 15 組で、6 つに等しく配ると 2.5 勝になるからです。正反対の 3 組を互角にすると、どの値も有利 2・不利 2・互角 1 になります（下の `advantage`）。
- **Łukasiewicz の演算で閉じる部分は、両端だけか全体かのどちらか。** 0・5 を含み `not` と `impliesLukasiewicz` で閉じる集まりは、{0, 5} と全体の 2 つだけです。段の数 5 が素数だからです。七値では {0, 3, 6} と {0, 2, 4, 6} も閉じます。

## 輪の演算（光の六色の名前による読み方）

値を 1 を足す向きに輪に並べると、何歩離れているかで決まる演算ができます。名前は光の六色から借りています。色は読み方の一例で、有利・不利は設計上の約束です。色そのものについて何かを主張するものではありません。

| 値 | 定数（JavaScript／C#） | 色 | 色相 | sRGB | R・G・B の点灯 |
| --- | --- | --- | --- | --- | --- |
| 0 | `RED`／`Sext.Red` | 赤 | 0° | `#FF0000` | 1・0・0 |
| 1 | `YELLOW`／`Sext.Yellow` | 黄 | 60° | `#FFFF00` | 1・1・0 |
| 2 | `GREEN`／`Sext.Green` | 緑 | 120° | `#00FF00` | 0・1・0 |
| 3 | `CYAN`／`Sext.Cyan` | シアン | 180° | `#00FFFF` | 0・1・1 |
| 4 | `BLUE`／`Sext.Blue` | 青 | 240° | `#0000FF` | 0・0・1 |
| 5 | `MAGENTA`／`Sext.Magenta` | マゼンタ | 300° | `#FF00FF` | 1・0・1 |

C# の enum `Sext` は、この色の名前を要素名にしています。演算は数で決まっていて、色の名前でも LET の名前でも同じ値です。

{{unary opposite @names}}

{{binary relation @names}}

{{binary advantage @names}}

`relation(a, b)` は a から b へ進む歩数（`b − a`）です。`advantage(a, b)` は歩数から決まります。

| 歩数 `relation(a, b)` | 0 | 1 | 2 | 3 | 4 | 5 |
| --- | --- | --- | --- | --- | --- | --- |
| 色相の差 | 0° | 60° | 120° | 180° | 240° | 300° |
| `advantage(a, b)` | 0 | 1 | 1 | 0 | −1 | −1 |
| 読み方 | 同じ色 | a が有利 | a が有利 | 互角（補色） | b が有利 | b が有利 |

- どの色も、ほかの 5 色に対して有利 2・不利 2・互角 1 です。赤は黄と緑に有利で、シアンとは互角です。
- **1 歩先**は、R・G・B のうち 1 つだけ点灯が変わります。1 つ点灯する色（赤・緑・青）と 2 つ点灯する色（黄・シアン・マゼンタ）が交互に並びます。
- **2 歩先**は、点灯する数が同じです。赤→緑→青→赤と、黄→シアン→マゼンタ→黄の 2 つの三すくみに分かれます。
- **3 歩先** `opposite` は、R・G・B の点灯をすべて反転した補色です。2 回で元に戻ります。
- 輪を回しても相性は変わりません: `advantage(add(a, 1), add(b, 1))` は `advantage(a, b)` と同じです。
- 一列の否定 `not` は、有利と不利を入れ替えます: `advantage(not(a), not(b))` は `−advantage(a, b)` です。`not` は補色ではありません（赤の `not` はマゼンタ、`opposite` はシアン）。
- 互角があるので「勝った方」を返す関数はありません。1 歩先へ進むのは `add(x, 1)` です。

## 値の読み方（解釈の一例）

パッケージが定めているのは、0〜5 の値と演算の結果だけです。ここに挙げる読み方は、どれも解釈の一例です。

### ほかのすくみの案

`advantage` とは別の決め方も作れます。どちらも関数にはしていません。表は、a が有利なら 1、b が有利なら −1、互角なら 0 です。

**3＋3。** 同じ六色を、1 つ点灯する色（0・2・4）と 2 つ点灯する色（1・3・5）の 2 組に分けます。同じ組の中では 2 歩先に有利、別の組とはすべて互角です。どの色も有利 1・不利 1・互角 3 です。

{{grid 3＋3 @names :: [0, 0, 1, 0, -1, 0][relation(a, b)]}}

**1＋5。** 0〜4 を木・火・土・金・水、5 を中心の中立属性と読みます。外周の勝敗は quint-logic の `prevail` と同じ（5 で割った差が 2・4 なら a、1・3 なら b）で、中心と外周は互角です。外周は有利 2・不利 2・互角 1、中心は互角 5 です。

{{grid 1＋5 :: a === 5 || b === 5 || a === b ? 0 : [0, -1, 1, -1, 1][(b - a + 5) % 5]}}

### 六曜として使う

値を六曜（0 先勝・1 友引・2 先負・3 仏滅・4 大安・5 赤口）と読むと、日送りは `add` でできます。専用の関数はありません。

- 旧暦の同じ月の中では、翌日は `add(x, 1)`、n 日後は `add(x, n を 6 で割った余り)` です。赤口の翌日は先勝です。
- 旧暦の月 m（1〜12）と日 j からは、`(m + j − 2)` を 6 で割った余りです。1 月 1 日は先勝（0）、2 月 1 日は友引（1）です。月が変わると、朔日はその月の配当から数え直します。
- 旧暦の月日を求めることは、このパッケージの外の仕事です。

### ほかの名前の候補

構想の段階で挙がった、6 つの値に付ける名前の候補です。名前の並びを借りているだけで、演算は割り当てていません。

| 読み方 | 0 | 1 | 2 | 3 | 4 | 5 | 並びの由来 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 六界・六大 | 地 | 水 | 火 | 風 | 空 | 識 | 『界分別経』（MN 140）、空海『即身成仏義』の列挙順 |
| 六府 | 水 | 火 | 金 | 木 | 土 | 穀 | 『春秋左氏伝』文公七年の列挙順 |
| 六気 | 陰 | 晦 | 風 | 雨 | 明 | 陽 | 『春秋左氏伝』昭公元年。`not` で陰陽・晦明・風雨が入れ替わる並べ方 |
| 六方（立体） | 東 | 南 | 上 | 下 | 北 | 西 | 『尸迦羅越六方礼経』。`not` で東西・南北・上下が入れ替わる並べ方 |
| 平面の六方向 | 東 | 南東 | 南西 | 西 | 北西 | 北東 | 正六角形のマスの隣。光の六色の色相と同じ向き |

## 兄弟パッケージとの対応

- **trit-logic・quint-logic・sept-logic。** 一列の論理（`not`・`and`・`or`・`implies`、Łukasiewicz、Gödel）は同じ式です。値が奇数個の兄弟には否定で動かない真ん中の値があり、sext-logic にはありません。
- **quadit-logic。** LET_K⁺ の 1〜4 が Belnap の四値にあたります。四値の輪の `opposite`（2 歩先）と、六値の輪の `opposite`（3 歩先）は、どちらも輪の正反対です。
- **balanced-radix。** 6 進の左寄せ・右寄せの桁の番号が、sext-logic の値です。

## 参考

- M. E. Coniglio, A. Rodrigues, "[From Belnap-Dunn four-valued logic to six-valued logics of evidence and truth](https://link.springer.com/article/10.1007/s11225-023-10062-5)", Studia Logica, 2023（著者稿 [arXiv:2209.12337](https://arxiv.org/abs/2209.12337) の 3.2 節・定義 3.9）
- W. Fussner, N. Galatos, "[Categories of models of R-mingle](https://cs.du.edu/~ngalatos/research/31-R-mingle%20Fussner%20Gaatos.pdf)", Annals of Pure and Applied Logic, 2019（例 2.6〜2.8）
- [Many-valued logic](https://plato.stanford.edu/entries/logic-manyvalued/)（Stanford Encyclopedia of Philosophy）: Łukasiewicz と Gödel の有限値論理の式
- [CSS Color Module Level 4](https://www.w3.org/TR/css-color-4/#the-hsl-notation)（W3C）: HSL の色相と sRGB の色
- 国立国会図書館「[日本の暦](https://www.ndl.go.jp/koyomi/chapter3/s3.html)」: 六曜
