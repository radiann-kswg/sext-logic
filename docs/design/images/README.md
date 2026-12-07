# 閲覧用の図

6 つの値の名前と、輪の演算（歩数・補色・相性）を人が読み取るための図です。作図スクリプトで HTML を組み立て、PNG に書き出しました。同じ図を Claude Design のキャンバス「リポジトリ README 図解」の頁「sext-logic」にも置いています。

- 正本ではありません。内容の正本は下の表の「対応する箇所」です。食い違ったら正本を正とし、図を直します。
- 図の中の値・表のマス・式評価の結果は、作図時に `js/sext.js` と `skills/sext-logic/scripts/sext-eval.mjs` を実行して得た値です。図に書いた文（「どの値も 2 つに有利、2 つに不利で、補色とは互角」など）は、作図スクリプトの `assert` で確かめています。確かめに失敗すると図は書き出されません。
- 図を直すときは、作図スクリプトを直して書き出し直します。この PNG を画像編集で直しません。

| 図 | ファイル | アートボード | 内容 | 対応する箇所 |
|---|---|---|---|---|
| 1 | `names.png` | SextNames | 6 つの値それぞれの、JavaScript と C# の定数（先行する六値論理 LET_K⁺ の名前・光の六色の名前）と、式評価で書ける語。同じ演算の 3 つの書き方、式評価だけの記号と日本語名 | `README.md`「6 つの値」「値の名前と予約語」、`skills/sext-logic/SKILL.md`「式を評価するとき」 |
| 2 | `ring.png` | SextRing | 6 つの値の輪。1 歩先・2 歩先に有利、3 歩先（補色）とは互角。`advantage(a, b)` の表と、`opposite(x)`・`add(x, 1)` の表 | `README.md`「演算の早見表」「輪の演算（光の六色の名前による読み方）」、`docs/OPERATIONS.md`「輪の演算」 |

書き出し: 2026-12-07。v0.1.0 に対応。

## 図の直し方

作図スクリプトは `docs/design/work/` にあります。Node.js 18 以上と Google Chrome が要ります（Chrome の場所が既定と違うときは環境変数 `CHROME` で指定します）。

```sh
node docs/design/work/build.mjs sext           # 2 枚すべて
node docs/design/work/build.mjs sext SextRing  # 1 枚だけ
```

| ファイル | 役割 |
|---|---|
| `work/sext.mjs` | 2 枚の図の定義。`js/sext.js` と式評価スクリプトを実行して値と表を作り、図の文を `assert` で確かめる |
| `work/lib.mjs` | 図の共通部品（書体、カード、矢印） |
| `work/build.mjs` | 高さを測り、PNG を 2 倍の解像度で撮って `docs/design/images/` へ写す。キャンバス用の `.dc.html` を `work/canvas/` に、撮影用の HTML を `work/out/sext/` に書く（どちらも Git には入れない） |
| `work/canvas-index.mjs` | キャンバスの索引 `project/canvas.json` に、頁「sext-logic」と 2 枚の枠（高さと名前）を書き足す |
| `work/operations.mjs` | `docs/OPERATIONS.md` を `js/sext.js` の実行結果から組み立てる（図ではなく仕様書の生成） |

キャンバスも直すときは、キャンバスの `project/canvas.json` を読み出して `node docs/design/work/canvas-index.mjs <読み出した canvas.json> <書き出し先>` に通し、書き出した索引と `work/canvas/Sext*.dc.html` をキャンバスの `project/` へ送ります。

## 図の約束

- 値の色は光の六色です。0 赤 `#c8372d`、1 黄 `#b98a12`、2 緑 `#2f7d5a`、3 シアン `#1b8a9a`、4 青 `#1e4f8f`、5 マゼンタ `#a8328a`。黄は白地で読めるように暗くしてあります。色だけに頼らず、どの印にも数字を添えます。
- 色は値の読み方の一例です。図でも、数（主）に色の名前（副）を添える書き方にしています。
- 図 2 の矢印は、有利な方から不利な方へ向かいます。黒い実線が 1 歩先、灰色の実線が 2 歩先、破線（矢じり無し）が 3 歩先の補色です。
- 図 2 の `advantage` の表は、行が a、列が b です。青いマスが 1（a が有利）、灰色が 0（互角）、赤が −1（b が有利）です。
- 文字は図の幅 1128 px に対して 13 px 以上です。
- 書体は見出しが明朝（Noto Serif JP）、本文がゴシック（BIZ UDP ゴシック）、コードが等幅です。
