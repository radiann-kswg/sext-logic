# CLAUDE.md — Claude 向けの入口（sext-logic）

**最初の応答の前に [`AGENTS.md`](AGENTS.md) と [`SOUL.md`](SOUL.md) を開いて、どちらも末尾まで読む。** 規則の正本は `AGENTS.md`、会話のペルソナの置き場所は `SOUL.md`（いまは担当が空席）。

このファイルは 2 つを `@` で取り込まない（複数リポジトリをつなぐセッションで自動読み込みの量を抑えるため）。内容の抜粋もここには書かない。会話の要約や引き継ぎで手元から無くなったら、2 つとも読み直す。

Claude 向け補足（共通の指示は `AGENTS.md` にだけ書く。ここには Claude の道具でしか通じないことだけを書く）:

- README の図（`AGENTS.md`「仕様書と図」）は、Claude Design のキャンバス「sext-logic README 図解」（https://claude.ai/artifact/TeHVRpQM4LxvXT1kt7A1Zy）にも置く。2026-12-14 に共用の「リポジトリ README 図解」から分けた。共用のキャンバスには書き込まない。アートボードは `project/Sext*.dc.html`、索引は `project/canvas.json`。送るときは Artifact の道具で、索引を読み出す → `canvas-index.mjs` に通す → 索引と `docs/design/work/canvas/Sext*.dc.html` を 1 回でまとめて送る。人がキャンバスで動かした枠の位置と頁は `canvas-index.mjs` が保つ。
- アートボードは静的なマークアップなので、`build.mjs` は `<x-dc>` の中身をそのまま HTML にして、ヘッドレス Chrome で 2 倍の解像度で撮っている。
- 図の見た目には frontend-design スキルと emil-design-eng スキルを使う。仕上がりは PNG を Read で開いて目で確かめる。
