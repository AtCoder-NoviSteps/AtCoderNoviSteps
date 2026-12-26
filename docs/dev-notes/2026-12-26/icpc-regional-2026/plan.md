# ICPC アジア地区 2026 をテーブルに追加する（#4550）

## 概要

#4431（PR #4481）の ICPC アジア地区 2025 と同じ作業で済む。Provider・分類（`/^ICPC(Prelim|Regional)\d*$/`）・ラベルはいずれも年に依存しないので、ロジックの変更はない。
必要なのは seed の 13 行、最新年の定数 `ICPC_REGIONAL_LATEST_YEAR`（2025→2026）、テストと fixture の更新だけ。定数を上げないとテーブルにも `/problems/difficulty` にも出ない。

本番環境には管理画面から取り込み済みで、問題番号も正しい（メンテナー確認済み）。data migration は不要で、デプロイして定数が上がれば表示される。

新しい関数・型・コンポーネントは追加しないので、シグネチャの提案はない。

## データ

| contest_id         | AOJ id             | problem_index | 先頭 / 末尾の title                            |
| ------------------ | ------------------ | ------------- | ---------------------------------------------- |
| `ICPCRegional2026` | 1479–1491（13 問） | A–M           | Climbing Logistics / Is One Round Trip Enough? |

- 生データ: `icpc_regional_2026.json`（メンテナーが貼った AOJ API の contest オブジェクト）
- 確認済み: 問題数 13（`numberOfProblems` と一致）、id の重複なし、既存 `prisma/tasks.ts` の id と衝突なし
- `problem_index` は AOJ の問題 ID の昇順に A–M を振った結果（`assignProblemIndices` と同じ規則）
- `title` と `name` はどちらも問題名そのもの（`<id>. ` の接頭辞は付けない）
- `available` が 3・4 の問題（1482–1484）がある。2025 年分にも同じ値（1469・1472・1476・1478）があり、問題なく取り込めているので扱いは変えない
- メンテナーのスプレッドシート（スクリーンショット）と照合済み: 13 問とも番号 A–M と title が一致し、AOJ にない問題もない。`LETTERS_OF_SHIFTED_CONTESTS` と NoJudge は不要

## 設計判断

- `prisma/tasks.ts` の挿入位置は ICPC アジア地区ブロックの既存の並び（年も問題も昇順）に合わせ、`ICPCRegional2025` の id 1478 の**後**、`JAGPrelim2005`（id 2006）の**前**に 1479 → 1491 の順で入れる。add-tasks skill の一般則（新しいコンテストが先、問題は降順）とは食い違うが、#4431 と同じくブロック内の一貫性を優先する
- Provider テストの最新年のケースは、追加ではなく 2025 → 2026 に付け替える（前例: #4431）。ロジックは年に依存しないので、ケースを足しても検出力は増えない
- 13 問は ICPC / JAG で最多になるが、表示の変更は不要。`buildPerContestDisplayConfig` は 6 列で折り返し（6・6・1 の 3 行）、同じ設定で 13 問の PCK 本選 2026 がすでに表示されている
- 代表ケース（`contest_type.ts` など）は 2025 を残して 2026 を追加する（#4431 の前例どおり）
- ブランチは `#4550`。1 PR・1 フェーズ

## 却下案

- **本番用の data migration**: 取り込み済みで番号も正しいので不要
- **ICPC アジア地区の AOJ fixture（`icpc_regional/contests.json`）の更新**: 2026 を参照するテストがなく、`clients.test.ts` の件数は fixture から導出されるので、足しても何も検証しない（#4431 でも見送り）
- **E2E の更新・実行**: `e2e/problems_contest_table.spec.ts` は ICPC の見出しを列挙していないので影響しない
- **クロスレビュー**: AGENTS.md の必須条件（30 ファイル以上、認証、スキーマ、共有インターフェース）に当たらない。変更は 9 ファイル程度

## フェーズ

### Phase 1: ICPC アジア地区 2026

レイヤー: seed データ（`prisma/`）と、それを表示する Provider 群の定数（`src/features/tasks/utils/contest-table/`）。既存の util / service をそのまま使い、新規の関数は作らない。

テスト（RED を確認）:

- `contest_table_provider_groups.test.ts` › `AojIcpcRegional registers one provider per year`: `providerKeys.at(0)` を `'AOJ_ICPC::2026'` にする
- `seed_problem_letters.test.ts` › `covers 152 contests and 1367 tasks` → `covers 153 contests and 1380 tasks`
- `aoj_icpc_providers.test.ts` › `AojIcpcRegionalProvider` › `year boundary behavior`: `regionalTasks2025` を `regionalTasks2026`（1479–1491、A–M、13 問で最多）に付け替える。テスト名を `latest year 2026 ... (13 problems, A–M)` に、title・abbreviationName・先頭/末尾の title を 2026 に、`toHaveLength(12)` を `13` にする
- 代表ケースの追加（年に依存しないロジックなので最初から GREEN）:
  - `contest_type.ts`: `AOJ, ICPC Regional 2026`
  - `contest_name_labels.ts`: `ICPC Regional 2026` → `ICPC アジア地区 2026`
  - `contest_name_and_task_index.ts`: `Regional2026: ['A', 'M']`、`IcpcYear` に `'2026'` を追加
  - `task_url.ts`: `{ contestId: 'ICPCRegional2026', tasks: ['1479', '1491'] }`

実装:

- `ICPC_REGIONAL_LATEST_YEAR` を 2025 → 2026
- `prisma/tasks.ts` に 13 行を追加（`icpc_regional_2026.json` からスクリプトで生成し、`grep -c "ICPCRegional2026"` で 13 件を確認する）
- 同じコミットで `icpc_regional_2026.json` を削除する

検証: `pnpm test:unit`、`pnpm format`、`pnpm lint`、`pnpm check`、`git diff --check`

### 完了後

- `plan.md` を決定・事実・残タスクに書き直す
- 残タスク: デプロイ後、本番の `/problems` と `/problems/difficulty` に ICPC アジア地区 2026 が出ることを確認する
