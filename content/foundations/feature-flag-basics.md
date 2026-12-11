---
name: フィーチャーフラグの基礎
category: Framework
subcategory: テスト・CI
masteryBadge: next
summary: コードのデプロイと、機能の有効化を切り離す仕組み。段階的なリリースやA/Bテストの基盤になる。
operationSteps:
  - label: "機能をフラグで囲む"
    note: "新しい機能を、フラグが有効なときだけ動かす"
  - label: "無効の状態でデプロイする"
    note: "コードは出すが、機能は見えない状態にする"
  - label: "一部の利用者だけ有効にする"
    note: "社内や、一部の割合の利用者で試す"
  - label: "様子を見て広げる"
    note: "問題がなければ、対象を広げる"
  - label: "不要になったフラグを消す"
    note: "公開が済んだら、フラグを、コードから取り除く"
visual:
  kind: bars
  question: デプロイ済みの新UIは、誰に見えるようになる?
  max: 100
  unit: '%'
  scaleLabel: 利用者の割合
  legend:
    - key: new
      label: 新UIが見える
      tone: green
      mark: 新
    - key: old
      label: 旧UIのまま
      tone: gray
      mark: 旧
  bars:
    - id: newui
      label: 新UIが見える利用者
      tone: green
    - id: oldui
      label: 旧UIのままの利用者
      tone: gray
  steps:
    - short: フラグで囲む
      values:
        newui: 0
        oldui: 100
      focus:
        - newui
      verdict: 新機能をフラグの分岐で囲む。まだ誰にも見えない
    - short: 無効でデプロイ
      values:
        newui: 0
        oldui: 100
      verdict: ○ コードは本番にあるが機能は見えない。デプロイと公開が分かれた
    - short: 一部だけ有効
      values:
        newui: 10
        oldui: 90
      focus:
        - newui
      callout:
        value: 10%
        label: まず一部の利用者で試す
      verdict: 社内や10%の利用者だけ有効にして様子を見る
    - short: 広げる
      values:
        newui: 50
        oldui: 50
      focus:
        - newui
      verdict: 問題がなければ対象を広げる。再デプロイなしで切り替えられる
    - short: フラグを消す
      values:
        newui: 100
        oldui: 0
      focus:
        - newui
      verdict: ○ 全員に公開したらフラグと旧分岐をコードから取り除く
  summary: デプロイと公開を切り離し、割合を上げながら段階的に出す。役目を終えたフラグは速やかに消す。
tips:
  - フラグには期限と担当を決めておき、公開完了後に消す作業までを1セットにすると残骸が溜まらない
  - 緊急停止に使うフラグは、キャッシュで反映が遅れないか事前に確かめておくとよい
  - 組み合わせ爆発を避けるため、同時に有効化するフラグの数を絞ってテストする
---

## 概要

フィーチャーフラグ(機能フラグ)は、新機能のコードを本番環境にデプロイしつつ、実際にその機能を有効にするかどうかを、コードの再デプロイなしに切り替えられるようにする仕組み。「デプロイする」ことと「機能を公開する」ことを分離できるため、リスクを抑えた段階的なリリースが可能になる。

## 基礎文法

```typescript
if (featureFlags.isEnabled("new-catalog-ui")) {
  return <NewCatalogUI />;
} else {
  return <LegacyCatalogUI />;
}
```

- フラグの状態(有効/無効)は、コードとは別の場所(設定ファイル、外部の管理サービス等)で管理されることが多く、実行時に動的に切り替えられる

## つまずきやすい点

- フィーチャーフラグの数が増えすぎると、コード内に「有効な場合」「無効な場合」の分岐が大量に散らばり、可読性が大きく低下する。役目を終えたフラグ(完全にリリースされ、無効化する予定がなくなった機能)は、速やかにコードから削除する運用規律が重要
- 一部のユーザーだけにフラグを有効にする場合、フラグが有効なユーザーと無効なユーザーで異なるコードパスを通ることになり、テストすべき組み合わせが増える。全てのフラグの組み合わせを網羅的にテストするのは非現実的なため、リスクの高い組み合わせに絞ってテストする判断が必要になる
- フラグの状態をキャッシュしすぎると、フラグを切り替えたのに反映が遅れる(古いキャッシュを見続ける)ことがある。緊急に機能を無効化したい場面(不具合発覚時)では、この反映の遅延が問題になりうる

## 実装例(コード)

```typescript
// ユーザーの一部だけに新機能を有効化する例(段階的ロールアウト)
function isEnabledForUser(userId: string, rolloutPercentage: number): boolean {
  const hash = hashUserId(userId);
  return hash % 100 < rolloutPercentage;
}
```
