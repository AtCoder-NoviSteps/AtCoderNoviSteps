# oxfmt 0.85.0 への更新

## 判断

[#4535](https://github.com/AtCoder-NoviSteps/AtCoderNoviSteps/pull/4535) の CI で検出された整形差分は、[oxfmt 0.84.0](https://github.com/oxc-project/oxc/releases/tag/oxfmt_v0.84.0) で Svelte の整形がネイティブ実装に変わったことによる。既存の設定で再整形できたため、対象の除外や設定の緩和は採用しなかった。

## 検証結果

CI ログの 13 件に対し、手元では 12 件だった。投票一覧の `src/routes/votes/+page.svelte` はコミット `029d5c7a` で削除済み。ロックファイルの差分は oxfmt とそのプラットフォーム別バイナリに限られた。

整形前後の 12 ファイルを Svelte 5.61.1 でコンパイルし、クライアントとサーバーの生成 JavaScript を比較した。差分は `UserProfile.svelte` のクライアント側で `class` 属性の先頭空白が消えた箇所のみ。クラス名は同じだった。

`pnpm lint`、`pnpm check`（エラー・警告ともに 0 件）、`pnpm test:unit --run`（121 ファイル、3,195 件）、`pnpm build`、`git diff --check` が成功した。ブラウザでの動作確認は未実施。今回の更新に残る作業はない。
