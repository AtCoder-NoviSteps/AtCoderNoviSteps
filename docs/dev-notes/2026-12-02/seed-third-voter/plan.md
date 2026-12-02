# ローカルで自動確定を試せる3人目の投票者

## 概要と設計

既存の seed データに一般ユーザー `vote_tester` と架空の AtCoder ハンドル `novisteps_vote_tester` を加える。既存のユーザー登録と検証済みアカウントの upsert を流用する。Alice を検証済みにする案は未認証 UI のテストで必要な前提を崩すため採用しない。外部の確認 API に依存する案はローカル環境だけで再現できないため採用しない。

## フェーズ1　seed データ

- DB 層の `prisma/users.ts` はデモアカウントの定義を担当する。`prisma/seed.ts` の `addUsers` と `addAtCoderAccounts` を再利用する。`src/test/prisma/users.test.ts` の `provides three distinct verified demo voters` で、架空ハンドル付きの3アカウントと `vote_tester` の一般ユーザー権限を確認する。`keeps Alice available for unverified flows` で既存アカウントの条件を確認する。

## フェーズ2　ブラウザテスト

- E2E 層の `e2e/grade_auto_confirmation_alert.spec.ts` は、一時的な未確定問題を用意し、実ブラウザで `admin`、`guest`、`vote_tester` が順に投票する。既存のログインヘルパーを再利用し、`loginAsVoteTester(page: Page): Promise<void>` を追加する。`confirms the median on the third vote and keeps the alert until acknowledgement` で最初の2票で未確定のまま、3票目で Q7 に確定することと、通知の確認・再読み込みを検証する。

各フェーズでユニットテストを実行し、最終確認では書式、lint、型チェック、ビルド、Playwright の対象テスト、差分の空白を確認する。
