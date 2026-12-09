# PCK 本選 2026・ICPC アジア地区 2025 をテーブルに追加する（#4431）

## 概要

「既存テーブルにデータとテストを足すだけ」という認識はおおむね正しい。Provider・分類（`/^PCK(Prelim|Final)\d*$/`、`/^ICPC(Prelim|Regional)\d*$/`）・ラベルはいずれも年に依存しないので、ロジックの変更はない。
ただし、seed を足すだけでは足りない箇所が 3 つある。

1. **最新年の定数**（`contest_table_provider_groups.ts`）: テーブルの行はこの定数のループで作られるため、seed を足しても定数を上げなければ表示されない。`ICPC_REGIONAL_LATEST_YEAR` 2024→2025、`PCK_FINAL_LATEST_YEAR` 2025→2026。`/problems/difficulty` にも効く（「注意事項」を参照）
2. **PCK 本選の AOJ fixture**（`src/lib/clients/fixtures/aizu_online_judge/challenges/pck_final/contests.json`）: `seed_problem_numbers.test.ts` が fixture と seed を突き合わせるため、seed だけ足すと落ちる
3. **E2E**（`e2e/problems_contest_table.spec.ts`）: PCK 本選の見出しの年を配列で列挙している。見出しは seed の有無にかかわらず描画されるので、定数を上げると落ちる

本番環境には両コンテストとも管理画面から取り込み済みで、問題番号も正しい（PCK 1–13、ICPC A–L、スクリーンショットで確認済み）。そのため data migration は不要で、デプロイして定数が上がれば表示される。

## データ

問題番号の正はスプレッドシートと本番データ。どちらのコンテストも、AOJ の問題 ID の昇順に振る基本ルールの結果と一致するので、`LETTERS_OF_SHIFTED_CONTESTS` や NoJudge は不要。

| contest_id         | AOJ id             | problem_index | 先頭 / 末尾の title                               |
| ------------------ | ------------------ | ------------- | ------------------------------------------------- |
| `PCKFinal2026`     | 4096–4108（13 問） | 1–13          | Balance / Cultivation Plan for a Botanical Garden |
| `ICPCRegional2025` | 1467–1478（12 問） | A–L           | Tatami Renovation / Common Tangent Lines          |

- 全行の生データ: `pck_final_2026.json`、`icpc_regional_2025.json`（このディレクトリ。AOJ API の contest オブジェクトをそのまま保存）
- 確認済み: 問題数、id の重複なし（コンテスト内・既存 `prisma/tasks.ts` の両方）、title がスプレッドシートと一致
- `title` と `name` はどちらも問題名そのもの（`<id>. ` の接頭辞は付けない）

## 設計判断

- `prisma/tasks.ts` の挿入位置は各ブロックの既存の並びに合わせる。skill の一般則（新しいコンテストが先、問題は降順）とは ICPC で食い違うが、ブロック内の一貫性を優先する
  - PCK 本選のブロックは新しい年が先で、問題は降順 → `PCKFinal2025` の id 4083 の**前**に 4108 → 4096 の順で入れる
  - ICPC アジア地区のブロックは 1998 → 2024 の昇順で、問題も A → L の順 → `ICPCRegional2024` の id 1466 の**後**（`JAGPrelim2005` の前）に 1467 → 1478 の順で入れる
- Provider テストの「最新年」のケースは、追加ではなく付け替える（前例: `2435bfc3` の ICPC 国内予選 2026）。ロジックは年に依存しないので、ケースを足しても検出力は増えない
- `src/lib/contests/fixtures/` と `task_url.ts` の代表ケースは add-tasks skill のチェックリストに従って追加する。年に依存しないロジックなので最初から GREEN になる
- ブランチは `#4431`（リポジトリの慣例）。1 PR、コミットはコンテストごとに分ける

## 却下案

- **本番用の data migration**: 取り込み済みで番号も一致しているので不要
- **ICPC アジア地区の AOJ fixture の更新**: 2025 を参照するテストがなく、`clients.test.ts` の件数は fixture から導出されるので、足しても何も検証しない（skill でも fixture 更新の対象は PCK だけ）
- **`seed_problem_numbers.test.ts` に PCK 本選 2026 の個別アサーションを追加**: fixture との全件突き合わせで既にカバーされている

## 注意事項（計画外）

調査中に分かった、この issue の範囲外の挙動。

- 表示範囲がテーブルの構成（`contestTableProviderGroups` の Provider）で決まるのは `/problems` と `/problems/difficulty` だけ。`/problems/difficulty` はテーブルの構成を流用しているので、テーブルに行がない年やコンテストの問題は、DB にあってもグレード別一覧に出ない（`buildDifficultyGroups` が各 Provider の `filter` で拾うため）
- この挙動は PR #4444 で 2 つのコミットが重なって生じた副作用で、commit message にも dev-note にも書かれていない。`fbf0aded` で絞り込みを ContestType から Provider に切り替え、`e65cd07d` で性能対策として ALL を削除した。ALL があった間は、範囲外の問題も ALL から見えていた
- 同じ理屈で、どの Provider にも属さない ContestType（`APG4B`、`AOJ_COURSES`、`AOJ_UNIVERSITY`）は `/problems/difficulty` に一切出ない。意図どおりかは仕様の判断で未確認。必要なら別 issue にする
- workbooks は影響を受けない。登録された task_id で問題を直接引き、出典ラベル（`addContestNameToTaskIndex`）とリンク（`getTaskUrl`）も `contest_id` から決まるため、DB に問題があれば表示される
- 本番で両コンテストが `/problems/difficulty` に出ないのはキャッシュのせいではない。問題一覧はメモリに最大 1 時間キャッシュされるが、取り込み時の `createTask` が破棄するうえ、`/votes` の検索一覧には既に出ている

## フェーズ

リスクの低い ICPC（触るファイルが少なく、E2E も fixture もない）から先に進める。

### Phase 1: ICPC アジア地区 2025

テスト（RED を確認）:

- `contest_table_provider_groups.test.ts` › `AojIcpcRegional registers one provider per year`: `providerKeys.at(0)` を `'AOJ_ICPC::2025'` にする
- `seed_problem_letters.test.ts` › `covers 151 contests and 1355 tasks` → `covers 152 contests and 1367 tasks`
- `aoj_icpc_providers.test.ts` › `AojIcpcRegionalProvider` › `year boundary behavior`: `regionalTasks2024` を `regionalTasks2025`（1467–1478、A–L）に付け替え、テスト名・title・abbreviationName・先頭/末尾の title を 2025 に合わせる
- 代表ケースの追加: `contest_type.ts`（`AOJ, ICPC Regional 2025`）、`contest_name_labels.ts`（`ICPC アジア地区 2025`）、`contest_name_and_task_index.ts`（`Regional2025: ['A', 'L']`、`IcpcYear` に `'2025'` を追加）、`task_url.ts`（`['1467', '1478']`）

実装:

- `ICPC_REGIONAL_LATEST_YEAR` を 2024 → 2025
- `prisma/tasks.ts` に 12 行を追加（スクリプトで生成し、`grep -c` で件数を確認する）

### Phase 2: PCK 本選 2026

テスト（RED を確認）:

- `contest_table_provider_groups.test.ts` › `registers separate PCK preliminary and final groups in descending year order`: `finalKeys.at(0)` を `'AOJ_PCK::Final2026'` にする
- `pck_final/contests.json` に `pck_final_2026.json` の contest を追加し、`seed_problem_numbers.test.ts` の `final` の期待値を 23 → 24 コンテスト、318 → 331 問にする
- `aoj_pck_providers.test.ts` › `labels the %i %s table`: 最新年の行 `[2025, 'Final', ...]` を `[2026, 'Final', 'PCK 2026 本選', 'PCKFinal2026', 'pckFinal2026']` に付け替える
- 代表ケースの追加: `contest_type.ts`、`contest_name_labels.ts`（`パソコン甲子園 本選 2026`）、`contest_name_and_task_index.ts`（`Final2026: ['1', '13']`）、`task_url.ts`（`['4096', '4108']`）
- `e2e/problems_contest_table.spec.ts`: final の `years` の先頭に 2026 を追加する

実装:

- `PCK_FINAL_LATEST_YEAR` を 2025 → 2026
- `prisma/tasks.ts` に 13 行を追加
- 生データの JSON 2 つは seed を入れるコミットで削除する

### Phase 3: 検証と仕上げ

- `pnpm test:unit`、`pnpm format`、`pnpm lint`、`pnpm check`、`git diff --check`
- E2E: `pnpm build` の後に `preview --bypass-lock`（4173）で `e2e/problems_contest_table.spec.ts` を実行する
- 任意: `pnpm db:seed` の後、`/problems` の「ICPC アジア地区」「PCK 本選」で最上段に 2025 / 2026 が A–L / 1–13 で並ぶのを目視確認する。`/problems/difficulty` で同じグループを選び、両コンテストの問題が出ることも確認する
- クロスレビューは不要（スキーマ・認証の変更なし、手で編集するファイルは 12 程度）
- 完了後、この plan.md を判断事項と残タスクだけに書き直す
