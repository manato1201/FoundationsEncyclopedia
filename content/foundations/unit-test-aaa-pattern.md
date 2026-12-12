---
name: 単体テストのAAAパターン
category: Framework
subcategory: テスト・CI
masteryBadge: review
summary: Arrange(準備)/Act(実行)/Assert(検証)の3段構成でテストを書くと、意図が読み取りやすくなる。
operationSteps:
  - label: "Arrange: 準備する"
    note: "テストに必要な、データや対象を用意する"
  - label: "Act: 実行する"
    note: "確かめたい処理を、実行する"
  - label: "Assert: 検証する"
    note: "結果が、期待どおりかを確かめる"
  - label: "1つのテストで1つの目的にする"
    note: "確認する内容を絞って、失敗の原因を分かりやすくする"
  - label: "名前で意図を伝える"
    note: "テストの名前に、何を確かめるかを書く"
visual:
  kind: trace
  question: 準備・実行・検証の3段は、どこで分かれる?
  language: typescript
  code: |-
    test("matchesSearchQueryは複数語をAND条件で判定する", () => {
      // Arrange: 準備
      const entry = { name: "LINQの基礎", category: "プログラミング言語", subcategory: "C#" };

      // Act: 実行
      const result = matchesSearchQuery(entry, "C# LINQ");

      // Assert: 検証
      expect(result).toBe(true);
    });
  vars:
    - id: entry
      label: entry
    - id: result
      label: result
  panes:
    - vars
    - output
  steps:
    - short: Arrange
      line: 3
      set:
        entry: '{ name: "LINQの基礎", ... }'
      verdict: テスト対象と入力を準備する。肥大化したら共通化を検討する
    - short: Act
      line: 6
      set:
        result: 'true'
      verdict: 確かめたい処理を1回だけ実行する
    - short: Assert
      line: 9
      output: 'PASS: result === true'
      verdict: ○ 結果が期待どおりか検証する。準備・実行・検証が一目で分かれる
    - short: 1目的に絞る
      line: 6
      verdict: ActとAssertの組を詰め込まない。1テスト1振る舞いが基本
    - short: 名前で意図
      line: 1
      verdict: ○ テスト名に検証したい振る舞いを書くと、失敗時に意図がすぐ読める
  summary: Arrange(準備)→Act(実行)→Assert(検証)の3段に分け、1テスト1目的と意図の分かる名前で読みやすくする。
tips:
  - Arrangeが重複し始めたら、beforeEachやデータ生成ヘルパーへ切り出すと見通しが保てる
  - 失敗したときに名前だけで何が壊れたか分かるよう、振る舞いをテスト名に書くとよい
  - Actが複数行に膨らんだら、テストを分ける合図として見直す
---

## 概要

AAAパターンは、単体テストのコードを「準備(Arrange)」「実行(Act)」「検証(Assert)」の3段階に分けて書くという慣習。テストの構造が統一されることで、テストが何を確認しているのかを素早く読み取れるようになる。

## 基礎文法

```typescript
test("matchesSearchQueryは複数語をAND条件で判定する", () => {
  // Arrange: テスト対象と入力を準備する
  const entry = {
    name: "LINQの基礎",
    category: "プログラミング言語",
    subcategory: "C#",
    summary: "コレクション操作を宣言的に記述する",
  };

  // Act: テスト対象の関数を実行する
  const result = matchesSearchQuery(entry, "C# LINQ");

  // Assert: 結果を検証する
  expect(result).toBe(true);
});
```

## つまずきやすい点

- 1つのテストケースの中に複数の「実行(Act)」と「検証(Assert)」の組を詰め込むと、どの検証がどの実行に対応しているのか読みにくくなる。1テスト1振る舞いを検証するのが基本
- Arrangeの部分が肥大化してテスト間で重複しやすい。共通のセットアップは`beforeEach`のようなフックに切り出すか、テストデータ生成用のヘルパー関数にまとめる
- 「準備・実行・検証」という構造だけを形式的になぞり、実際には何を保証したいテストなのかが曖昧なまま書いてしまうと、後から見て意図が読み取れないテストになる。テスト名(`test("...")`の文字列)に検証したい振る舞いを明確に書くことが重要

## 実装例(コード)

```typescript
describe("MASTERY_BADGE_META", () => {
  test("4値がLEARNING_ROADMAP.mdの凡例と一致する", () => {
    // Arrange
    const expectedColors = ["#2e7d32", "#f9a825", "#1565c0", "#6a1b9a"];

    // Act
    const actualColors = MASTERY_BADGE_ORDER.map((b) => MASTERY_BADGE_META[b].color);

    // Assert
    expect(actualColors).toEqual(expectedColors);
  });
});
```
