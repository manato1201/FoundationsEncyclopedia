---
name: E2Eテストの基礎
category: Framework
subcategory: テスト・CI
masteryBadge: review
summary: 実際のブラウザを操作して、ユーザーの一連の操作フローが最初から最後まで正しく動くかを検証するテスト手法。
operationSteps:
  - label: 実際のブラウザを起動する
    note: テストフレームワークがヘッドレスブラウザ等を自動操作する
  - label: ページを開き操作を再現する
    note: クリックや入力など、ユーザーが行う一連の操作を自動化されたスクリプトで再現する
  - label: 画面の状態を検証する
    note: 期待した要素が表示されているか、テキストが正しいかを確認する
  - label: 結果をレポートする
    note: 成功・失敗をCIパイプラインに報告する
visual:
  kind: sequence
  question: 検索して詳細ページを開く流れは、どう確かめる?
  legend:
    - key: op
      label: ブラウザ操作
      tone: blue
      mark: 操
    - key: check
      label: 画面の検証
      tone: green
      mark: ○
    - key: report
      label: CIへ報告
      tone: amber
      mark: 報
  actors:
    - id: test
      label: テスト
      note: Playwright等
    - id: browser
      label: ブラウザ
      note: 実物・ヘッドレス
    - id: app
      label: アプリ
    - id: ci
      label: CI
  messages:
    - id: launch
      from: test
      to: browser
      label: ブラウザを起動
      key: op
    - id: goto
      from: browser
      to: app
      label: トップページを開く
      key: op
    - id: search
      from: browser
      to: app
      label: 「Docker」と入力し検索
      key: op
    - id: click
      from: browser
      to: app
      label: 「Dockerの基礎」をクリック
      key: op
    - id: expect
      from: test
      to: browser
      label: h1が「Dockerの基礎」か検証
      key: check
    - id: report
      from: test
      to: ci
      label: 成功/失敗を報告
      key: report
  steps:
    - short: ブラウザ起動
      send:
        - launch
      verdict: 関数単体ではなく、実際のブラウザを自動操作する
    - short: 操作を再現
      send:
        - goto
        - search
        - click
      verdict: ログイン→検索→購入のような利用者の操作をスクリプトで再現する
    - short: 画面を検証
      send:
        - expect
      state:
        browser: check
      verdict: ○ 期待した要素とテキストが表示されているか確かめる
    - short: レポート
      send:
        - report
      verdict: △ 結果をCIへ報告。実行は重いので全コミットではなく要所に絞る
  summary: 実ブラウザで利用者の流れを通しで確かめる。網羅性は高いが遅く、失敗原因の特定も難しいので単体・結合と組み合わせる。
tips:
  - 要素が出るまで待つ仕組みを使い、固定のsleepで待たないとflakyになりにくい
  - E2Eは全コミットではなくマージ前など要所に絞り、普段は速いテストで回すとよい
  - 失敗時はスクリーンショットを残す設定にすると、原因特定の手間が大きく減る
---

## 概要

E2E(End-to-End)テストは、[単体テストのAAAパターン](/foundations/unit-test-aaa-pattern)のように関数単体を検証するのではなく、実際のブラウザを自動操作して、ユーザーが行う一連の操作(ログイン→検索→購入等)が最初から最後まで正しく動作するかを検証するテスト手法。実際のユーザー体験に最も近い形で問題を検出できる。

## 基礎文法

```typescript
// Playwrightを使ったE2Eテストの例
test("カタログから検索してエントリ詳細に遷移できる", async ({ page }) => {
  await page.goto("/");
  await page.fill('input[name="q"]', "Docker");
  await page.click("text=Dockerの基礎");
  await expect(page.locator("h1")).toContainText("Dockerの基礎");
});
```

## つまずきやすい点

- E2Eテストは実際のブラウザを起動して操作するため、単体テストと比べて実行時間が大幅に長くなる。[CIパイプラインの基本ステージ](/foundations/ci-pipeline-basics)に組み込む際は、全てのコミットで毎回実行するのではなく、重要なタイミング(マージ前等)に限定するといった運用が現実的になることが多い
- 非同期な画面更新(データの読み込み完了を待つ等)を考慮せずにテストを書くと、「たまに失敗する」不安定なテスト(flakyテスト)になりやすい。要素が実際に表示されるまで待機する仕組みを正しく使う必要がある
- E2Eテストはユーザー視点の網羅性は高いが、「なぜ失敗したか」の原因特定が単体テストより難しいことが多い。単体テスト・結合テスト・E2Eテストをバランスよく組み合わせる「テストピラミッド」という考え方がよく参照される

## 実装例(コード)

```typescript
// 非同期な要素の出現を待ってから操作する例
await page.waitForSelector("text=読み込み中", { state: "hidden" });
await page.click("button:has-text('送信')");
```
