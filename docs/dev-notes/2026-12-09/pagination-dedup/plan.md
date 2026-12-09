# ページネーション実装の重複解消（#4467）

## 概要

ページ分割の計算（総ページ数・範囲外ページの補正・切り出し）が3か所に重複している。
カテゴリ別の難易度表にある `paginateDifficultyTasks` を汎用化して `src/lib/utils/pagination.ts` の `paginate<T>` にし、3か所をすべてこれに置き換える。
挙動は変えない。

| 箇所                                                                                                                   | 今の実装                                                          | `PAGE_SIZE` |
| ---------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------- | ----------- |
| カテゴリ別 [DifficultyTable.svelte](../../../../src/features/tasks/components/difficulty-table/DifficultyTable.svelte) | `paginateDifficultyTasks`（純粋関数・テストあり・範囲外補正あり） | 50          |
| admin グレード [TaskGradeTable.svelte](<../../../../src/routes/(admin)/tasks/grade/_components/TaskGradeTable.svelte>) | コンポーネント内に直書き                                          | 50          |
| admin インポート [tasks/+page.svelte](<../../../../src/routes/(admin)/tasks/+page.svelte>)                             | コンポーネント内に直書き                                          | 20          |

## 設計

```typescript
// src/lib/utils/pagination.ts
type PageSlice<T> = {
  currentPage: number; // requestedPage を totalPages までに補正した値
  totalPages: number; // 空配列でも 1
  rows: T[];
};

export function paginate<T>(
  items: readonly T[],
  requestedPage: number,
  pageSize: number,
): PageSlice<T>;
```

- 置き場所は `src/lib/utils/`。`features/tasks` と `routes/(admin)` の両方から使うため。
- `PAGE_SIZE` は各呼び出し側のコンポーネントに置く。3画面で値が違うのは表示の都合なので、共通の既定値は持たない。
- 呼び出し側は `const page = $derived(paginate(filtered, currentPage, PAGE_SIZE))` とし、`PaginationNav` には `page.currentPage` を渡す。
- admin 2画面の `$effect`（絞り込み結果が変わったら `currentPage = 1`）は残す。

## 採らなかった案

- `PaginationNav` を包む共通コンポーネント: 前へ/次への文言、`visiblePages`、上下2か所への表示、`totalPages > 1` のガードの有無が画面ごとに違う。props で吸収すると、部品の方が元のコードより複雑になる。class 文字列の重複は見た目だけで、ロジックではない。
- ボタンの枠線の class 文字列の定数化: 1行の文字列のために import を増やすほどの効果がない。
- admin 2画面の `$effect` をやめ、検索入力時だけ 1 ページ目に戻す（カテゴリ別と同じ方式）: 挙動が変わるので、リファクタリングに混ぜない。下の残タスクに回す。
- `paginateDifficultyTasks` を `paginate` の薄い包みとして残す: 包むだけの関数になる。50 行での分割は e2e（[problems_tabs.spec.ts:167](../../../../e2e/problems_tabs.spec.ts)）で確かめられる。
- `requestedPage < 1` の下限補正: `PaginationNav` は 1 未満を渡さず、呼び出し側の初期値も 1 なので入れない。

## フェーズ

リスクの低い順。各フェーズで `pnpm test:unit` が通ったらコミットする。

### Phase 1: `paginate` の追加（utils）

- 既存の `paginateDifficultyTasks` のテストを汎用化して `src/lib/utils/pagination.test.ts` に先に書き、その後に実装する。呼び出し側はまだ変えない。
- テスト名:
  - `returns the rows of the requested page`
  - `returns the remaining rows on the last page`
  - `clamps the requested page to the last page when the list shrinks`
  - `returns a single empty page for an empty list`
- コミット: `refactor: add generic paginate util`

### Phase 2: カテゴリ別の置き換え（features/tasks）

- `DifficultyTable.svelte` から `paginate(group.visibleTasks, gradePages.get(group.grade) ?? 1, PAGE_SIZE)` を呼ぶ。`PAGE_SIZE = 50` はコンポーネントへ移す。
- `paginateDifficultyTasks` と、`difficulty_table.test.ts` の該当 `describe` を削除する。残る `PAGE_SIZE` や import の参照がないか確かめる。
- 確認: `pnpm test:unit`、e2e `problems_tabs.spec.ts`
- コミット: `refactor: use paginate in difficulty table`

### Phase 3: admin グレード画面の置き換え（routes）

- `TaskGradeTable.svelte` の `totalPages` と `pagedTasks` を `page` の1つの `$derived` にまとめる。`$effect` はそのまま残す。
- 確認: e2e `votes.spec.ts` の `grade management page (/tasks/grade)`。ただし、このテストはページ切り替えを確かめていない。
- コミット: `refactor: use paginate in admin task grade table`

### Phase 4: admin インポート画面の置き換え（routes）

- `tasks/+page.svelte` の `pagedContests` と `totalPages` を同じ形に置き換える。`$effect` と、ソース変更時の `currentPage = 1` は残す。
- 確認: ページ切り替えの e2e がないので、`pnpm dev` で AtCoder のコンテストを取得し、ページの切り替えと検索で 1 ページ目に戻ることを手動で確かめる。
- コミット: `refactor: use paginate in admin task import page`

## 検証とレビュー

- 引き渡し前に `pnpm format`、`pnpm lint`、`pnpm check`、`pnpm test:unit`、`git diff --check` を実行し、Phase 2・3 の e2e も通す。
- 編集するファイルは7つほどで、認証・DB・公開インターフェースの変更もないため、AGENTS.md の基準ではクロスレビューは不要。

## 残タスク（このリファクタリングの対象外）

- admin 2画面では、グレード変更（`use:enhance` 後の再読み込み）やインポート成功（1件の除去）でも、`$effect` が 1 ページ目に戻しているはず。今はコードから推測しただけなので、画面で確かめてから別 Issue にするか判断する。
