# グレード表示切替のレビュー修正

## 概要

投票直後に取得したグレードを、一覧表のコンテスト種別やタブを切り替えても表示する。別のサーバーで確定した票は、一覧表の次回読み込みで反映する。

## 段階

1. Svelte の表示層では、`VotableGrade` に `onVoteGradeChange?: (taskId: string, grade: TaskGrade | null) => void` を追加する。一覧表は既存の `SvelteMap` を再利用し、`data.voteResults` ごとに更新結果を保持する。問題集ではセル自身の更新を使う。共有ストアはページを越えて古い集計を持ち越すため採用しない。Playwright の `keeps voting available after switching grade source on /problems` で、投票後にコンテスト種別とタブを切り替えてからグレードを確認する。
2. 投票サービスは、問題集と表示用 API が使う既存の集計処理で、一覧表の読み込みごとに DB を参照する。プロセス内キャッシュの無効化では別インスタンスに反映できないため、該当キャッシュを削除する。投票詳細一覧のキャッシュと、票のカウンターがない場合の保存済み統計を保つ。`returns the first vote on the next load without local invalidation` で、前回に票が取得できなかったサーバーでも次の読み込みで初票を表示することを確認する。
