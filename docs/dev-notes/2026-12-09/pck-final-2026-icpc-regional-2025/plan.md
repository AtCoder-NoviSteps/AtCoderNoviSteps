# PCK 本選 2026・ICPC アジア地区 2025 をテーブルに追加する（#4431）

## 決定

- seed を足すだけでは表示されないので、最新年の定数も上げた（`ICPC_REGIONAL_LATEST_YEAR` 2024→2025、`PCK_FINAL_LATEST_YEAR` 2025→2026）。`/problems` のテーブルの行も `/problems/difficulty` の絞り込みも、この定数で作られる Provider で決まる
- 本番用の data migration はしない。両コンテストとも管理画面から取り込み済みで、問題番号もスプレッドシートと一致していた
- `prisma/tasks.ts` の行は、各ブロックの既存の並びに合わせて入れた（PCK 本選は新しい年が先で問題は降順、ICPC アジア地区は年も問題も昇順）。ICPC では skill の一般則（新しいコンテストが先）と食い違うが、ブロック内の一貫性を優先した
- Provider テストの最新年のケースは、追加ではなく付け替えた。ロジックは年に依存しないので、ケースを足しても検出力は増えない
- 却下: ICPC アジア地区の AOJ fixture の更新（2025 を参照するテストがない）、PCK 本選 2026 の個別アサーション（fixture との全件突き合わせで足りる）

## データ

| contest_id         | AOJ id             | problem_index |
| ------------------ | ------------------ | ------------- |
| `PCKFinal2026`     | 4096–4108（13 問） | 1–13          |
| `ICPCRegional2025` | 1467–1478（12 問） | A–L           |

- 問題番号はスプレッドシートと本番データを正とした。どちらも AOJ の問題 ID の昇順に振る基本ルールの結果と一致したので、`LETTERS_OF_SHIFTED_CONTESTS` や NoJudge は不要だった
- 行の元データは、メンテナーが貼った AOJ API の contest オブジェクト。PCK 本選 2026 の分は `pck_final/contests.json` の fixture に残っている

## 検証

- 両フェーズで RED（seed の件数と最新年の provider key の 2 件ずつ）を確認してから GREEN にした
- `pnpm test:unit`（3182 件）、`pnpm format`、`pnpm lint`、`pnpm check`、`git diff --check` が通過
- E2E: `pnpm build` と `preview --bypass-lock` で `e2e/problems_contest_table.spec.ts` の 4 件が通過
- 未確認: ローカル DB への `pnpm db:seed` と画面での目視確認（ローカル DB は依頼なしに再 seed しないため）
- Codex のクロスレビュー: Critical / Major はなく、25 行の id・`contest_id`・`problem_index`・title と挿入位置は独立に照合済み。Minor 3 件はメンテナーの判断で見送った
  - ICPC / JAG の seed ブロックは古い年が先で、add-tasks skill の一般則（新しい年が先）と食い違う（skill への例外の追記は見送り）
  - ICPC の seed テストは AOJ id と title を元データと照合しない（全年度に関わり、この issue の範囲外）
  - E2E は見出しだけを確認する（spec は seed に依存しない作りで、問題の拾い上げは単体テストが担う）

## 注意事項（計画外）

- 表示範囲が Provider で決まるのは `/problems` と `/problems/difficulty` だけ。`/problems/difficulty` はテーブルの構成を流用しているので、テーブルに行がない年やコンテストの問題は、DB にあってもグレード別一覧に出ない
- この挙動は PR #4444 の 2 つのコミットが重なった副作用で、どこにも書かれていない。`fbf0aded` で絞り込みを ContestType から Provider に切り替え、`e65cd07d` で性能対策として ALL を削除した
- 同じ理屈で、どの Provider にも属さない ContestType（`APG4B`、`AOJ_COURSES`、`AOJ_UNIVERSITY`）は `/problems/difficulty` に一切出ない。意図どおりかは未確認
- workbooks は影響を受けない。task_id で問題を直接引き、出典ラベルとリンクも `contest_id` から決まる
- 本番で両コンテストが `/problems/difficulty` に出なかったのはキャッシュのせいではない（取り込み時に `createTask` がキャッシュを破棄し、`/votes` の検索一覧には出ていた）

## 残タスク

- デプロイ後、本番の `/problems` と `/problems/difficulty` で両コンテストが出ることを確認する
- Provider に属さない ContestType を `/problems/difficulty` でどう扱うか決める（必要なら別 issue）
