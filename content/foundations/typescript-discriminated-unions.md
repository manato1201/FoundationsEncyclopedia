---
name: タグ付きユニオン(Discriminated Union)
category: プログラミング言語
subcategory: TypeScript
masteryBadge: review
summary: 共通の「タグ」プロパティでユニオン型のどの型かを判別できるようにする設計パターン。
operationSteps:
  - label: "共通のタグを持つ型を定義する"
    note: "kind: \"circle\" のような、リテラル型のプロパティを持たせる"
  - label: "ユニオン型にまとめる"
    note: "type Shape = Circle | Square"
  - label: "タグで分岐する"
    note: "switch (s.kind) で、どの型かを判別する"
  - label: "型が自動で絞り込まれる"
    note: "各分岐の中で、その型のプロパティが使える"
  - label: "網羅性を確認する"
    note: "defaultでneverを受ける形にすると、足りない分岐をコンパイラが知らせる"
visual:
  kind: grid
  question: statusで分岐すると、使えるプロパティはどうなる?
  legend:
    - key: tag
      label: タグ
      tone: violet
      mark: 札
    - key: usable
      label: 使える
      tone: green
      mark: 可
    - key: na
      label: 使えない
      tone: gray
      mark: 無
  rows:
    - loading
    - error
    - ready
  cols:
    - status
    - message
    - items
    - render結果
  initial:
    - - '"loading"'
      - —
      - —
      - ''
    - - '"error"'
      - string
      - —
      - ''
    - - '"ready"'
      - —
      - string[]
      - ''
  steps:
    - short: タグ定義
      cells:
        0,0: tag
        1,0: tag
        2,0: tag
      verdict: 全メンバーがstatusという共通のタグを持つ
    - short: ユニオン
      cells:
        1,1: usable
        2,2: usable
        0,1: na
        0,2: na
        1,2: na
        2,1: na
      verdict: FetchStateは3つの形のどれか1つだけを取る
    - short: 分岐
      focus:
        - 1,0
      verdict: switch (state.status)で、どの型かを判別する
    - short: 絞り込み
      cells:
        0,3: usable
        1,3: usable
        2,3: usable
      values:
        0,3: 読み込み中...
        1,3: 'エラー: message'
        2,3: items.length件
      verdict: ○ error分岐ではmessage、ready分岐ではitemsが安全に使える
    - short: 網羅性
      cells:
        0,3: usable
      verdict: ○ defaultでneverを受ける形にすると、分岐漏れがコンパイルエラーになる
  summary: 共通タグで分岐すると型が自動で絞られ、組み合わせの矛盾を型で防げる。
tips:
  - 状態を表す型では全プロパティを任意にする前に、タグ付きユニオンで可能な組み合わせだけに絞れないか確かめる
  - switchのdefaultにneverを受ける確認を置き、新しい状態を足したときの分岐漏れを検出するとよい
  - タグのプロパティ名は全メンバーでstatusなど1つに統一し、絞り込みが効く形に保つとよい
---

## 概要

タグ付きユニオンは、複数の型を組み合わせたユニオン型の各メンバーに共通の「タグ」となるリテラル型プロパティ(`kind`や`type`等)を持たせる設計パターン。このタグを`switch`文や`if`文で分岐すると、TypeScriptがそのブランチ内で対応する具体的な型に自動的に絞り込んでくれる。

## 基礎文法

```typescript
type FetchState =
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "ready"; items: string[] };

function render(state: FetchState): string {
  switch (state.status) {
    case "loading":
      return "読み込み中...";
    case "error":
      return `エラー: ${state.message}`; // このブランチではmessageに安全にアクセスできる
    case "ready":
      return `${state.items.length}件`; // このブランチではitemsに安全にアクセスできる
  }
}
```

## つまずきやすい点

- `switch`文で全パターンを網羅していないと、コンパイラは気づかずに実行時に想定外の状態が発生することがある。`default`ケースで`never`型を使った網羅性チェック(exhaustiveness check)を仕込んでおくと、新しいパターンを追加し忘れた際にコンパイルエラーで検出できる
- タグとなるプロパティ名を、複数のユニオンメンバーで一貫させないと(例えば`status`と`type`が混在する)、絞り込みが効かなくなる
- タグ付きユニオンではなく、単に複数のプロパティを全部`optional`にしただけの型を使うと、「どの組み合わせが実際にありうるか」を型が表現できず、実行時にしか矛盾に気づけない

## 実装例(コード)

```typescript
function assertNever(value: never): never {
  throw new Error(`未対応のケース: ${JSON.stringify(value)}`);
}

function render(state: FetchState): string {
  switch (state.status) {
    case "loading":
      return "...";
    case "error":
      return state.message;
    case "ready":
      return `${state.items.length}`;
    default:
      return assertNever(state); // 網羅されていなければコンパイルエラーになる
  }
}
```
