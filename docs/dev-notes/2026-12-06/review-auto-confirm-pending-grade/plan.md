# 自動グレード確定のレビュー修正

管理画面で確定通知と一覧に異なるグレードが出る問題と、既存カウンターのずれが確定条件と中央値に影響する問題を直す。

## フェーズ1 管理画面で最新の結果を読む

- サービス層は既存の `getAllTasksWithVoteInfo` とその取得処理を再利用し、`getAllTasksWithVoteInfo(options?: { fresh?: boolean })` で管理画面から直接 DB を読む。テスト名は `bypasses cached vote info when fresh task rows are requested`。
- ルート層は既存の `getUnacknowledgedGradeAutoConfirmations` の完了後、一覧を直接 DB から読む。テスト名は `loads fresh task rows after reading pending alerts for an administrator`。通知より先に一覧を読むと両クエリ間の確定が反映されないため、公開投票一覧向けのキャッシュを維持して管理画面でのみ読み込み順を変える。

## フェーズ2 実投票から確定条件と中央値を求める

- 投票サービス層はタスクをロックして投票を書き込んだ後、PENDING なら `VoteGrade` をグレード順に集計し、既存の `computeMedianGrade` で暫定値と自動確定を判定する。確定済みなら既存のカウンター集計を使う。テスト名は `leaves the official grade pending when a legacy counter overstates two voters` と `confirms the median of three vote records despite skewed counters`。
- カウンターで判定してから実投票を照合する案は、過少計上時に確定を取りこぼすため採用しない。既存データの書き換えとインデックス追加は今回の対象外とする。
