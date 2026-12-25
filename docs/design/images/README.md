# 閲覧用の図

6 つの値の名前と、演算の表や性質を人が読み取るための図です。作図スクリプトで HTML を組み立て、PNG に書き出しました。同じ図を Claude Design のキャンバス「sext-logic README 図解」にも置いています。

- 正本ではありません。内容の正本は下の表の「対応する箇所」です。食い違ったら正本を正とし、図を直します。
- 図の中の値・表のマス・式評価の結果は、作図時に `js/sext.js` と `skills/sext-logic/scripts/sext-eval.mjs` を実行して得た値です。図に書いた文（「どの値も 2 つに有利、2 つに不利で、補色とは互角」「太枠の 2 マスだけが、一列の and と違う」「1 歩先は点灯が 1 つだけ変わる」など）は、作図スクリプトの `assert` で確かめています。確かめに失敗すると図は書き出されません。
- 図を直すときは、作図スクリプトを直して書き出し直します。この PNG を画像編集で直しません。

README の冒頭（「まず試す」まで）には図を置かず、図 12・17 を除く 15 枚を README の「詳しく」の章の中に置いています。図 11 は [cheatsheat/README.md](../../../cheatsheat/README.md) にも置き、図 12・17 は cheatsheat/README.md の「商の条件と余りの条件の違い」にだけ置いています。

| 図 | ファイル | アートボード | 内容 | 対応する箇所 |
|---|---|---|---|---|
| 1 | `names.png` | SextNames | 6 つの値それぞれの、JavaScript と C# の定数（先行する六値論理 LET_K⁺ の名前・光の六色の名前）と、式評価で書ける語。同じ演算の 3 つの書き方、式評価だけの記号と日本語名 | `README.md`「値の名前と予約語」、`skills/sext-logic/SKILL.md`「式を評価するとき」 |
| 2 | `ring.png` | SextRing | 6 つの値の輪。1 歩先・2 歩先に有利、3 歩先（補色）とは互角。`advantage(a, b)` の表と、`opposite(x)`・`add(x, 1)` の表 | `README.md`「輪の演算（光の六色の名前による読み方）」、`docs/OPERATIONS.md`「輪の演算」 |
| 3 | `chain_logic.png` | SextChain | 一列の論理。`not` の表と、`and`・`or`・`nand`・`nor`・`xor` の 6×6 の表 | `README.md`「一列の論理」、`docs/OPERATIONS.md`「一列の論理」 |
| 4 | `chain_systems.png` | SextSystems | 含意の 4 通り（`implies`・`impliesLukasiewicz`・`impliesGodel`・`impliesSugihara`）と、`andLukasiewicz`・`orLukasiewicz` の表。a = 2、b = 1 のマスに太枠 | `README.md`「含意と、ほかの体系の演算」、`docs/OPERATIONS.md`「一列の論理」 |
| 5 | `let.png` | SextLet | LET_K⁺。6 つの値の、肯定の証拠・否定の証拠・古典性。上下の関係（2 と 3 は上下が決まらない）。`andLet`・`orLet`・`impliesLet`・`notLet`・`classical` の表 | `README.md`「先行する六値論理との対応」、`docs/OPERATIONS.md`「証拠と真理の論理 LET_K⁺」 |
| 6 | `arithmetic.png` | SextArith | 環の演算。`add`・`multiply`・`divide` の表、`negate`・`inverse`・`mod2`・`mod3`・`high`・`low` の表、`fromResidues`・`fromDigits` の表 | `README.md`「環の演算と 2×3」、`docs/OPERATIONS.md`「環の演算」「2×3 の表現」 |
| 7 | `balanced.png` | SextBalanced | 平衡 6 進の、左寄せ・右寄せの桁と値。符号の反転で、左寄せが右寄せになり、番号が `not` になる表 | `README.md`「平衡 6 進の桁との対応」、`docs/OPERATIONS.md`「平衡 6 進の桁との対応」 |
| 8 | `only_six.png` | SextOnlySix | 6 つの値だからこそ。否定で動かない値が無い、2 歩ずつ・3 歩ずつの巡り方、2・3・4 では割れない、引き分け無しでは勝ち数をそろえられない | `README.md`「6 つの値だからこそ」、`docs/OPERATIONS.md`「6 つの値だからこそ」 |
| 9 | `lights.png` | SextLights | 解釈の一例。光の六色の R・G・B の点灯と、1 歩先・2 歩先・3 歩先の相手 | `README.md`「輪の演算（光の六色の名前による読み方）」、`docs/OPERATIONS.md`「輪の演算」 |
| 10 | `readings.png` | SextReadings | 解釈の一例。六曜の月と日の表、ほかのすくみの案（3＋3・1＋5）の表、名前の候補 | `README.md`「値の読み方（解釈の一例）」、`docs/OPERATIONS.md`「値の読み方（解釈の一例）」 |
| 11 | `applied.png` | SextApplied | 6 進の桁の応用。÷5 を ×112（十進 44）と上位 2 桁で読む例と、下の 3 桁 L を 5 倍した二度目の積で余りを読む例（n = 6）、多重集合、ワード内並列の比較、反射 Gray 符号、Morton 順（範囲検索の要点つき）、記号列とトライ、先読み加算。値はすべて `cheatsheat/examples/radix.mjs` の実行結果 | `README.md`「応用例（6 進の桁）」、`cheatsheat/README.md` |
| 12 | `divide.png` | SextDivide | 商と余りの条件。本文の例（N=35、y=5、x=44）と反例（N=30、y=16、x=14）の Te・Ne を B=216 と並べ、商と直接余りが全件一致するかを示す。値は `cheatsheat/examples/radix.mjs` と全数計算で確かめる | `cheatsheat/README.md`「商の条件と余りの条件の違い」（Lemire ほか arXiv:2012.12369v3 定理1・2） |
| 13 | `guards.png` | SextGuards | 受け付ける値と、値の無い計算。`not` に −1・0〜5・6・2.5・`'3'`・`true`・`-0` を渡した結果、x に 0〜5 を掛けて現れる値と逆数の有無、範囲外の値と値の無い計算を言語ごとにどう知らせるかの表。C# の例外の名前は `unity/Runtime/SextLogic.cs` に、終了コード 2 は式評価スクリプトに書かれていることを確かめる | `README.md`「範囲外の値と、値の無い計算」 |
| 14 | `map.png` | SextMap | 演算の地図。41 の関数を、見方（一列の論理・ほかの体系・LET_K⁺・環・2×3・輪・平衡 6 進）と、受け取るもの・返すもの（値→値、値×値→値、値→数、値×値→数、数→値）で並べる。顔ぶれが `js/sext.js` の書き出しと一致し、範囲と入出力の型が全入力の実行結果と合うことを確かめる | `README.md`「演算の一覧」、`docs/OPERATIONS.md`「一覧」 |
| 15 | `packages.png` | SextPackages | 使い方の全体。`js/sext.js` から npm と Claude Code プラグインへ、`python/sext_logic.py` から `pip install .` へ、`unity/Runtime/SextLogic.cs` から Unity と .NET へ。`tests/vectors.txt` で 3 つのソースをそろえ、`cheatsheat/` はパッケージに入らない。名前と版は 5 つの設定ファイルから読み、`multiply(2, 3)` は Python 版を実行して得る | `README.md`「使い方」 |
| 16 | `checks.png` | SextChecks | 確かめ方と作り直すもの。`npm test`・`python -m unittest`・`tests/Test-SextLogic.ps1`・`dotnet run` がそれぞれ何を確かめるかと、仕様書・図・PDF を作り直すスクリプト | `README.md`「テストと図」 |
| 17 | `fixed_sum.png` | SextFixedSum | 桁和 5 の 21 語を三角形に並べる。20 回の移動と、折返しの L1 距離 10 | `cheatsheat/README.md`「多重集合と反射 Gray」、`cheatsheat/examples/radix.mjs` |

図 17 は 2026-12-19 に書き出し、キャンバスの応用例の頁にも置いた。単独での再生成には `node docs/design/work/build.mjs sext SextFixedSum` を使う。定義は `work/fixed-sum.mjs` にある。

書き出し: 図 1〜16 は 2026-12-14（文字の下限を 16 px にしたときに書き出し直した）。図 11 は 2026-12-15 に、Morton 順の範囲検索（`mortonRanges`）の要点を足して書き出し直した。図 15・16 は 2026-12-17 に、Python 版（`python/sext_logic.py`）を足して書き出し直した（書き出しには Python 3.10 以上が要り、`python -m unittest` を実行して件数を数える）。図 16 は 2026-12-25 に、図の枚数を 17 枚に直して書き出し直した。

## 図の直し方

作図スクリプトは `docs/design/work/` にあります。Node.js 18 以上と Google Chrome が要ります（Chrome の場所が既定と違うときは環境変数 `CHROME` で指定します）。

```sh
node docs/design/work/build.mjs sext           # 17 枚すべて
node docs/design/work/build.mjs sext SextRing  # 1 枚だけ
```

| ファイル | 役割 |
|---|---|
| `work/sext.mjs` | 17 枚の図の定義。`js/sext.js`・式評価スクリプト・`cheatsheat/examples/radix.mjs` を実行して値と表を作り、図の文を `assert` で確かめる |
| `work/lib.mjs` | 図の共通部品（書体、カード、矢印） |
| `work/build.mjs` | 高さを測り、PNG を 2 倍の解像度で撮って `docs/design/images/` へ写す。キャンバス用の `.dc.html` を `work/canvas/` に、撮影用の HTML を `work/out/sext/` に書く（どちらも Git には入れない） |
| `work/canvas-index.mjs` | キャンバスの索引 `project/canvas.json` に、17 枚の枠（高さと名前）を書き足す。すでにある枠は位置と頁を保ち、高さと名前だけ直す。新しい枠は図ごとに決めた頁（無ければ作る）に置く |
| `work/pdf.mjs` | 人が読むマークダウン 6 本（`README.md`・`cheatsheat/README.md`・`docs/OPERATIONS.md`・この文書・`dotnet/README.md`・`skills/sext-logic/SKILL.md`）を PDF にする。pandoc で HTML にし、図と同じ書体と色で包んで Chrome で印刷する。折りたたみは開いた形で組み、リポジトリ内のリンクは GitHub の URL に直す。出力は `work/out/pdf/`（Git には入れない）。引数でファイルを指定すると、その文書だけ組む |
| `work/operations.mjs` | `docs/OPERATIONS.md` を `js/sext.js` の実行結果から組み立てる（図ではなく仕様書の生成） |

キャンバスも直すときは、キャンバスの `project/canvas.json` を読み出して `node docs/design/work/canvas-index.mjs <読み出した canvas.json> <書き出し先>` に通し、書き出した索引と `work/canvas/Sext*.dc.html` をキャンバスの `project/` へ送ります。

## 図の約束

- 値の色は光の六色です。0 赤 `#c8372d`、1 黄 `#b98a12`、2 緑 `#2f7d5a`、3 シアン `#1b8a9a`、4 青 `#1e4f8f`、5 マゼンタ `#a8328a`。黄は白地で読めるように暗くしてあります。色だけに頼らず、どの印にも数字を添えます。
- 色は値の読み方の一例です。図でも、数（主）に色の名前（副）を添える書き方にしています。読み方だけを扱う図（図 9・10）は、題に「解釈の一例」と書きます。
- 演算の表は、行が a、列が b です。マスの数と色は結果の値で、値が決まらないマスは灰色の「—」です。太枠は、その図の説明が指しているマスです。
- 図 2 の矢印は、有利な方から不利な方へ向かいます。黒い実線が 1 歩先、灰色の実線が 2 歩先、破線（矢じり無し）が 3 歩先の補色です。
- 相性の表（図 2 の `advantage`、図 10 のすくみの案）は、青いマスが 1（a が有利）、灰色が 0（互角）、赤が −1（b が有利）です。
- 図 5 の「ある」は黒い丸、「無い」は白い丸です。図 9 の点灯は、塗った丸が点灯、白い丸が消灯で、どちらにも R・G・B の字を入れています。
- 図 11 のマスの数と色は桁の値（0〜5）です。太枠は、その例で読む桁・変わった桁・指している番号です。
- 文字は図の幅 1128 px に対して 16 px 以上です（上付き・下付きの添字を除く）。GitHub の本文の幅（約 830 px）に縮んでも約 12 px で読めます。`build.mjs` は 16 px 未満の文字があると書き出しを止めます。
- 書体は見出しが明朝（Noto Serif JP）、本文がゴシック（BIZ UDP ゴシック）、コードが等幅です。
