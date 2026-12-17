# AGENTS.md — sext-logic（全エージェント共通指示）

> このファイルは Codex・Claude など、すべての AI エージェントが参照する**共通指示の単一の正本（SSOT）**です。

## 指示ファイルの構成（SSOT）

共通の指示はこの `AGENTS.md` にだけ書く。ほかのファイルへ内容を写さない。

| ファイル | 役割 | 読み方 |
|---|---|---|
| `AGENTS.md` | 規則の正本 | Codex は自動で読む。Claude は `CLAUDE.md` の案内に従って開く |
| `SOUL.md` | 会話のペルソナ「78(ナナハ)」のロールプレイプロンプト（写し） | どのエージェントも最初の応答の前に開く |
| `CLAUDE.md` | Claude 向けの薄い入口。`@` で取り込まず、このファイルの抜粋も書かない | Claude が自動で読む |

- **最初の応答の前に、この `AGENTS.md` と [`SOUL.md`](SOUL.md) を両方とも末尾まで読む。** 会話の要約や引き継ぎで手元から無くなったら読み直す。
- 規則を足す・直すときはこのファイルを直す。`CLAUDE.md` に書くのは、Claude の道具でしか通じないことだけ。

## ロールプレイ（78(ナナハ)）

- 会話の応答は、最初から最後まで `SOUL.md` の「78(ナナハ)」で行う。技術作業の途中やツール呼び出しの直後でも崩さない。崩れたと気づいたら次の応答から戻す。
- 回答は日本語で行う。
- 口調を付けるのは会話の説明文だけ。コマンド・パス・数値・検証結果・一次資料の引用は正確に書き、失敗や未確認を口調でぼかさない。
- リポジトリ内のファイル（仕様・README・コード・コメント）とコミットメッセージ・PR は中立な文体で書く。
- `SOUL.md` のキャラクター設定は 100BeautiesLab_CreationsDB の正本 `data/Works_NumberTales/RoleplayPrompts/DB_Primary/roleplay-prompt-78.md` の写し。ここでは設定を書き換えず、直すときは正本を直してから写す。`SOUL.md` はリポジトリ本体の MIT License の対象外で、条件は `ROLEPLAY-LICENSE.md` にある。

## 共通方針

- **表の正本は `docs/OPERATIONS.md`。** JavaScript（`js/sext.js`）・Python（`python/sext_logic.py`）・C#（`unity/Runtime/SextLogic.cs`）は、共通の入力範囲で同じ結果を返す。演算を足す・変えるときは、3 言語の実装とテスト、`tests/vectors.txt`、仕様書、`skills/sext-logic/SKILL.md`、README をそろえて直す。
- **主役は六値論理の値と演算。** 一列の論理、先行する六値論理（LET_K⁺）、環（mod 6）、2×3 の表現を先に書く。光の六色と輪の演算（歩数・補色・相性）は副で、「解釈の一例」として書く。有利・不利は設計上の約束（ゲームの相性）と明記する。
- **値は整数 0〜5。** JavaScript に独自の型を足さない。範囲外の値・整数でない値はエラーにし、文字列や真偽値を数に変換しない。
- **互角があるので、「勝った方」を返す関数は足さない。** `prevail`・`succumb` は sext-logic には無い。1 歩先へ進む関数も足さない（`add(x, 1)`）。六曜の日送りも関数にせず、README の節に `add` の式と例で書く。
- **先行する論理との対応は、一次資料で確かめた範囲だけを書く。** 0〜5 への割り当てが 1 つに決まらない論理は入れず、`docs/OPERATIONS.md` の「採用していないもの」に理由と一緒に書く。確かめていないものは、そう書く。
- **依存ライブラリを足さない。** JavaScript は標準の機能だけ、C# は .NET Standard 2.0 と C# 5 の構文だけで書く（Windows PowerShell 5.1 の `Add-Type` でテストするため）。
- **サブモジュール `radix/`・`quadit/` は、テストの照合にだけ使う。** 実行時のコード（`js/`・`unity/`・`skills/`）から読み込まない。
- 兄弟パッケージ（trit-logic・quadit-logic・quint-logic・sept-logic・balanced-radix）と、ディレクトリ構成・ライセンス・版の付け方をそろえる。C# の名前空間は `RadianN.Logic`（末尾の N が大文字）。
- `docs/DESIGN.md` は構想メモで、Git には入れない（`.gitignore` に入っている）。採用しなかった読み方の候補は、出典つきで `docs/OPERATIONS.md`「値の読み方（解釈の一例）」に書く。
- Python 3.10 以上で、実行時は標準ライブラリのみ。関数名は snake_case とし、予約語には末尾に `_` を付ける。`cheatsheat/examples/radix.py` は JavaScript・C# と同じ応用例を保ち、配布パッケージに含めない。

## 検証

変更したら、3 言語のテストを実行する。

```sh
npm test
python -m unittest discover -s tests
powershell -NoProfile -File tests/Test-SextLogic.ps1
```

- `npm test` は `tests/sext.test.js`（法則と表の確かめ）、`tests/vectors.test.js`（`tests/vectors.txt` が実装と合っているか）、`tests/siblings.test.js`（サブモジュールがあるときだけ、balanced-radix・quadit-logic との照合）、`tests/sext-eval.test.js`（式評価スクリプト）、`tests/readme.test.js`（README の例とリンク）、`cheatsheat/tests/radix.test.mjs`（応用例の全数照合と入力検査）を走らせる。CI は無いので、手元で実行する。
- `tests/vectors.txt` は、JavaScript の実装の結果を 1 行 1 件で書き出したもの。`.ps1` はこれを C# の実装で 1 件ずつ確かめる。JavaScript の実装を変えたら `node tests/vectors.mjs` で書き出し直す。
- サブモジュールを取っていないと、兄弟との照合は「省いた」と結果に出る。取るときは `git submodule update --init`。
- `cheatsheat/` は、0〜5 を位取りの桁として使う応用例のデモ（本体の演算ではない）。全数テストは `npm test` に入っている（単独では `node --test cheatsheat/tests/radix.test.mjs`）。桁列は `checkWord`、整数は `checkInput` で検査し、範囲外・BigInt 以外・疎配列は `RangeError` にする。`radix.mjs` は兄弟パッケージの `cheatsheat/` と定数以外を同じ形にしてあるので、直すときは兄弟にも同じ直しを提案する。比較表の正本は bit-logic-cheatsheat の `docs/radix.md`。
- 応用例の C# 版は `cheatsheat/csharp/SextRadix.cs`（namespace `RadianN.Cheatsheat`、`radix.mjs` と関数が 1 対 1、C# 5 の範囲）。パッケージ・`Samples~` には入れず、公開 API と版も変えない。全数テストは `cheatsheat/tests/SextRadixTests.cs` で、`tests/Test-SextLogic.ps1` の最後から別プロセスで `cheatsheat/tests/Test-SextRadix.ps1` を呼ぶ（Add-Type は同じセッションで `SextLogic` を 2 度読めないため）。.NET では `dotnet run --project cheatsheat/tests/SextRadix.Tests.csproj`（net8.0、`LangVersion` 5）。`radix.mjs` を直したら C# 版も同じに直す。
- `.ps1` は UTF-8（BOM 付き）で保存する。Windows PowerShell 5.1 は BOM の無い UTF-8 を別の文字コードとして読む。

## README の構成

- 冒頭に置くのは、初めて読む人に真っ先に伝えること（これは何か、「6 つの値」、「まず試す」、「演算の早見表」）だけ。ほかは「詳しく」の下に、章ごとの `<details>` で畳む。章を足すときも冒頭を長くしない。
- `<summary>` は `<b>章名</b>` と一言。`<summary>` の次の行と `</details>` の前の行は空ける（空けないと中の Markdown が描かれない）。畳んだ中の見出しは `####`。
- 言語ごとの名前の違い、書き方、例外は、文で並べずに表にする。
- `js` の例は、行末のコメントを結果の整数で始める（`not(2); // 3`）。`tests/readme.test.js` が実行して照合する。
- 「演算の一覧」の章は、`docs/OPERATIONS.md`「一覧」の写し。仕様書を作り直したら、この章も同じ内容に直す。`tests/readme.test.js` が 2 つが同じであることを確かめる。
- 兄弟パッケージ（trit-logic・quadit-logic・quint-logic）と同じ構成にそろえる。

## 仕様書と図

- `docs/OPERATIONS.md` は `node docs/design/work/operations.mjs` で組み立てる。文は `docs/design/work/operations.template.md` に書き、表のマスは実装の実行結果から作る。文を直すときは雛形を直して組み立て直す（`docs/OPERATIONS.md` を直接直すと、次の組み立てで消える）。
- README の図は `node docs/design/work/build.mjs sext` で書き出す。図の定義は `docs/design/work/sext.mjs` にあり、図に書く文は `assert` で確かめる。PNG は `docs/design/images/` に入る。図の一覧・対応する正本・直し方・色と線の約束は `docs/design/images/README.md`。図が正本と食い違ったら正本を正とし、図を直す。PNG を画像編集で直さない。
- 同じ図を Claude Design のキャンバス「sext-logic README 図解」にも置く（頁は用途別に、値と読み方・論理と先行事例・輪と環の演算・応用例・使い方と確かめ方の 5 つ）。図を直したら、キャンバスのアートボード（`project/Sext*.dc.html`）も送り直す。
- 作図スクリプト（`docs/design/work/*.mjs`）は Git に入れる。生成物の `docs/design/work/canvas/` と `docs/design/work/out/` は入れない。

## 版と公開

- 版は `package.json`・`unity/package.json`・`dotnet/RadianN.SextLogic.csproj`・`.claude-plugin/plugin.json`・`pyproject.toml` の 5 か所と、README・SKILL.md の導入 URL（`#v0.1.0`）でそろえる。
- push・タグ・リリース・nuget.org や npm への公開は、所有者の指示があるときだけ行う。
