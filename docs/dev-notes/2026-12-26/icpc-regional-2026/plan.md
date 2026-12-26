# ICPC アジア地区 2026 をテーブルに追加する（#4550）

## 決定

- #4431（PR #4481）の ICPC アジア地区 2025 と同じ作業にした。Provider・分類・ラベルは年に依存しないので、ロジックは変えず、seed の 13 行と `ICPC_REGIONAL_LATEST_YEAR`（2025→2026）、テスト・fixture だけを更新した
- 本番用の data migration はしない。管理画面から取り込み済みで、問題番号も正しいことをメンテナーが確認した
- `prisma/tasks.ts` の行は ICPC アジア地区ブロックの既存の並び（年も問題も昇順）に合わせ、`ICPCRegional2025` の直後に入れた。add-tasks skill の一般則（新しいコンテストが先）とは食い違うが、#4431 と同じくブロック内の一貫性を優先した
- Provider テストの最新年のケースは、追加ではなく 2025 → 2026 に付け替えた。代表ケース（`contest_type.ts` など）は 2025 を残して 2026 を足した
- 13 問は ICPC / JAG で最多だが、表示の変更はしない。6 列で折り返す既存の設定で収まり、同じ設定で 13 問の PCK 本選 2026 がすでに表示されている
- 却下: ICPC アジア地区の AOJ fixture の更新（2026 を参照するテストがない）、E2E の更新（spec が ICPC の見出しを列挙していない）、クロスレビュー（AGENTS.md の必須条件に当たらない）

## データ

| contest_id         | AOJ id             | problem_index | 先頭 / 末尾の title                            |
| ------------------ | ------------------ | ------------- | ---------------------------------------------- |
| `ICPCRegional2026` | 1479–1491（13 問） | A–M           | Climbing Logistics / Is One Round Trip Enough? |

- 行の元データは、メンテナーが貼った AOJ API の contest オブジェクト（スクリプトで seed とテストデータを生成した後に削除）
- 問題番号は AOJ の問題 ID の昇順で振った結果で、メンテナーのスプレッドシート（スクリーンショット）と 13 問とも番号・title が一致した。AOJ にない問題もないので、`LETTERS_OF_SHIFTED_CONTESTS` と NoJudge は不要だった
- `available` が 3・4 の問題（1482–1484）があるが、2025 年分にも同じ値があり、問題なく取り込めているので扱いは変えていない

## 検証

- RED（seed の件数と最新年の provider key の 2 件）を確認してから GREEN にした
- `pnpm test:unit`（3189 件）、`pnpm format`、`pnpm lint`、`pnpm check`、`git diff --check` が通過
- 未確認: ローカル DB への `pnpm db:seed` と画面での目視確認（ローカル DB は依頼なしに再 seed しないため）

## 残タスク

- デプロイ後、本番の `/problems` と `/problems/difficulty` に ICPC アジア地区 2026 が出ることを確認する
